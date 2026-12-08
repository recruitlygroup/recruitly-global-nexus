import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";

// Connects the website's leads to Brevo (email marketing). Same access rules as send-staff-alerts:
// the database cron secret, or a logged-in admin. The Brevo API key (BREVO_API_KEY) is never returned or logged.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const safeEq = (a: string, b: string) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

const BREVO = "https://api.brevo.com/v3";
const FOLDER = "Recruitly website";
export const LISTS = ["CEE - MBBS", "CEE - BDS", "CEE - BSc Nursing", "Study abroad (WiseScore)"];

async function brevo(key: string, path: string, init: RequestInit = {}) {
  const r = await fetch(BREVO + path, { ...init, headers: { "api-key": key, accept: "application/json", "content-type": "application/json" } });
  const text = await r.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text.slice(0, 200); }
  return { ok: r.ok, status: r.status, data };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // ---- authorisation (same as send-staff-alerts) ----
  const secret = Deno.env.get("ALERT_CRON_SECRET");
  const given = req.headers.get("x-cron-secret") ?? "";
  let allowed = !!secret && given.length > 0 && safeEq(given, secret);
  if (!allowed && given) {
    const { data: ok } = await supabase.rpc("verify_alert_cron", { p_secret: given });
    allowed = ok === true;
  }
  if (!allowed) {
    const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (jwt) {
      const { data } = await supabase.auth.getUser(jwt);
      if (data?.user) {
        const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
        allowed = isAdmin === true;
      }
    }
  }
  if (!allowed) return json({ error: "Not allowed" }, 403);

  const key = Deno.env.get("BREVO_API_KEY");
  if (!key) return json({ error: "BREVO_API_KEY is not set" }, 500);

  let body: { action?: string } = {};
  try { body = await req.json(); } catch { /* empty body = status */ }
  const action = body.action ?? "status";

  if (action === "status") {
    const r = await brevo(key, "/account");
    if (!r.ok) return json({ ok: false, brevoStatus: r.status, message: r.data?.message ?? "Brevo rejected the key" }, 502);
    return json({ ok: true, company: r.data?.companyName ?? null, plans: (r.data?.plan ?? []).map((p: any) => p.type) });
  }

  if (action === "setup") {
    // Make sure the folder and the segment lists exist; return their ids.
    const f = await brevo(key, "/contacts/folders?limit=50");
    if (!f.ok) return json({ ok: false, step: "folders", brevoStatus: f.status, message: f.data?.message }, 502);
    let folderId: number | undefined = (f.data?.folders ?? []).find((x: any) => x.name === FOLDER)?.id;
    if (!folderId) {
      const c = await brevo(key, "/contacts/folders", { method: "POST", body: JSON.stringify({ name: FOLDER }) });
      if (!c.ok) return json({ ok: false, step: "create folder", brevoStatus: c.status, message: c.data?.message }, 502);
      folderId = c.data.id;
    }
    const l = await brevo(key, `/contacts/folders/${folderId}/lists?limit=50`);
    if (!l.ok) return json({ ok: false, step: "lists", brevoStatus: l.status, message: l.data?.message }, 502);
    const have = new Map<string, number>((l.data?.lists ?? []).map((x: any) => [x.name, x.id]));
    const ids: Record<string, number> = {};
    for (const name of LISTS) {
      if (have.has(name)) { ids[name] = have.get(name)!; continue; }
      const c = await brevo(key, "/contacts/lists", { method: "POST", body: JSON.stringify({ name, folderId }) });
      if (!c.ok) return json({ ok: false, step: `create list ${name}`, brevoStatus: c.status, message: c.data?.message }, 502);
      ids[name] = c.data.id;
    }
    return json({ ok: true, folderId, lists: ids });
  }

  return json({ error: "Unknown action" }, 400);
});
