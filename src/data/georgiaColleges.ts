// Georgian universities offering the three CEE programmes in English, taken from Recruitly's "Study in Georgia" partner sheet.
// Names only: fees and seat availability change every intake, so the counsellor confirms them before any commitment.

export type GeorgiaProgram = "MBBS" | "BDS" | "BSc Nursing";

export interface GeorgiaCollege {
  name: string;
  city: string;
  programs: GeorgiaProgram[];
}

export const GEORGIA_COLLEGES: GeorgiaCollege[] = [
  { name: "Alte University (AU)", city: "Tbilisi", programs: ["MBBS", "BDS"] },
  { name: "University of Georgia (UG)", city: "Tbilisi", programs: ["MBBS", "BDS", "BSc Nursing"] },
  { name: "Ilia State University (ISU)", city: "Tbilisi", programs: ["MBBS"] },
  { name: "Georgian National University SEU", city: "Tbilisi", programs: ["MBBS", "BDS", "BSc Nursing"] },
];
