import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";

// Public endpoint for "Email me updates" (double opt-in).
//   POST { email, fullName, source, list, attributes, consentText, website }  -> saves a pending contact and emails a confirm link
//   POST { confirm: "<token>" }                                               -> confirms the contact
// Always answers { ok: true } for sign-ups so the form cannot be used to discover who is already on the list.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const SITE = "https://www.recruitlygroup.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LISTS = new Set(["CEE - MBBS", "CEE - BDS", "CEE - BSc Nursing", "Study abroad (WiseScore)", "Blog newsletter"]);
const SOURCES = new Set(["cee-predictor", "wisescore", "blog"]);
const ATTR_KEYS = new Set(["program", "rank", "score", "category", "budget", "tier", "district", "country", "degree", "field", "intake", "level"]);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const token = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let b: Record<string, any>;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // ---- confirm ----
  if (typeof b.confirm === "string") {
    const t = b.confirm.slice(0, 100);
    if (t.length < 20) return json({ ok: false }, 400);
    const { data } = await db.from("email_contacts").select("id").eq("confirm_token", t).maybeSingle();
    if (!data) return json({ ok: false }, 404);
    await db.from("email_contacts").update({
      confirmed_at: new Date().toISOString(), confirm_token: null, unsubscribed_at: null, updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    return json({ ok: true });
  }

  // ---- subscribe ----
  if (b.website) return json({ ok: true }); // honeypot
  // Durable per-IP limit (survives cold starts). A sign-up emails the address it is given, so this stops the form being used to spam third parties.
  const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const { data: over } = await db.rpc("rate_limit_hit", { p_key: `email-subscription:${ip}`, p_limit: 8, p_window_seconds: 3600 });
  if (over === true) return json({ ok: true }); // same answer as success, so the limit cannot be probed
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase().slice(0, 255) : "";
  const list = typeof b.list === "string" ? b.list : "";
  const source = typeof b.source === "string" ? b.source : "";
  if (!EMAIL_RE.test(email) || !LISTS.has(list) || !SOURCES.has(source)) return json({ error: "Invalid request" }, 400);
  const fullName = typeof b.fullName === "string" ? b.fullName.trim().slice(0, 120) : "";
  const consentText = typeof b.consentText === "string" ? b.consentText.slice(0, 400) : null;
  const attributes: Record<string, string> = {};
  if (b.attributes && typeof b.attributes === "object") {
    for (const [k, v] of Object.entries(b.attributes)) {
      if (ATTR_KEYS.has(k) && v != null && ["string", "number"].includes(typeof v)) attributes[k] = String(v).slice(0, 100);
    }
  }

  const { data: existing } = await db.from("email_contacts").select("id, confirmed_at, unsubscribed_at, updated_at, confirm_token").eq("email", email).maybeSingle();
  const now = new Date().toISOString();
  let needsMail = false;
  let tok = "";
  // The blog box only collects an email address: it must not replace the name, list or interests we already hold.
  const fromBlog = source === "blog";
  const interests = fromBlog ? {} : { list_name: list, attributes, full_name: fullName || null };
  const topic = fromBlog ? "updates and insights" : "study-abroad updates";

  if (!existing) {
    tok = token();
    const { error } = await db.from("email_contacts").insert({ email, full_name: fullName || null, list_name: list, attributes, source, consent_text: consentText, confirm_token: tok });
    if (error) { console.error("email-subscription insert failed:", error.message); return json({ ok: true }); }
    needsMail = true;
  } else if (existing.confirmed_at && !existing.unsubscribed_at) {
    // Already subscribed: just refresh what we know about their interest.
    await db.from("email_contacts").update({ ...interests, updated_at: now }).eq("id", existing.id);
  } else {
    // Pending, or unsubscribed and ticking the box again. Never re-send more than once per 10 minutes.
    const recent = Date.now() - new Date(existing.updated_at).getTime() < 10 * 60_000 && existing.confirm_token;
    if (!recent) {
      tok = token();
      await db.from("email_contacts").update({ ...interests, consent_text: consentText, consent_at: now,
        confirm_token: tok, confirmed_at: null, updated_at: now }).eq("id", existing.id);
      needsMail = true;
    }
  }

  if (needsMail) {
    const key = Deno.env.get("RESEND_API_KEY");
    if (key) {
      const link = `${SITE}/confirm-email?t=${tok}`;
      const hello = fullName ? `Hi ${esc(fullName.split(" ")[0])},` : "Hello,";
      const html = `<p>${hello}</p><p>Please confirm that you want to receive ${topic} from Recruitly Group.</p>` +
        `<p><a href="${link}" style="background:#1D4ED8;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block">Yes, send me updates</a></p>` +
        `<p>If you did not ask for this, ignore this email and nothing will be sent.</p><p>Recruitly Group</p>`;
      await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: "Recruitly Group <noreply@recruitlygroup.com>", to: [email], subject: "Please confirm your email - Recruitly Group", html,
          text: `${hello}\n\nPlease confirm that you want to receive ${topic} from Recruitly Group:\n${link}\n\nIf you did not ask for this, ignore this email.\n\nRecruitly Group` }),
      }).then(async (r) => { if (!r.ok) console.error("confirm mail rejected:", r.status, (await r.text()).slice(0, 200)); }).catch((e) => console.error("confirm mail failed:", e));
    } else { console.error("RESEND_API_KEY not set; confirmation email not sent"); }
  }
  return json({ ok: true });
});
