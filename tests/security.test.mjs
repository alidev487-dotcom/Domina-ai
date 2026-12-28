import assert from "node:assert/strict";
import dns from "node:dns";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";

process.env.CREDENTIALS_KEY = randomBytes(32).toString("base64");

// Must be replaced before safeFetch is loaded.
const realLookup = dns.lookup;
let fakeAddresses;
dns.lookup = (host, options, cb) => cb(null, fakeAddresses);
const { syncBuiltinESMExports } = await import("node:module");
syncBuiltinESMExports();
after(() => { dns.lookup = realLookup; syncBuiltinESMExports(); });

const { isPublicAddress, parsePublicUrl, safeFetch, BlockedAddressError } = await import("../lib/server/safeFetch.ts");
const { encryptSecret, decryptSecret } = await import("../lib/server/secrets.ts");

test("private and special addresses are blocked", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0",
    "224.0.0.1", "255.255.255.255", "::1", "::", "fe80::1", "fc00::1", "::ffff:127.0.0.1", "64:ff9b::7f00:1", "2002:7f00:1::", "not-an-ip"]) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
  for (const ip of ["8.8.8.8", "172.32.0.1", "1.1.1.1", "2606:4700:4700::1111"]) assert.equal(isPublicAddress(ip), true, ip);
});

test("unsafe URLs are refused", () => {
  for (const url of ["http://example.com", "file:///etc/passwd", "https://user:pw@example.com", "https://127.0.0.1", "https://2130706433",
    "https://0x7f.1", "https://[::1]", "https://[::ffff:169.254.169.254]", "nonsense"]) {
    assert.throws(() => parsePublicUrl(url), BlockedAddressError, url);
  }
  assert.equal(parsePublicUrl("https://example.com:8443/posts").hostname, "example.com");
});

test("a public name that points to a private address is refused when connecting", async () => {
  fakeAddresses = [{ address: "169.254.169.254", family: 4 }];
  await assert.rejects(safeFetch("https://attacker.example"), BlockedAddressError);
  fakeAddresses = [{ address: "8.8.8.8", family: 4 }, { address: "10.0.0.1", family: 4 }];
  await assert.rejects(safeFetch("https://attacker.example"), BlockedAddressError);
});

test("secrets decrypt only for the same user, and only when unchanged", () => {
  const value = encryptSecret("app password", "user-a");
  assert.ok(!value.includes("app password"));
  assert.equal(decryptSecret(value, "user-a"), "app password");
  assert.throws(() => decryptSecret(value, "user-b"));
  const parts = value.split(".");
  parts[3] = Buffer.from("changed text").toString("base64");
  assert.throws(() => decryptSecret(parts.join("."), "user-a"));
});
