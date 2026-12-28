import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { adminAuth } from "./firebaseAdmin";

/** An error whose message is safe to show to the user. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Returns the user id from a verified Firebase ID token. Never trust an id sent in the body. */
export async function requireUser(req: NextRequest): Promise<string> {
  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token) throw new HttpError(401, "Please sign in to continue.");
  // Create the client outside the try block, so a setup problem is not reported as a bad token.
  const auth = adminAuth();
  try {
    return (await auth.verifyIdToken(token)).uid;
  } catch {
    throw new HttpError(401, "Your session has expired. Please sign in again.");
  }
}

export async function readJson(req: NextRequest): Promise<Record<string, unknown>> {
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Invalid request.");
  }
  return body as Record<string, unknown>;
}

export function requireString(value: unknown, name: string, maxLength: number): string {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `${name} is required.`);
  if (value.length > maxLength) throw new HttpError(400, `${name} is too long.`);
  return value.trim();
}

/** Logs the real error on the server and returns only a safe message. */
export function errorResponse(err: unknown, fallback: string): NextResponse {
  if (err instanceof HttpError) {
    return NextResponse.json({ success: false, error: err.message, message: err.message }, { status: err.status });
  }
  console.error(fallback, err);
  return NextResponse.json({ success: false, error: fallback, message: fallback }, { status: 500 });
}
