import { NextRequest, NextResponse } from "next/server";
import { loadConnection, parseConnection, publicView, saveConnection } from "@/lib/server/connections";
import { errorResponse, readJson, requireUser } from "@/lib/server/http";

export async function GET(req: NextRequest) {
  try {
    const connection = await loadConnection(await requireUser(req));
    return NextResponse.json({ connection: connection && publicView(connection) });
  } catch (err) {
    return errorResponse(err, "Could not load your connection.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUser(req);
    const { platform, credentials } = await readJson(req);
    const connection = parseConnection(platform, credentials);
    await saveConnection(userId, connection);
    return NextResponse.json({ connection: publicView(connection) });
  } catch (err) {
    return errorResponse(err, "Could not save your connection.");
  }
}
