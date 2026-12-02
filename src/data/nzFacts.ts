// New Zealand hub: facts that must come from the business. Everything here is OPTIONAL and the matching page section stays hidden
// until real values are provided. Never put estimates, example candidates or unverified numbers in this file.

export interface NzTrustMetric { value: string; label: string }
export interface NzCandidate {
  ref: string;            // anonymised reference, e.g. "NZ-104"
  role: string;           // e.g. "Class 5 heavy truck driver"
  experience: string;     // e.g. "8 years' experience"
  readiness: string[];    // e.g. ["English tested", "Medical cleared"]
  availability: string;   // e.g. "Available in 4 weeks"
  country?: string;
}

export const NZ_FACTS = {
  /** Real, measured numbers only (e.g. { value: "11 days", label: "average time to first shortlist, 2026" }). Empty = bar of factual capabilities only. */
  trustMetrics: [] as NzTrustMetric[],
  /** Real, consented, anonymised candidate profiles only. Empty = the showcase section is not rendered. */
  candidates: [] as NzCandidate[],
  /** Form reassurance micro-copy. Only keep the 48-hour promise if operations can always deliver it. */
  responseMicrocopy: "No upfront obligation. Receive pre-screened candidate profiles within 48 hours.",
  /** Post-placement replacement guarantee: length as specified by the business; conditions live in the service agreement. */
  guaranteeDays: 90,
  /** Direct link to the full NZ hiring guide PDF once one exists. Empty = the checklist is shown on-screen after the email is submitted. */
  guideDownloadUrl: "",
};
