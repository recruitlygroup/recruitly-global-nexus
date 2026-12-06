// Study-level rules for WiseScore. Pure functions (no I/O) so they can be tested and reused.
//
// Two problems this fixes:
//  1. A student who has only finished Grade 12 / +2 / A-Level could be shown master's programmes, because the programme matcher only gave a
//     small bonus to a matching level instead of excluding wrong-level programmes.
//  2. The student's highest completed education was never used to limit which level can be suggested.

export type TargetLevel = "bachelor" | "master" | "phd" | "non-degree";
export type ProgramLevel = "bachelor" | "master" | "phd" | "single-cycle" | "unknown";

const SECONDARY = new Set(["grade-12", "a-level"]);
const BACHELOR_DONE = new Set(["3yr-bachelor", "4yr-bachelor"]);

export const EDUCATION_NAMES: Record<string, string> = {
  "grade-12": "Grade 12 / +2 / high school", "a-level": "A-Level", "3yr-bachelor": "a 3-year bachelor's", "4yr-bachelor": "a 4-year bachelor's", master: "a master's degree",
};

export interface EffectiveLevel { level: TargetLevel; adjusted: boolean; message: string | null }

/** The level we can honestly recommend, given what the student wants and what they have already completed. */
export function effectiveLevel(degree: string, highestEducation: string): EffectiveLevel {
  const want = (["bachelor", "master", "phd", "non-degree"].includes(degree) ? degree : "bachelor") as TargetLevel;
  const has = EDUCATION_NAMES[highestEducation] ?? "your current level";
  if (SECONDARY.has(highestEducation) && (want === "master" || want === "phd")) {
    return { level: "bachelor", adjusted: true, message: `You have completed ${has}, so a ${want === "master" ? "master's" : "PhD"} is not the next step yet. You need a bachelor's degree first, so these are bachelor's programmes.` };
  }
  if (BACHELOR_DONE.has(highestEducation) && want === "phd") {
    return { level: "master", adjusted: true, message: `A PhD normally requires a master's degree first. Since you have completed ${has}, these are master's programmes.` };
  }
  return { level: want, adjusted: false, message: null };
}

/** Classifies a database programme row. Italian single-cycle degrees (Medicine, Dentistry, Pharmacy, Law...) are entered straight after high school. */
export function classifyProgramLevel(p: { level?: string | null; course_name?: string | null }): ProgramLevel {
  const fromLevel = classifyText(p.level ?? "");
  if (fromLevel !== "unknown") return fromLevel;
  return classifyText(p.course_name ?? "");
}

function classifyText(raw: string): ProgramLevel {
  const t = raw.toLowerCase();
  if (!t.trim()) return "unknown";
  if (/ph\.?\s?d|doctora|dottorato/.test(t)) return "phd";
  if (/single[\s-]?cycle|ciclo\s+unico/.test(t)) return "single-cycle";
  if (/master|\bmsc\b|\bm\.?sc\b|\bmba\b|postgrad|magistrale|\blm-?\d|second[\s-]cycle/.test(t)) return "master";
  if (/bachelor|undergrad|\bbsc\b|\bb\.?sc\b|\bba\b|laurea(?!\s+magistrale)|first[\s-]cycle|\bl-?\d{1,2}\b/.test(t)) return "bachelor";
  return "unknown";
}

/** Strict: a programme of a known, different level is never offered; unknown-level programmes are not offered either (accuracy over quantity). */
export function programFitsLevel(cls: ProgramLevel, target: TargetLevel): boolean {
  if (target === "non-degree") return true;
  if (target === "bachelor") return cls === "bachelor" || cls === "single-cycle";
  if (target === "master") return cls === "master";
  return cls === "phd";
}
