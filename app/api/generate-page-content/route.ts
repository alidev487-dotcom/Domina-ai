import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { businessName, category, pageType, pageTitle, architectureContext } = await req.json() as {
      businessName: string;
      category: string;
      pageType: string;
      pageTitle: string;
      architectureContext?: string;
    };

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
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
