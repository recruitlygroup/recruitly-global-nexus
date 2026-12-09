// Signed, expiring review links. A token is base64url(JSON {o: opportunity id, e: expiry ms}) + "." + HMAC-SHA256 (hex).
// The link only opens a page; nothing is decided until a person presses a button, so email scanners cannot act.
const enc = new TextEncoder();
const b64 = (s: string) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
  return [...sig].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const safeEq = (a: string, b: string) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

export async function signToken(secret: string, opportunityId: string, ttlMs = 3 * 24 * 3600 * 1000, now = Date.now()): Promise<string> {
  const body = b64(JSON.stringify({ o: opportunityId, e: now + ttlMs }));
  return `${body}.${await hmac(secret, body)}`;
}

export async function verifyToken(secret: string, token: string, now = Date.now()): Promise<string | null> {
  const [body, sig] = (token ?? "").split(".");
  if (!body || !sig) return null;
  if (!safeEq(sig, await hmac(secret, body))) return null;
  try {
    const p = JSON.parse(unb64(body));
    return typeof p.o === "string" && typeof p.e === "number" && p.e > now ? p.o : null;
  } catch { return null; }
}
