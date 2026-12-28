import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { request } from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

// Requests to addresses that users type in. Only public HTTPS addresses are allowed, so the
// server cannot be used to reach localhost, private networks or cloud metadata services.
// The address is checked at the moment of connecting, so changing DNS after a check does not
// help an attacker. Redirects are not followed.

const TIMEOUT_MS = 15_000;
const MAX_RESPONSE_BYTES = 1_000_000;

const blocked = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16],
  ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, prefix, "ipv4");
// Inside 2000::/3: Teredo and other special ranges, documentation, 6to4.
for (const [net, prefix] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]] as const) {
  blocked.addSubnet(net, prefix, "ipv6");
}
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");

export class BlockedAddressError extends Error {}

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked.check(address, "ipv4");
  if (family === 6) return globalV6.check(address, "ipv6") && !blocked.check(address, "ipv6");
  return false;
}

export function parsePublicUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new BlockedAddressError("Enter a full address that starts with https://");
  }
  if (url.protocol !== "https:") throw new BlockedAddressError("The address must start with https://");
  if (url.username || url.password) throw new BlockedAddressError("The address must not contain a username or password.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  // Node skips the DNS lookup for IP addresses, so they have to be checked here.
  if (isIP(host) && !isPublicAddress(host)) throw new BlockedAddressError("This address is not allowed.");
  return url;
}

const publicLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (err, result) => {
    if (err) return callback(err, "", 0);
    const addresses = result as LookupAddress[];
    if (!addresses.length || !addresses.every((a) => isPublicAddress(a.address))) {
      return callback(new BlockedAddressError("This address is not allowed."), "", 0);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

export type SafeResponse = { ok: boolean; status: number; text: string };

export function safeFetch(
  raw: string,
  init: { method?: "GET" | "POST"; headers?: Record<string, string>; body?: string } = {}
): Promise<SafeResponse> {
  return new Promise((resolve, reject) => {
    const url = parsePublicUrl(raw);
    const req = request(
      url,
      {
        method: init.method ?? "GET",
        headers: {
          "User-Agent": "DominanceKit",
          ...init.headers,
          ...(init.body === undefined ? {} : { "Content-Length": Buffer.byteLength(init.body) }),
        },
        lookup: publicLookup,
        agent: false,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_RESPONSE_BYTES) return void req.destroy(new Error("Response is too large."));
          chunks.push(chunk);
        });
        res.on("error", reject);
        res.on("end", () => {
          const status = res.statusCode ?? 0;
          resolve({ ok: status >= 200 && status < 300, status, text: Buffer.concat(chunks).toString("utf8") });
        });
      }
    );
    req.on("error", reject);
    req.end(init.body);
  });
}
