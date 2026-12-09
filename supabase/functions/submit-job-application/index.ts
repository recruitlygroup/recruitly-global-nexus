// submit-job-application: saves a candidate's job application (the /jobs "Apply" form) with the service role,
// after validation and rate limiting. Returns the tracking code the candidate uses on /track.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.1";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max + 1) : "");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PHONE = /^\+?[\d\s()-]{6,25}$/;

const hits = new Map<string, { n: number; reset: number }>();
const limited = (ip: string) => {
  const now = Date.now(), r = hits.get(ip);
  if (!r || now > r.reset) { hits.set(ip, { n: 1, reset: now + 3_600_000 }); return false; }
  return ++r.n > 8;
};
const code = () => {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alikes
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => A[b % A.length]).join("");
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(ip)) return json({ error: "Too many applications from this connection. Please try again later." }, 429);
    const b = await req.json();
    if (typeof b.honeypot === "string" && b.honeypot.trim()) return json({ success: true, trackingCode: code() });
    const bad = (m: string) => json({ error: m }, 400);

    const row = {
      full_name: str(b.fullName, 120), date_of_birth: str(b.dateOfBirth, 20) || null, current_location: str(b.currentLocation, 120) || null,
      nationality: str(b.nationality, 60) || null, whatsapp_number: str(b.whatsapp, 25) || null, telegram_number: str(b.telegram, 40) || null,
      position_applied: str(b.positionApplied, 160), country_applied: str(b.countryApplied, 80) || null,
    };
    if (row.full_name.length < 2 || row.full_name.length > 120) return bad("Please enter your full name.");
    if (!row.position_applied || row.position_applied.length > 160) return bad("Please enter the position you are applying for.");
    if (row.whatsapp_number && !PHONE.test(row.whatsapp_number)) return bad("Please enter a valid WhatsApp number.");
    if (row.date_of_birth && !/^\d{4}-\d{2}-\d{2}$/.test(row.date_of_birth)) return bad("Please enter a valid date of birth.");
    if ((row.nationality ?? "").length > 60 || (row.current_location ?? "").length > 120) return bad("A field is too long.");
    const listing = str(b.listingId, 40);

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const extra = listing && UUID.test(listing) ? { applied_listing_id: listing } : {};
    // Retry once on the (very unlikely) tracking-code collision.
    for (let attempt = 0; attempt < 2; attempt++) {
      const tracking_code = code();
      const { error } = await db.from("job_applications").insert({ ...row, status: "pending", tracking_code, ...extra });
      if (!error) return json({ success: true, trackingCode: tracking_code });
      if (!/duplicate|unique/i.test(error.message)) { console.error("job application insert failed:", error.message); break; }
    }
    return json({ error: "We could not save your application. Please try again or message us on WhatsApp." }, 500);
  } catch (e) {
    console.error("submit-job-application error:", e);
    return json({ error: "Invalid request" }, 400);
  }
});
