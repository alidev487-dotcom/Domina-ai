import { auth } from "@/lib/firebase";

/** Calls one of our API routes as the signed-in user. */
export async function apiFetch(path: string, body?: unknown): Promise<Response> {
  const token = await auth.currentUser?.getIdToken();
  return fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** A saved website connection, without its password or key. */
export type ConnectionView = {
  platform: string;
  settings: { siteUrl?: string; endpointUrl?: string; username?: string };
};

export async function loadConnection(): Promise<ConnectionView | null> {
  const res = await apiFetch("/api/connection");
  const data = await res.json() as { connection?: ConnectionView | null; error?: string };
  if (!res.ok) throw new Error(data.error || "Could not load your connection.");
  return data.connection ?? null;
}
