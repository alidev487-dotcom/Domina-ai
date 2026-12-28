import { BlockedAddressError, safeFetch } from "@/lib/server/safeFetch";
import type { Post, PublishResult } from "./types";

export interface WebhookCredentials {
  endpointUrl: string;
  bearerToken?: string;
}

export async function publishViaWebhook(
  credentials: WebhookCredentials,
  post: Post
): Promise<PublishResult> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (credentials.bearerToken) {
    headers["Authorization"] = `Bearer ${credentials.bearerToken}`;
  }

  const res = await safeFetch(credentials.endpointUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: post.title,
      content: post.content,
      slug: post.slug,
      excerpt: post.excerpt ?? "",
      source: "dominancekit",
      publishedAt: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    return { success: false, error: `Webhook ${res.status}: ${res.text.slice(0, 300)}` };
  }

  let responseData: Record<string, unknown> = {};
  try { responseData = (JSON.parse(res.text) ?? {}) as Record<string, unknown>; } catch { /* non-JSON response is fine */ }

  return {
    success: true,
    url: (responseData.url as string) || (responseData.link as string) || credentials.endpointUrl,
    id: responseData.id as string | number | undefined,
  };
}

export async function testWebhookConnection(
  credentials: WebhookCredentials
): Promise<{ success: boolean; message: string }> {
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (credentials.bearerToken) {
      headers["Authorization"] = `Bearer ${credentials.bearerToken}`;
    }
    const res = await safeFetch(credentials.endpointUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ test: true, source: "dominancekit" }),
    });
    if (!res.ok) {
      return { success: false, message: `Endpoint returned ${res.status} — check URL and token.` };
    }
    return { success: true, message: `Webhook endpoint is reachable (${res.status} OK)` };
  } catch (err) {
    if (err instanceof BlockedAddressError) return { success: false, message: err.message };
    return { success: false, message: `Cannot reach endpoint — check URL.` };
  }
}
