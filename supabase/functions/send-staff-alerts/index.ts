// supabase/functions/send-staff-alerts/index.ts
// Sends unsent rows of staff_alerts as ONE digest by email (Resend) and, if configured, a webhook.
// Same secrets as submit-cee-lead: RESEND_API_KEY, ADMIN_EMAIL, LEAD_ALERT_WEBHOOK_URL.
// Extra secret: ALERT_CRON_SECRET (any long random string) so a scheduler can call it without a user session.
//
// Who may call it: (a) a scheduler sending header  x-cron-secret: <ALERT_CRON_SECRET>,  or (b) a signed-in admin
// (the "Send alerts now" button). Rows are marked sent only after at least one channel accepted the digest.
//
// Deploy:  supabase functions deploy send-staff-alerts --no-verify-jwt
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";
import { buildDigest, buildEmployerMail, withReviewLinks, type Alert, type ReviewItem } from "./digest.ts";
import { signToken } from "./token.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const safeEq = (a: string, b: string) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // ---- authorisation ----
  const secret = Deno.env.get("ALERT_CRON_SECRET");
  const given = req.headers.get("x-cron-secret") ?? "";
  let allowed = !!secret && given.length > 0 && safeEq(given, secret);
  // The scheduler secret may also live in Vault (checked via verify_alert_cron), so no env secret is required.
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

  // ---- collect ----
  const { data: rows, error } = await supabase.from("staff_alerts").select("id,kind,title,body,link,created_at,to_email")
    .is("sent_at", null).lt("attempts", 5).order("created_at").limit(50);
  if (error) { console.error("read alerts failed:", error.message); return json({ error: "Could not read alerts" }, 500); }
  const all = (rows ?? []) as Alert[];
  if (all.length === 0) return json({ sent: 0 });
  const alerts = all.filter((a) => !a.to_email);       // staff digest
  const toEmployers = all.filter((a) => !!a.to_email); // individual emails to employers

  // Employer emails first: each row is marked sent only when its own email was accepted.
  let employerSent = 0;
  const resendKeyE = Deno.env.get("RESEND_API_KEY");
  if (resendKeyE) {
    for (const a of toEmployers) {
      const m = buildEmployerMail(a);
      const ok = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${resendKeyE}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: "Recruitly Group <noreply@recruitlygroup.com>", to: [a.to_email], subject: m.subject, html: m.html, text: m.text }),
      }).then(async (r) => { if (!r.ok) console.error("employer mail rejected:", r.status, (await r.text()).slice(0, 300)); return r.ok; }).catch((e) => { console.error("employer mail failed:", e); return false; });
      if (ok) { await supabase.from("staff_alerts").update({ sent_at: new Date().toISOString() }).eq("id", a.id); employerSent++; }
      else { try { await supabase.rpc("bump_alert_attempts", { p_ids: [a.id] }); } catch (e) { console.error("bump attempts failed:", e); } }
    }
  }
  if (alerts.length === 0) return json({ sent: employerSent, employerEmails: employerSent });

  const ids = alerts.map((a) => a.id);
  let digest = buildDigest(alerts);
  // Signed review links for opportunities waiting on staff. Skipped (digest still goes out) if the secret is not set.
  const reviewSecret = Deno.env.get("OPP_REVIEW_SECRET");
  if (reviewSecret && alerts.some((a) => a.kind === "opportunity_submitted")) {
    try {
      const { data: opps } = await supabase.from("employer_opportunities").select("id,job_title,owner_id").eq("status", "in_review").order("submitted_at").limit(10);
      const items: ReviewItem[] = [];
      for (const o of opps ?? []) {
        const { data: acc } = await supabase.from("employer_accounts").select("company_name").eq("user_id", o.owner_id).maybeSingle();
        items.push({ title: o.job_title ?? "Untitled", company: acc?.company_name ?? "Employer", url: `https://www.recruitlygroup.com/review-opportunity?t=${await signToken(reviewSecret, o.id)}` });
      }
      digest = withReviewLinks(digest, items);
    } catch (e) { console.error("review links failed:", e); }
  }
  const { subject, text, html } = digest;

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const hook = Deno.env.get("LEAD_ALERT_WEBHOOK_URL");
  if (!resendKey && !hook) return json({ error: "No alert channel configured (set RESEND_API_KEY and/or LEAD_ALERT_WEBHOOK_URL)" }, 500);

  const results: boolean[] = [];
  if (resendKey) {
    const to = (Deno.env.get("ADMIN_EMAIL") ?? "admin@recruitlygroup.com").split(",").map((s) => s.trim()).filter(Boolean);
    results.push(await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Recruitly Group <noreply@recruitlygroup.com>", to, subject, html, text }),
    }).then(async (r) => { if (!r.ok) console.error("staff digest rejected:", r.status, (await r.text()).slice(0, 300)); return r.ok; }).catch((e) => { console.error("resend failed:", e); return false; }));
  }
  if (hook) {
    results.push(await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: `${subject}\n\n${text}`, alerts }) })
      .then((r) => r.ok).catch((e) => { console.error("webhook failed:", e); return false; }));
  }

  if (results.some(Boolean)) {
    await supabase.from("staff_alerts").update({ sent_at: new Date().toISOString() }).in("id", ids);
    return json({ sent: alerts.length + employerSent, employerEmails: employerSent });
  }
  try { await supabase.rpc("bump_alert_attempts", { p_ids: ids }); } catch (e) { console.error("bump attempts failed:", e); }
  return json({ error: "Delivery failed; will retry", pending: alerts.length }, 502);
});
