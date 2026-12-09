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
    return json({ success: true });
  } catch (e) {
    console.error("submit-hiring-request error:", e);
    return json({ error: "Invalid request" }, 400);
  }
});
