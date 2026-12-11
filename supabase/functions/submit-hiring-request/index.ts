// submit-hiring-request: the one intake for every hiring / host / training-place request on the website
// (employer form, intern host form, Germany Ausbildung form). Validates, rate-limits, writes with the service role.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SOURCES = ["website", "intern-host", "germany-ausbildung"];

const hits = new Map<string, { count: number; reset: number }>();
const WINDOW = 60 * 60 * 1000, MAX = 8;
const limited = (ip: string) => {
  const now = Date.now(), r = hits.get(ip);
  if (!r || now > r.reset) { hits.set(ip, { count: 1, reset: now + WINDOW }); return false; }
  if (r.count >= MAX) return true;
  r.count++; return false;
};

// Trim, then keep max+1 chars so over-length input is caught by the checks below instead of being cut silently.
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max + 1) : "");

const escHtml = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Best-effort confirmation to the employer (needs the RESEND_API_KEY secret; silently skipped if it is not set or fails).
// Promises nothing about timing: it only confirms receipt and says what happens next.
const sendAutoReply = async (row: { email: string; contact_name: string | null; role: string; quantity: number | null; target_country: string | null; source: string }) => {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return;
  const name = row.contact_name ? escHtml(row.contact_name.split(" ")[0]) : "there";
  const what = `${row.quantity ? row.quantity + " × " : ""}${escHtml(row.role)}${row.target_country ? " in " + escHtml(row.target_country) : ""}`;
  const next = row.source === "website"
    ? "A member of our team will review your brief and reply with a sourcing plan. Our process runs brief, sourcing, screening, shortlist with video demonstrations, interviews, documentation, then arrival and onboarding."
    : "A member of our team will review your request and get back to you.";
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Recruitly Group <noreply@recruitlygroup.com>",
        reply_to: Deno.env.get("ADMIN_EMAIL") ?? "admin@recruitlygroup.com",
        to: [row.email],
        subject: "We received your request | Recruitly Group",
        html: `<p>Hello ${name},</p><p>Thank you for contacting Recruitly Group. We have received your request for <strong>${what}</strong>.</p><p>${next}</p><p>If anything is urgent, you can reply to this email or message us on WhatsApp.</p><p>Recruitly Group</p>`,
      }),
    });
    if (!r.ok) console.error("auto-reply failed:", r.status);
  } catch (e) { console.error("auto-reply error:", e); }
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
    if (limited(ip)) return json({ error: "Too many requests. Please try again later." }, 429);

    const b = await req.json();
    if (typeof b.honeypot === "string" && b.honeypot.trim()) return json({ success: true }); // bot: pretend success

    const qty = Number.parseInt(String(b.quantity ?? ""), 10);
    // details: free-form labelled answers from the form (strings only, bounded).
    const details: Record<string, string> = {};
    if (b.details && typeof b.details === "object") {
      for (const [k, v] of Object.entries(b.details as Record<string, unknown>).slice(0, 25)) {
        const val = Array.isArray(v) ? v.join(", ") : v;
        if (typeof val === "string" && val.trim()) details[k.slice(0, 60)] = val.trim().slice(0, 500);
      }
    }
    const row = {
      source: str(b.source, 30) || "website",
      company_name: str(b.companyName, 200) || null,
      contact_name: str(b.contactName, 100) || null,
      job_title: str(b.jobTitle, 100) || null,
      email: str(b.email, 255),
      phone: str(b.phone, 40) || null,
      role: str(b.role, 200),
      quantity: Number.isFinite(qty) && qty > 0 && qty < 100000 ? qty : null,
      target_country: str(b.targetCountry, 120) || null,
      message: str(b.message, 3000) || null,
      details,
    };
    const bad = (m: string) => json({ error: m }, 400);
    if (!SOURCES.includes(row.source)) return bad("Unsupported form");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email) || row.email.length > 255) return bad("Please enter a valid email");
    if (!row.role || row.role.length > 200) return bad("Please tell us which role or track you need");
    if ((row.company_name ?? "").length > 200 || (row.contact_name ?? "").length > 100 || (row.job_title ?? "").length > 100) return bad("A field is too long");
    if ((row.phone ?? "").length > 40 || (row.target_country ?? "").length > 120 || (row.message ?? "").length > 3000) return bad("A field is too long");

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await supabase.from("employer_hiring_requests").insert(row);
    if (error) { console.error("hiring request insert failed:", error.message); return json({ error: "Could not save your request. Please WhatsApp us instead." }, 500); }
    await sendAutoReply(row);
    return json({ success: true });
  } catch (e) {
    console.error("submit-hiring-request error:", e);
    return json({ error: "Invalid request" }, 400);
  }
});
