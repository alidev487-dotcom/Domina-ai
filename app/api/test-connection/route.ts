import { NextRequest, NextResponse } from "next/server";
import { parseConnection, testConnection } from "@/lib/server/connections";
import { errorResponse, readJson, requireUser } from "@/lib/server/http";
import { takeQuota } from "@/lib/server/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUser(req);
    const { platform, credentials } = await readJson(req);
    const connection = parseConnection(platform, credentials);
    await takeQuota(userId, "outbound");
    return NextResponse.json(await testConnection(connection));
  } catch (err) {
    return errorResponse(err, "Could not test the connection.");
  }
}
