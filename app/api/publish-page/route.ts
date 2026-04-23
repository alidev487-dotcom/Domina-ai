import { NextRequest, NextResponse } from "next/server";
import { publishToWordPress, type WordPressCredentials } from "@/lib/publishers/wordpress";
import { publishToGhost, type GhostCredentials } from "@/lib/publishers/ghost";
import { publishViaWebhook, type WebhookCredentials } from "@/lib/publishers/webhook";

export async function POST(req: NextRequest) {
  try {
    const { platform, credentials, title, content, slug, excerpt } = await req.json() as {
      platform: string;
      credentials: Record<string, string>;
      title: string;
      content: string;
      slug: string;
      excerpt?: string;
    };

    const post = { title, content, slug, excerpt };
    let result;

    switch (platform) {
      case "wordpress":
        result = await publishToWordPress(credentials as unknown as WordPressCredentials, post);
        break;
      case "ghost":
        result = await publishToGhost(credentials as unknown as GhostCredentials, post);
        break;
      case "webhook":
        result = await publishViaWebhook(credentials as unknown as WebhookCredentials, post);
        break;
      default:
        return NextResponse.json({ success: false, error: "Unknown platform" }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
