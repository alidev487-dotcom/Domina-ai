import { BlockedAddressError, safeFetch } from "@/lib/server/safeFetch";
import type { Post, PublishResult } from "./types";

export interface WordPressCredentials {
  siteUrl: string;
  username: string;
  appPassword: string;
}

export async function publishToWordPress(
  credentials: WordPressCredentials,
  post: Post
): Promise<PublishResult> {
  const { siteUrl, username, appPassword } = credentials;
  const token = Buffer.from(`${username}:${appPassword}`).toString("base64");
  const apiUrl = `${siteUrl.replace(/\/$/, "")}/wp-json/wp/v2/posts`;

  const res = await safeFetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${token}`,
    },
    body: JSON.stringify({
      title: post.title,
      content: post.content,
      slug: post.slug,
      excerpt: post.excerpt ?? "",
      status: "publish",
    }),
  });

  if (!res.ok) {
    return { success: false, error: `WordPress ${res.status}: ${res.text.slice(0, 300)}` };
  }

  const data = JSON.parse(res.text) as { link: string; id: number };
  return { success: true, url: data.link, id: data.id };
}

export async function testWordPressConnection(
  credentials: WordPressCredentials
): Promise<{ success: boolean; message: string }> {
  const { siteUrl, username, appPassword } = credentials;
  const token = Buffer.from(`${username}:${appPassword}`).toString("base64");
  const apiUrl = `${siteUrl.replace(/\/$/, "")}/wp-json/wp/v2/users/me`;

  try {
    const res = await safeFetch(apiUrl, { headers: { Authorization: `Basic ${token}` } });
    if (!res.ok) {
      return { success: false, message: `Auth failed (${res.status}). Check your username and Application Password.` };
    }
    const data = JSON.parse(res.text) as { name: string };
    return { success: true, message: `Connected as "${data.name}"` };
  } catch (err) {
    if (err instanceof BlockedAddressError) return { success: false, message: err.message };
    return { success: false, message: `Cannot reach ${siteUrl} — check the URL.` };
  }
}
