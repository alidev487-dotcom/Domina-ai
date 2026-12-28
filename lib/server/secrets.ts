import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AES-256-GCM. The user id is authenticated with the data, so an encrypted value
// copied to another user's record cannot be decrypted there.

function key(): Buffer {
  const buf = Buffer.from(process.env.CREDENTIALS_KEY ?? "", "base64");
  if (buf.length !== 32) throw new Error("CREDENTIALS_KEY must be 32 bytes, base64 encoded.");
  return buf;
}

export function encryptSecret(plain: string, userId: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(userId));
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64"), cipher.getAuthTag().toString("base64"), data.toString("base64")].join(".");
}

export function decryptSecret(value: string, userId: string): string {
  const [version, iv, tag, data] = value.split(".");
  if (version !== "v1" || !iv || !tag || !data) throw new Error("Unknown encrypted value format.");
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"), { authTagLength: 16 });
  decipher.setAAD(Buffer.from(userId));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8");
}
