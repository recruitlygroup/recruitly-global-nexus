// One way to submit any hiring / host / training-place request. It is saved by the submit-hiring-request edge function
// (validation, honeypot, rate limit) and shows up in the admin Hiring tab with a staff alert.
import { supabase } from "@/integrations/supabase/client";
import { trackLead } from "@/lib/analytics";

const W3F_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined) || "4fb30386-6a59-42c3-9477-add9efb13dad";

export interface HiringRequest {
  source: "website" | "intern-host" | "germany-ausbildung";
  companyName?: string; contactName?: string; jobTitle?: string; email: string; phone?: string;
  /** Role, trade or training track. Required. */
  role: string; quantity?: string | number; targetCountry?: string; message?: string;
  /** Any other labelled answers from the form. Shown to staff as-is. */
  details?: Record<string, string | string[]>;
  honeypot?: string;
}

export interface HiringResult { ok: boolean; error: string; validation: boolean }

export async function submitHiringRequest(body: HiringRequest): Promise<HiringResult> {
  const { data, error } = await supabase.functions.invoke("submit-hiring-request", { body });
  if (!error && !data?.error) return { ok: true, error: "", validation: false };
  const ctx = (error as { context?: Response } | null)?.context;
  const status = ctx && typeof ctx.status === "number" ? ctx.status : 0;
  let message: string = data?.error ?? "";
  if (ctx && typeof ctx.clone === "function") {
    try { const j = await ctx.clone().json(); message = j?.error || message; } catch { /* no JSON body */ }
  }
  // 400 / 429 are real answers from the function: show them. Anything else means the function was unreachable.
  const validation = status === 400 || status === 429;
  if (!validation) console.error("submit-hiring-request unavailable", { status, error });
  return { ok: false, error: message || "We could not send your request right now.", validation };
}

/** Email copy for the team through Web3Forms. Used as a backup, so a request is never lost if the database is unreachable. */
export async function emailHiringRequest(subject: string, fromName: string, fields: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: W3F_KEY, subject, from_name: fromName, botcheck: "", ...fields }),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok && json?.success !== false;
  } catch { return false; }
}

/** Sign-ups and short messages that land in intent_leads (site message widget), via submit-intent-lead. */
export async function submitIntentLead(body: Record<string, unknown>): Promise<{ ok: boolean; error: string }> {
  const { data, error } = await supabase.functions.invoke("submit-intent-lead", { body });
  if (!error && !data?.error) { trackLead(String(body.source || "enquiry")); return { ok: true, error: "" }; }
  const ctx = (error as { context?: Response } | null)?.context;
  let message: string = data?.error ?? "";
  if (ctx && typeof ctx.clone === "function") { try { message = (await ctx.clone().json())?.error || message; } catch { /* no JSON body */ } }
  return { ok: false, error: message || "We could not save your request right now. Please try again, or message us on WhatsApp." };
}

/** Candidate job application (/jobs Apply form), saved by submit-job-application. Returns the tracking code. */
export async function submitJobApplication(body: Record<string, unknown>): Promise<{ ok: boolean; error: string; trackingCode: string }> {
  const { data, error } = await supabase.functions.invoke("submit-job-application", { body });
  if (!error && data?.success && data?.trackingCode) { trackLead("job_application"); return { ok: true, error: "", trackingCode: String(data.trackingCode) }; }
  const ctx = (error as { context?: Response } | null)?.context;
  let message: string = data?.error ?? "";
  if (ctx && typeof ctx.clone === "function") { try { message = (await ctx.clone().json())?.error || message; } catch { /* no JSON body */ } }
  return { ok: false, error: message || "We could not save your application. Please try again or message us on WhatsApp.", trackingCode: "" };
}
