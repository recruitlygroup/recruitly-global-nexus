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
