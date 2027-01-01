export type Source = "wisescore" | "intent" | "consultation" | "b2b" | "hiring";
export interface Lead { source: Source; id: string; name: string; phone: string; email: string; topic: string; at: string }

/** Digits for a wa.me link. A bare 10-digit 97/98 number is a Nepali mobile; other bare numbers are left alone. */
export function waNumber(phone: string): string | null {
  let d = phone.replace(/\D/g, "").replace(/^00/, "");
  if (/^9[78]\d{8}$/.test(d)) d = `977${d}`;
  return d.length >= 11 && d.length <= 15 ? d : null;
}

export function message(lead: Lead, lang: "en" | "ne"): string {
  const first = lead.name.trim().split(/\s+/)[0] || "";
  const business = lead.source === "b2b" || lead.source === "hiring";
  const topic = lead.topic ? ` (${lead.topic})` : "";
  if (lang === "ne") {
    return business
      ? `नमस्ते ${first} जी, म Recruitly Group बाट लेख्दैछु। कामदार आवश्यकताबारे तपाईंको अनुरोध${topic} पायौं। कुरा गर्न कुन समय मिल्छ?`
      : `नमस्ते ${first}, म Recruitly Group बाट लेख्दैछु। तपाईंको सोधपुछ${topic} पायौं। के म केही कुरा सोध्न सक्छु? कुन समय कुरा गर्न मिल्छ?`;
  }
  return business
    ? `Hello ${first}, this is Recruitly Group. We received your staffing request${topic}. When is a good time to talk?`
    : `Hello ${first}, this is Recruitly Group. We received your enquiry${topic}. May I ask you a few questions? When is a good time to talk?`;
}
