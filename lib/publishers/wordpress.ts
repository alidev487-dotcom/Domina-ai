import type { PublishResult } from "./types";

export interface WordPressCredentials {
  siteUrl: string;
  username: string;
  appPassword: string;
}

export async function publishToWordPress(
  credentials: WordPressCredentials,
  post: { title: string; content: string; slug: string; excerpt?: string }
): Promise<PublishResult> {
  const { siteUrl, username, appPassword } = credentials;
  const token = Buffer.from(`${username}:${appPassword}`).toString("base64");
  const apiUrl = `${siteUrl.replace(/\/$/, "")}/wp-json/wp/v2/posts`;

  const res = await fetch(apiUrl, {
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
    const errText = await res.text();
    return { success: false, error: `WordPress ${res.status}: ${errText.slice(0, 300)}` };
  }

  const data = await res.json() as { link: string; id: number };
  return { success: true, url: data.link, id: data.id };
}

export async function testWordPressConnection(
  credentials: WordPressCredentials
): Promise<{ success: boolean; message: string }> {
  const { siteUrl, username, appPassword } = credentials;
  const token = Buffer.from(`${username}:${appPassword}`).toString("base64");
  const apiUrl = `${siteUrl.replace(/\/$/, "")}/wp-json/wp/v2/users/me`;

  try {
    const res = await fetch(apiUrl, { headers: { Authorization: `Basic ${token}` } });
    if (!res.ok) {
      return { success: false, message: `Auth failed (${res.status}). Check your username and Application Password.` };
    }
    const data = await res.json() as { name: string };
    return { success: true, message: `Connected as "${data.name}"` };
  } catch {
    return { success: false, message: `Cannot reach ${siteUrl} — check the URL.` };
  }
}
