import type { PublishResult } from "./types";

export interface WebhookCredentials {
  endpointUrl: string;
  bearerToken?: string;
}

export async function publishViaWebhook(
  credentials: WebhookCredentials,
  post: { title: string; content: string; slug: string; excerpt?: string }
): Promise<PublishResult> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (credentials.bearerToken) {
    headers["Authorization"] = `Bearer ${credentials.bearerToken}`;
  }

  const res = await fetch(credentials.endpointUrl, {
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
    const errText = await res.text();
    return { success: false, error: `Webhook ${res.status}: ${errText.slice(0, 300)}` };
  }

  let responseData: Record<string, unknown> = {};
  try { responseData = await res.json() as Record<string, unknown>; } catch { /* non-JSON response is fine */ }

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
    const res = await fetch(credentials.endpointUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ test: true, source: "dominancekit" }),
    });
    if (!res.ok) {
      return { success: false, message: `Endpoint returned ${res.status} — check URL and token.` };
    }
    return { success: true, message: `Webhook endpoint is reachable (${res.status} OK)` };
  } catch {
    return { success: false, message: `Cannot reach endpoint — check URL.` };
  }
}
