import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { publishToGhost, testGhostConnection } from "@/lib/publishers/ghost";
import { publishViaWebhook, testWebhookConnection } from "@/lib/publishers/webhook";
import { publishToWordPress, testWordPressConnection } from "@/lib/publishers/wordpress";
import type { Post, PublishResult } from "@/lib/publishers/types";
import { adminDb } from "./firebaseAdmin";
import { HttpError, requireString } from "./http";
import { BlockedAddressError, parsePublicUrl } from "./safeFetch";
import { decryptSecret, encryptSecret } from "./secrets";

export type Connection =
  | { platform: "wordpress"; credentials: { siteUrl: string; username: string; appPassword: string } }
  | { platform: "ghost"; credentials: { siteUrl: string; adminApiKey: string } }
  | { platform: "webhook"; credentials: { endpointUrl: string; bearerToken: string } };

function publicUrl(value: unknown, name: string): string {
  const raw = requireString(value, name, 2000);
  try {
    parsePublicUrl(raw);
  } catch (err) {
    if (err instanceof BlockedAddressError) throw new HttpError(400, err.message);
    throw err;
  }
  return raw;
}

/** Checks input from the browser and keeps only the fields the platform needs. */
export function parseConnection(platform: unknown, credentials: unknown): Connection {
  const c = (credentials && typeof credentials === "object" ? credentials : {}) as Record<string, unknown>;
  switch (platform) {
    case "wordpress":
      return {
        platform,
        credentials: {
          siteUrl: publicUrl(c.siteUrl, "Site URL"),
          username: requireString(c.username, "Username", 200),
          appPassword: requireString(c.appPassword, "Application Password", 500),
        },
      };
    case "ghost":
      return {
        platform,
        credentials: {
          siteUrl: publicUrl(c.siteUrl, "Site URL"),
          adminApiKey: requireString(c.adminApiKey, "Admin API Key", 500),
        },
      };
    case "webhook":
      return {
        platform,
        credentials: {
          endpointUrl: publicUrl(c.endpointUrl, "Endpoint URL"),
          bearerToken: c.bearerToken ? requireString(c.bearerToken, "Bearer Token", 4000) : "",
        },
      };
    default:
      throw new HttpError(400, "Unknown platform.");
  }
}

const docFor = (userId: string) => adminDb().collection("connections").doc(userId);

export async function saveConnection(userId: string, connection: Connection): Promise<void> {
  await docFor(userId).set({
    platform: connection.platform,
    encrypted: encryptSecret(JSON.stringify(connection.credentials), userId),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function loadConnection(userId: string): Promise<Connection | null> {
  const data = (await docFor(userId).get()).data();
  if (!data) return null;
  if (typeof data.encrypted === "string") {
    return { platform: data.platform, credentials: JSON.parse(decryptSecret(data.encrypted, userId)) } as Connection;
  }
  // Saved before encryption was added: replace the plain text copy.
  // An old entry that no longer passes the checks (such as an http:// site) must be entered again.
  let connection: Connection;
  try {
    connection = parseConnection(data.platform, data.credentials);
  } catch (err) {
    if (!(err instanceof HttpError)) throw err;
    await docFor(userId).delete();
    return null;
  }
  await saveConnection(userId, connection);
  return connection;
}

/** The part of a connection that may be sent to the browser. Never includes a password or key. */
export function publicView(connection: Connection) {
  const c = connection.credentials;
  return {
    platform: connection.platform,
    settings: {
      ...("siteUrl" in c ? { siteUrl: c.siteUrl } : { endpointUrl: c.endpointUrl }),
      ...("username" in c ? { username: c.username } : {}),
    },
  };
}

export function testConnection(connection: Connection): Promise<{ success: boolean; message: string }> {
  switch (connection.platform) {
    case "wordpress": return testWordPressConnection(connection.credentials);
    case "ghost": return testGhostConnection(connection.credentials);
    case "webhook": return testWebhookConnection(connection.credentials);
  }
}

export function publish(connection: Connection, post: Post): Promise<PublishResult> {
  switch (connection.platform) {
    case "wordpress": return publishToWordPress(connection.credentials, post);
    case "ghost": return publishToGhost(connection.credentials, post);
    case "webhook": return publishViaWebhook(connection.credentials, post);
  }
}
