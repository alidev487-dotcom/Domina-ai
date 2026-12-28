import { NextRequest, NextResponse } from "next/server";
import { loadConnection, publish } from "@/lib/server/connections";
import { errorResponse, HttpError, readJson, requireString, requireUser } from "@/lib/server/http";
import { takeQuota } from "@/lib/server/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUser(req);
    const body = await readJson(req);
    const post = {
      title: requireString(body.title, "Title", 300),
      content: requireString(body.content, "Content", 200_000),
      slug: requireString(body.slug, "Slug", 200),
      excerpt: body.excerpt ? requireString(body.excerpt, "Excerpt", 1000) : undefined,
    };
    // The site and its password come from the user's saved connection, never from the browser.
    const connection = await loadConnection(userId);
    if (!connection) throw new HttpError(400, "Connect your website first.");
    await takeQuota(userId, "outbound");
    return NextResponse.json(await publish(connection, post));
  } catch (err) {
    return errorResponse(err, "Could not publish the page.");
  }
}
