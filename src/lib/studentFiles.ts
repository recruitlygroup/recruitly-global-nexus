export const DOCUMENTS = ["Passport", "Academic certificates", "Language test", "Offer letter", "Financial proof", "NOC", "Statement of purpose", "Medical / TB test", "Police clearance", "Visa application filed"];
export const VISA_STATUSES = ["preparing", "applied", "approved", "refused", "withdrawn"] as const;
export interface StudentFile {
  id: string; full_name: string; whatsapp: string | null; country: string; university: string | null; intake: string | null;
  deadline: string | null; documents: Record<string, boolean>; visa_status: (typeof VISA_STATUSES)[number]; decision_date: string | null; notes: string | null;
}

/** Success rate per country from decided files only: approved / (approved + refused). */
export function successRates(files: Pick<StudentFile, "country" | "visa_status">[]) {
  const by = new Map<string, { approved: number; refused: number }>();
  for (const f of files) {
    if (f.visa_status !== "approved" && f.visa_status !== "refused") continue;
    const key = f.country.trim();
    const row = by.get(key) ?? { approved: 0, refused: 0 };
    row[f.visa_status] += 1;
    by.set(key, row);
  }
  return [...by].map(([country, r]) => ({ country, ...r, rate: Math.round((100 * r.approved) / (r.approved + r.refused)) }));
}
