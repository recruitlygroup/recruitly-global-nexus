// "Email me updates" (double opt-in): saves a pending contact and emails a confirmation link.
// Best-effort: a failure here must never block a student from seeing their results.
import { supabase } from "@/integrations/supabase/client";

export const MARKETING_CONSENT_TEXT =
  "Yes, email me study-abroad updates and offers matched to my interests. I can unsubscribe at any time.";

export type SubscribeList = "CEE - MBBS" | "CEE - BDS" | "CEE - BSc Nursing" | "Study abroad (WiseScore)";

export async function subscribeEmail(p: {
  email: string; fullName: string; source: "cee-predictor" | "wisescore"; list: SubscribeList;
  attributes?: Record<string, string | number | null | undefined>;
}) {
  try {
    await supabase.functions.invoke("email-subscription", {
      body: { ...p, attributes: Object.fromEntries(Object.entries(p.attributes ?? {}).filter(([, v]) => v != null && v !== "")), consentText: MARKETING_CONSENT_TEXT },
    });
  } catch (e) { console.warn("email subscribe failed:", e); }
}

export const BLOG_CONSENT_TEXT = "By joining, you agree to get email updates from Recruitly Group. You can unsubscribe at any time.";

/** Blog newsletter box. Returns false when the sign-up was not accepted, so the box never claims a success it did not get. */
export async function subscribeNewsletter(email: string, website: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke("email-subscription", {
      body: { email, source: "blog", list: "Blog newsletter", consentText: BLOG_CONSENT_TEXT, website },
    });
    return !error && data?.ok === true;
  } catch { return false; }
}
