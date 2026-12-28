import crypto from "crypto";
import { BlockedAddressError, safeFetch } from "@/lib/server/safeFetch";
import type { Post, PublishResult } from "./types";

export interface GhostCredentials {
  siteUrl: string;
  adminApiKey: string; // format: "id:secret"
}

function createGhostJWT(adminApiKey: string): string {
  const [id, secret] = adminApiKey.split(":");
  if (!id || !secret) throw new Error("Invalid Ghost Admin API key. Expected format: id:secret");

  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT", kid: id })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ iat: now, exp: now + 300, aud: "/admin/" })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", Buffer.from(secret, "hex"))
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${sig}`;
}

export async function publishToGhost(
  credentials: GhostCredentials,
  post: Post
): Promise<PublishResult> {
  const jwt = createGhostJWT(credentials.adminApiKey);
  const apiUrl = `${credentials.siteUrl.replace(/\/$/, "")}/ghost/api/admin/posts/`;

  const res = await safeFetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Ghost ${jwt}`,
    },
    body: JSON.stringify({
      posts: [{
        title: post.title,
        html: post.content,
        slug: post.slug,
        custom_excerpt: post.excerpt ?? "",
        status: "published",
      }],
    }),
  });

  if (!res.ok) {
    return { success: false, error: `Ghost ${res.status}: ${res.text.slice(0, 300)}` };
  }

  const data = JSON.parse(res.text) as { posts: Array<{ url: string; id: string }> };
  const published = data.posts?.[0];
  return { success: true, url: published?.url, id: published?.id };
}

export async function testGhostConnection(
  credentials: GhostCredentials
): Promise<{ success: boolean; message: string }> {
  try {
    const jwt = createGhostJWT(credentials.adminApiKey);
    const apiUrl = `${credentials.siteUrl.replace(/\/$/, "")}/ghost/api/admin/site/`;
    const res = await safeFetch(apiUrl, { headers: { Authorization: `Ghost ${jwt}` } });
    if (!res.ok) {
      return { success: false, message: `Auth failed (${res.status}). Check your Admin API key.` };
    }
    const data = JSON.parse(res.text) as { site?: { title: string } };
    return { success: true, message: `Connected to "${data.site?.title || credentials.siteUrl}"` };
  } catch (err) {
    if (err instanceof BlockedAddressError) return { success: false, message: err.message };
    return { success: false, message: `Cannot reach ${credentials.siteUrl} — check the URL.` };
  }
}
