// Fails if a secret is about to be committed. Run: npm run check:secrets
// Looks only at files git tracks. Prints file names and rule names, never the secret itself.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean)
  .filter((f) => !/\.(png|jpe?g|webp|gif|ico|pdf|woff2?|ttf|mp4|zip|lockb)$/i.test(f) && !/(^|\/)(package-lock\.json|bun\.lock)$/.test(f));

const rules = [
  ["private key block", /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----\s*[A-Za-z0-9+/=\r\n]{40,}/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{30,}\b/],
  ["Resend API key", /\bre_[A-Za-z0-9]{24,}\b/],
  ["Brevo API key", /\bxkeysib-[A-Za-z0-9-]{30,}\b/],
  ["Stripe live key", /\bsk_live_[A-Za-z0-9]{16,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["password set in SQL", /crypt\(\s*'[^']{4,}'\s*,\s*gen_salt/i],
];

const problems = [];
for (const f of files) {
  let text; try { text = readFileSync(f, "utf8"); } catch { continue; }
  for (const [name, re] of rules) if (re.test(text)) problems.push(`${f}: ${name}`);
  // A Supabase JWT is only acceptable when it is the public anon key (role "anon").
  for (const m of text.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g)) {
    try {
      const role = JSON.parse(Buffer.from(m[1], "base64url").toString()).role;
      if (role && role !== "anon") problems.push(`${f}: JWT with role "${role}" (must never be committed)`);
    } catch { /* not a JWT */ }
  }
}
// .env may hold only public VITE_ values.
for (const f of files.filter((f) => /(^|\/)\.env(\..+)?$/.test(f))) {
  for (const line of readFileSync(f, "utf8").split("\n")) {
    const k = line.match(/^\s*([A-Z0-9_]+)\s*=/)?.[1];
    if (k && !k.startsWith("VITE_")) problems.push(`${f}: ${k} is not a public VITE_ variable`);
  }
}
if (problems.length) { console.error("Secret check FAILED:\n - " + problems.join("\n - ")); process.exit(1); }
console.log(`Secret check passed (${files.length} tracked files).`);
