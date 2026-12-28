import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { errorResponse, readJson, requireString, requireUser } from "@/lib/server/http";
import { takeQuota } from "@/lib/server/rateLimit";

export async function POST(req: NextRequest) {
  let giveBack: (() => Promise<void>) | undefined;
  try {
    const userId = await requireUser(req);
    const body = await readJson(req);
    const businessName = requireString(body.businessName, "Business name", 300);
    const category = requireString(body.category, "Category", 500);
    const pageType = requireString(body.pageType, "Page type", 100);
    const pageTitle = requireString(body.pageTitle, "Page title", 300);
    const architectureContext = body.architectureContext
      ? requireString(body.architectureContext, "Strategy context", 2000)
      : "";

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    giveBack = await takeQuota(userId, "page");

    const message = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 8000,
      messages: [{
        role: "user",
        content: `Write a complete, high-quality ${pageType} article.

Business name: ${businessName}
Industry/niche: ${category}
Article title: "${pageTitle}"
Content type: ${pageType}
${architectureContext ? `Strategy context: ${architectureContext}` : ""}

Write the full article in HTML format using <h2>, <h3>, <p>, <ul>, <li>, <strong> tags.
Do NOT include <html>, <head>, <body>, or <article> wrapper tags.

Requirements:
- 1500–2500 words total
- Professional, authoritative tone specific to the "${category}" industry
- Compelling introduction that immediately engages the reader
- Well-structured sections with descriptive H2/H3 headings
- Practical, specific, actionable content
- Real examples relevant to "${category}"
- Strong conclusion with clear next steps

Return ONLY the HTML content — no explanations, no markdown, no code fences.`,
      }],
    });

    const content = message.content[0].type === "text" ? message.content[0].text : "";
    return NextResponse.json({ content });
  } catch (err) {
    await giveBack?.();
    return errorResponse(err, "Content generation failed. Please try again.");
  }
}
