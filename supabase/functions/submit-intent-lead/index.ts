// submit-intent-lead: server-side intake for small website sign-ups that were writing straight to intent_leads from the
// browser (blocked by RLS, so they were silently lost): Italy deadline alerts and the site message widget.
// Validates, rate-limits, writes with the service role and raises a staff alert.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d[\d\s-]{6,16}$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max + 1) : "");

const hits = new Map<string, { n: number; reset: number }>();
const limited = (ip: string) => {
  const now = Date.now(), r = hits.get(ip);
  if (!r || now > r.reset) { hits.set(ip, { n: 1, reset: now + 3_600_000 }); return false; }
  return ++r.n > 10;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(ip)) return json({ error: "Too many requests. Please try again later." }, 429);
    const b = await req.json();
    if (typeof b.honeypot === "string" && b.honeypot.trim()) return json({ success: true });
    const bad = (m: string) => json({ error: m }, 400);
    const source = str(b.source, 40);
    const email = str(b.email, 255), phone = str(b.phone, 40), name = str(b.fullName, 120);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const alert = (title: string, body: string) =>
      db.from("staff_alerts").insert({ kind: "lead", title: title.slice(0, 120), body: body.slice(0, 300), link: "/admin-recruitly-secure" }).then(() => {}, () => {});

    if (source === "italy-deadline-alerts") {
      const levels: string[] = Array.isArray(b.levels) ? b.levels.filter((l: unknown) => l === "bachelor" || l === "master") : [];
      if (!EMAIL_RE.test(email) || email.length > 255) return bad("Enter a valid email address.");
      if (phone && !PHONE_RE.test(phone)) return bad("Enter a valid WhatsApp number or leave it blank.");
      if (!levels.length) return bad("Choose bachelor's, master's or both.");
      if (b.consent !== true) return bad("Please tick the box so we may send you alerts.");
      const placement = str(b.placement, 40);
      const now = new Date().toISOString();
      // Same email again: merge the levels instead of creating a duplicate row.
      const { data: existing } = await db.from("intent_leads").select("id, metadata").eq("email", email)
        .filter("metadata->>source", "eq", "italy-deadline-alerts").limit(1);
      if (existing?.[0]) {
        const m = (existing[0].metadata ?? {}) as Record<string, unknown>;
        const merged = Array.from(new Set([...(Array.isArray(m.levels) ? (m.levels as string[]) : []), ...levels]));
        await db.from("intent_leads").update({ metadata: { ...m, levels: merged, last_signup_at: now }, phone: phone || null }).eq("id", existing[0].id);
        return json({ success: true });
      }
      const { error } = await db.from("intent_leads").insert({
        full_name: "Italy alerts subscriber", email, phone: phone || null, route: "B2C_Student", confidence_score: 1,
        intent_query: `Italy deadline alerts: ${levels.join(" + ")}`, detected_keywords: ["italy", "deadline-alerts", ...levels],
        metadata: { source, placement, levels, consent_to_contact: true, consent_at: now },
      });
      if (error) { console.error("intent lead insert failed:", error.message); return json({ error: "We could not save your signup. Please try again in a moment." }, 500); }
      await alert("New Italy deadline alert signup", `${email} · ${levels.join(" + ")}${phone ? " · WhatsApp " + phone : ""}`);
      return json({ success: true });
    }

    if (source === "message_widget") {
      const message = str(b.message, 500), contact = str(b.contact, 255);
      if (!message) return bad("Please enter a message.");
      if (message.length > 500) return bad("Message is too long.");
      const { error } = await db.from("intent_leads").insert({
        full_name: name || null, email: EMAIL_RE.test(contact) ? contact : null, phone: !EMAIL_RE.test(contact) && PHONE_RE.test(contact) ? contact : null,
        intent_query: message, route: "Unknown", confidence_score: 1, detected_keywords: [], metadata: { source, contact },
      });
      if (error) { console.error("intent lead insert failed:", error.message); return json({ error: "We could not send your message. Please use WhatsApp." }, 500); }
      await alert("New website message", `${name || "Visitor"}${contact ? " (" + contact + ")" : ""}: ${message}`);
      return json({ success: true });
    }
    return bad("Unsupported form");
  } catch (e) {
    console.error("submit-intent-lead error:", e);
    return json({ error: "Invalid request" }, 400);
  }
});
