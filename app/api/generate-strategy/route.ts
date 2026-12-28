import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { DIAGNOSTIC_QUESTIONS } from "@/lib/questions";
import { errorResponse, HttpError, readJson, requireUser } from "@/lib/server/http";
import { takeQuota } from "@/lib/server/rateLimit";

const MAX_ANSWER_LENGTH = 5000;

// Robustly extract a JSON object from Claude's response regardless of wrapping
function extractJSON(text: string): unknown | null {
  // Method 1: Direct parse
  try { return JSON.parse(text.trim()); } catch { /* continue */ }

  // Method 2: Strip all markdown code fences then parse
  try {
    const stripped = text.replace(/```[a-z]*\s*/gi, "").replace(/```/g, "").trim();
    return JSON.parse(stripped);
  } catch { /* continue */ }

  // Method 3: Find the first { … last } span
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try { return JSON.parse(text.slice(firstBrace, lastBrace + 1)); } catch { /* continue */ }
  }

  return null;
}

// Validate that the API key is configured
function getAnthropicClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === "your_anthropic_api_key_here") {
    throw new Error("ANTHROPIC_API_KEY is not configured in your .env.local file.");
  }
  return new Anthropic({ apiKey });
}

export async function POST(req: NextRequest) {
  let giveBack: (() => Promise<void>) | undefined;
  try {
    const userId = await requireUser(req);
    const { answers } = await readJson(req) as { answers?: Record<number, unknown> };

    if (!answers || typeof answers !== "object") {
      return NextResponse.json(
        { error: "Invalid request. Answers are required." },
        { status: 400 }
      );
    }

    // Build the formatted Q&A string for Claude
    const formattedAnswers = DIAGNOSTIC_QUESTIONS.map((q) => {
      const raw = answers[q.id];
      const answer = (typeof raw === "string" && raw.trim()) || "(not answered)";
      if (answer.length > MAX_ANSWER_LENGTH) throw new HttpError(400, `The answer to question ${q.id} is too long.`);
      return `Q${q.id}. [${q.category}] ${q.question}\nAnswer: ${answer}`;
    }).join("\n\n");

    const client = getAnthropicClient();
    giveBack = await takeQuota(userId, "strategy");

    const systemPrompt = `You are a strategic advisor building a complete AI-native dominance architecture for a specific business. 
The person has answered 20 diagnostic questions. Your job is to translate those answers into a complete, executable architecture.

PRINCIPLES:
- Elite only. No templates, no filler, no generic advice. Every output calibrated specifically to this business.
- Category dominance thinking, not incremental. The architecture aims for insurmountable competitive moat.
- AI-indexed era focus. Built for Claude, ChatGPT, Perplexity citations — not pre-AI SEO.
- Six tiers of moat. All six tiers must be addressed.
- Pain-surfacing content principle throughout.

OUTPUT FORMAT (JSON):
Return a JSON object with these exact keys:
{
  "businessName": "short name of the business",
  "category": "the category they should dominate",
  "totalPages": number (estimated total pages to build),
  "dominanceMonth": number (estimated month when dominance is achieved, 12-24),
  "sections": {
    "diagnostic": "Section A — Category Position Diagnostic (800-1200 words)",
    "architecture": "Section B — Six-Tier Dominance Architecture (calibrated to this business, 2000-3000 words)",
    "executionSequence": "Section C — 18-Month Execution Sequence (1500 words)",
    "commandPack": "Section D — Manus Command Pack (2500-3500 words, bulletproof agent instructions)",
    "qualityGates": "Section E — The 10 Quality Gates (calibrated to this business)",
    "successMetrics": "Section F — Success Metrics at 6, 12, 24 months"
  }
}`;

    const userMessage = `Here are the 20 diagnostic answers for my business:\n\n${formattedAnswers}\n\nPlease produce my complete AI-native dominance architecture in the specified JSON format.`;

    const message = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 16000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    });

    // Extract the text content from Claude's response
    const responseText = message.content
      .filter((block) => block.type === "text")
      .map((block) => (block as { type: "text"; text: string }).text)
      .join("");

    // Robustly extract JSON from Claude's response
    const strategy = extractJSON(responseText);
    if (!strategy) {
      // Last resort: return a parse error that the client can act on
      await giveBack();
      return NextResponse.json(
        { error: "Strategy generation failed — Claude did not return valid JSON. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json(strategy);
  } catch (err) {
    await giveBack?.();
    return errorResponse(err, "Failed to generate strategy. Please try again.");
  }
}
