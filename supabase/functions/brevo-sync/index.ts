import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";

// Connects the website's leads to Brevo (email marketing). Same access rules as send-staff-alerts:
// the database cron secret, or a logged-in admin. The Brevo API key (BREVO_API_KEY) is never returned or logged.
//   { action: "status" } -> checks the key     { action: "setup" } -> folder, lists, custom fields
//   { action: "sync" }   -> confirmed contacts -> Brevo; converted -> removed; Brevo unsubscribes -> database
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const safeEq = (a: string, b: string) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

const BREVO = "https://api.brevo.com/v3";
const FOLDER = "Recruitly website";
const LISTS = ["CEE - MBBS", "CEE - BDS", "CEE - BSc Nursing", "Study abroad (WiseScore)", "Blog newsletter"];
// Custom contact fields used for personalising emails (Brevo needs them to exist before they can be filled).
const ATTRS = ["PROGRAM", "RANK", "SCORE", "CATEGORY", "BUDGET", "TIER", "DISTRICT", "COUNTRY", "DEGREE", "FIELD", "INTAKE", "LEVEL"];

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

  // Make sure the folder, the segment lists and the custom fields exist; returns list ids by name.
  async function ensure(): Promise<{ folderId: number; ids: Record<string, number> } | Response> {
    const f = await brevo(key!, "/contacts/folders?limit=50");
    if (!f.ok) return json({ ok: false, step: "folders", brevoStatus: f.status, message: f.data?.message }, 502);
    let folderId: number | undefined = (f.data?.folders ?? []).find((x: any) => x.name === FOLDER)?.id;
    if (!folderId) {
      const c = await brevo(key!, "/contacts/folders", { method: "POST", body: JSON.stringify({ name: FOLDER }) });
      if (!c.ok) return json({ ok: false, step: "create folder", brevoStatus: c.status, message: c.data?.message }, 502);
      folderId = c.data.id;
    }
    const l = await brevo(key!, `/contacts/folders/${folderId}/lists?limit=50`);
    if (!l.ok) return json({ ok: false, step: "lists", brevoStatus: l.status, message: l.data?.message }, 502);
    const have = new Map<string, number>((l.data?.lists ?? []).map((x: any) => [x.name, x.id]));
    const ids: Record<string, number> = {};
    for (const name of LISTS) {
      if (have.has(name)) { ids[name] = have.get(name)!; continue; }
      const c = await brevo(key!, "/contacts/lists", { method: "POST", body: JSON.stringify({ name, folderId }) });
      if (!c.ok) return json({ ok: false, step: `create list ${name}`, brevoStatus: c.status, message: c.data?.message }, 502);
      ids[name] = c.data.id;
    }
    const a = await brevo(key!, "/contacts/attributes");
    const haveAttr = new Set<string>((a.data?.attributes ?? []).map((x: any) => String(x.name).toUpperCase()));
    for (const name of ATTRS) {
      if (!haveAttr.has(name)) await brevo(key!, `/contacts/attributes/normal/${name}`, { method: "POST", body: JSON.stringify({ type: "text" }) });
    }
    return { folderId: folderId!, ids };
  }

  if (action === "setup") {
    const r = await ensure();
    if (r instanceof Response) return r;
    return json({ ok: true, folderId: r.folderId, lists: r.ids });
  }

  if (action === "sync") {
    const r = await ensure();
    if (r instanceof Response) return r;
    const out = { added: 0, removed: 0, unsubscribed: 0, errors: 0 };
    const nowIso = () => new Date().toISOString();

    // 1) confirmed, active contacts -> create/update in their list
    const { data: todo } = await supabase.from("email_contacts")
      .select("id,email,full_name,list_name,attributes,brevo_synced_at,updated_at")
      .not("confirmed_at", "is", null).is("unsubscribed_at", null).is("converted_at", null).limit(200);
    for (const c of (todo ?? []).filter((x: any) => !x.brevo_synced_at || x.updated_at > x.brevo_synced_at)) {
      const listId = r.ids[c.list_name];
      if (!listId) { out.errors++; continue; }
      const [first, ...rest] = (c.full_name ?? "").split(" ");
      const attributes: Record<string, string> = {};
      if (first) attributes.FIRSTNAME = first;
      if (rest.length) attributes.LASTNAME = rest.join(" ");
      for (const [k, v] of Object.entries(c.attributes ?? {})) if (ATTRS.includes(k.toUpperCase())) attributes[k.toUpperCase()] = String(v);
      const res = await brevo(key, "/contacts", { method: "POST", body: JSON.stringify({ email: c.email, attributes, listIds: [listId], updateEnabled: true }) });
      if (res.ok) { await supabase.from("email_contacts").update({ brevo_synced_at: nowIso() }).eq("id", c.id); out.added++; }
      else { out.errors++; console.error("brevo contact failed:", res.status, JSON.stringify(res.data).slice(0, 200)); }
    }

    // 2) converted leads: take them out of their list so the series stops
    const { data: done } = await supabase.from("email_contacts").select("id,email,list_name")
      .not("converted_at", "is", null).not("brevo_synced_at", "is", null).limit(200);
    for (const c of done ?? []) {
      const listId = r.ids[c.list_name];
      if (!listId) continue;
      const res = await brevo(key, `/contacts/lists/${listId}/contacts/remove`, { method: "POST", body: JSON.stringify({ emails: [c.email] }) });
      if (res.ok || res.status === 400) { await supabase.from("email_contacts").update({ brevo_synced_at: null }).eq("id", c.id); out.removed++; }
      else out.errors++;
    }

    // 3) unsubscribes made through Brevo's link -> record them here
    for (const listId of Object.values(r.ids)) {
      const res = await brevo(key, `/contacts/lists/${listId}/contacts?limit=500`);
      if (!res.ok) { out.errors++; continue; }
      const blocked = (res.data?.contacts ?? []).filter((x: any) => x.emailBlacklisted).map((x: any) => String(x.email).toLowerCase());
      if (blocked.length) {
        const { data: upd } = await supabase.from("email_contacts").update({ unsubscribed_at: nowIso() })
          .in("email", blocked).is("unsubscribed_at", null).select("id");
        out.unsubscribed += upd?.length ?? 0;
      }
    }
    return json({ ok: true, ...out });
  }

  return json({ error: "Unknown action" }, 400);
});
