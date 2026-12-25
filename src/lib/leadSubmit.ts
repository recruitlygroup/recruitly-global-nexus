// Submits a B2B hiring enquiry. Primary path: the `submit-b2b-lead` edge function (validation, honeypot, rate limit, stored in the DB).
// If that function cannot be reached at all (not deployed, network/CORS), the enquiry is sent to the team by email through Web3Forms
// instead of being lost, and the visitor still sees a success message. Validation errors (400/429) are shown as they are.
import { supabase } from "@/integrations/supabase/client";
import { trackLead } from "@/lib/analytics";

// Same public Web3Forms key already used by the Germany and Intern pages; it is public by design (restrict it by domain in the dashboard).
const W3F_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined) || "4fb30386-6a59-42c3-9477-add9efb13dad";

export type LeadResult = { ok: true; via: "database" | "email" } | { ok: false; error: string };

async function emailFallback(body: Record<string, unknown>): Promise<boolean> {
  const s = (v: unknown) => (Array.isArray(v) ? v.join(", ") : v == null ? "" : String(v));
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: W3F_KEY, from_name: "Recruitly website (saved by email, database function unreachable)", botcheck: "",
        subject: `New ${s(body.market)} enquiry: ${s(body.companyName)}`,
        name: s(body.contactName), email: s(body.email), phone: s(body.phone), company: s(body.companyName),
        market: s(body.market), contact_type: s(body.contactType), trade: s(body.trade), workers_needed: s(body.workersNeeded),
        timeframe: s(body.timeframe), sourcing_pools: s(body.pools), sponsor_status: s(body.sponsorStatus),
        message: s(body.message), source_page: s(body.sourcePage),
      }),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok && json?.success !== false;
  } catch { return false; }
}

export async function submitB2bLead(body: Record<string, unknown>): Promise<LeadResult> {
  const { data, error } = await supabase.functions.invoke("submit-b2b-lead", { body });
  if (!error && !data?.error) { trackLead("employer_enquiry"); return { ok: true, via: "database" }; }

  const ctx = (error as { context?: Response } | null)?.context;
  const status = ctx && typeof ctx.status === "number" ? ctx.status : 0;
  let serverMessage: string = data?.error ?? "";
  if (ctx && typeof ctx.clone === "function") {
    try { const j = await ctx.clone().json(); serverMessage = j?.error || j?.message || serverMessage; } catch { /* no JSON body */ }
  }

  // Real answers from a working function: show them, do not mask them.
  if (status === 400 || status === 429 || (status === 0 && data?.error)) {
    return { ok: false, error: serverMessage || "Please check the form and try again." };
  }

  // Function missing / down / unreachable: do not lose the lead.
  console.error("submit-b2b-lead unavailable", { status, error, data });
  if (await emailFallback(body)) { trackLead("employer_enquiry"); return { ok: true, via: "email" }; }
  return { ok: false, error: "We could not send your enquiry right now. Please email us or message us on WhatsApp and we will reply the same day." };
}
