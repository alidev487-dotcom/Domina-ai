import { NextRequest, NextResponse } from "next/server";
import { testWordPressConnection } from "@/lib/publishers/wordpress";
import { testGhostConnection } from "@/lib/publishers/ghost";
import { testWebhookConnection } from "@/lib/publishers/webhook";

export async function POST(req: NextRequest) {
  try {
    const { platform, credentials } = await req.json() as {
      platform: string;
      credentials: Record<string, string>;
    };

    let result: { success: boolean; message: string };

    switch (platform) {
      case "wordpress":
        result = await testWordPressConnection(credentials as Parameters<typeof testWordPressConnection>[0]);
        break;
      case "ghost":
        result = await testGhostConnection(credentials as Parameters<typeof testGhostConnection>[0]);
        break;
      case "webhook":
        result = await testWebhookConnection(credentials as Parameters<typeof testWebhookConnection>[0]);
        break;
      default:
        return NextResponse.json({ success: false, message: "Unknown platform" }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
