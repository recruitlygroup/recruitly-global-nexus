// Read-only Supabase REST helper for build scripts (sitemap + prerender). Uses the public anon key only.
// Returns null (never throws) when env is missing or the request fails, so an offline build still succeeds
// and the callers fall back to their previous behaviour.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function env(name) {
  if (process.env[name]) return process.env[name];
  const f = join(ROOT, ".env");
  if (!existsSync(f)) return undefined;
  const m = readFileSync(f, "utf8").match(new RegExp(`^${name}\\s*=\\s*"?([^"\\r\\n]+)"?`, "m"));
  return m?.[1];
}

export async function fetchAllRows(table, select, order, filter = "") {
  const url = env("VITE_SUPABASE_URL"), key = env("VITE_SUPABASE_PUBLISHABLE_KEY");
  if (!url || !key) { console.warn(`supabase-rest: VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY not set; skipping ${table}.`); return null; }
  // sb_publishable_ keys are not JWTs: the gateway rejects them as a Bearer token (401), so send apikey only.
  const rows = [], size = 1000;
  try {
    for (let from = 0; ; from += size) {
      const res = await fetch(`${url}/rest/v1/${table}?select=${encodeURIComponent(select)}&order=${order}${filter ? `&${filter}` : ""}`, {
        headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}), Range: `${from}-${from + size - 1}`, "Range-Unit": "items" },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const part = await res.json();
      rows.push(...part);
      if (part.length < size) break;
    }
    return rows;
  } catch (e) {
    console.warn(`supabase-rest: could not read ${table} (${e.message}); falling back.`);
    return null;
  }
}
