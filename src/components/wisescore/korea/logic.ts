// Pure eligibility logic for the South Korea checker. All thresholds come from src/data/korea/eligibility.ts.
import { FUNDS_USD, GKS, LANGUAGE_MIN, UNIVERSITIES, type KoreaUniversity, type Tier } from "../../../data/korea/eligibility";

export type KoreaGoal = "language" | "bachelor" | "master";
export type Education = "below-12" | "grade-12" | "bachelor" | "master";
export interface KoreaInput {
  goal: KoreaGoal;
  education: Education;
  age: number | null;
  gradeScale: "gpa" | "percentage";
  grade: number | null;
  topik: number; // 0 = none
  ielts: number | null;
  fundsUsd: number | null;
}

export type Status = "pass" | "fail" | "check";
export interface Check { label: string; status: Status; detail: string }
export interface Award { university: KoreaUniversity; tier: Tier; by: "TOPIK" | "IELTS" }
export interface KoreaResult {
  visa: "D-2" | "D-4-1";
  verdict: "eligible" | "language-first" | "not-yet";
  headline: string;
  checks: Check[];
  awards: Award[];
  gks: Check;
}

const usd = (n: number) => `USD ${n.toLocaleString("en-US")}`;

const bestTier = (tiers: Tier[], score: number | null) => (score === null ? undefined : tiers.find((t) => score >= t.min));

export function awardsFor(input: Pick<KoreaInput, "topik" | "ielts">): Award[] {
  const out: Award[] = [];
  for (const university of UNIVERSITIES) {
    const k = bestTier(university.topik, input.topik || null);
    const e = bestTier(university.ielts, input.ielts);
    if (k && (!e || k.pct >= e.pct)) out.push({ university, tier: k, by: "TOPIK" });
    else if (e) out.push({ university, tier: e, by: "IELTS" });
  }
  return out.sort((a, b) => b.tier.pct - a.tier.pct || a.university.name.localeCompare(b.university.name));
}

function gksCheck(i: KoreaInput): Check {
  const label = "GKS full scholarship";
  if (i.goal === "language") return { label, status: "check", detail: "GKS is for degree study (it includes a Korean language year). Choose Bachelor's or Master's to test it." };
  const level = i.goal === "bachelor" ? "bachelor" : "graduate";
  const reasons: string[] = [];
  const needed: Education = level === "bachelor" ? "grade-12" : "bachelor";
  if (rank(i.education) < rank(needed)) reasons.push(level === "bachelor" ? "you need to finish Grade 12" : "you need a Bachelor's degree");
  if (i.age !== null && i.age > GKS.maxAge[level]) reasons.push(`the age limit is under ${GKS.maxAge[level] + 1}`);
  const min = i.gradeScale === "percentage" ? GKS.minPercent : GKS.minGpa4;
  const gradeLow = i.grade !== null && i.grade < min;
  if (reasons.length) return { label, status: "fail", detail: `Not eligible now: ${reasons.join("; ")}. ${GKS.timing[level]}` };
  if (gradeLow) return { label, status: "check", detail: `Your grade is below ${i.gradeScale === "percentage" ? `${GKS.minPercent}%` : `${GKS.minGpa4} out of 4`}. You can still qualify if you ranked in the top 20% of your class. ${GKS.timing[level]}` };
  if (i.age === null || i.grade === null) return { label, status: "check", detail: `Add your age and grade to test this. ${GKS.timing[level]}` };
  return { label, status: "pass", detail: `You meet the age, education and grade rules. Selection is very competitive. ${GKS.timing[level]}` };
}

const rank = (e: Education) => ["below-12", "grade-12", "bachelor", "master"].indexOf(e);

export function checkKorea(i: KoreaInput): KoreaResult {
  const checks: Check[] = [];
  const needed: Education = i.goal === "master" ? "bachelor" : "grade-12";
  const educationOk = rank(i.education) >= rank(needed);
  checks.push({
    label: "Education",
    status: educationOk ? "pass" : "fail",
    detail: educationOk ? "You have the qualification this route needs." : i.goal === "master" ? "A Master's needs a completed Bachelor's degree." : "You need to complete Grade 12 (+2) or equivalent first.",
  });

  const languageOk = i.topik >= LANGUAGE_MIN.topik || (i.ielts !== null && i.ielts >= LANGUAGE_MIN.ielts);
  checks.push(i.goal === "language"
    ? { label: "Language", status: "pass", detail: "Korean language courses do not usually ask for a TOPIK score to start." }
    : {
      label: "Language",
      status: languageOk ? "pass" : "fail",
      detail: languageOk
        ? `Meets the usual minimum (TOPIK ${LANGUAGE_MIN.topik} for Korean-taught or IELTS ${LANGUAGE_MIN.ielts} for English-taught). Some programmes ask for more.`
        : `Most guides ask for TOPIK ${LANGUAGE_MIN.topik} or IELTS ${LANGUAGE_MIN.ielts}. A few arts programmes accept TOPIK 2.`,
    });

  const need = i.goal === "language" ? FUNDS_USD.language : FUNDS_USD.degree;
  checks.push({
    label: "Bank balance",
    status: i.fundsUsd === null ? "check" : i.fundsUsd >= need ? "pass" : "check",
    detail: i.fundsUsd !== null && i.fundsUsd >= need
      ? `Meets the ${usd(need)} seen in the guides we checked. The embassy in Nepal also asks for a 6-month statement from an "A level" bank.`
      : `Plan for about ${usd(need)}. Some schools ask for less or more, so check the guide. The embassy in Nepal asks for a 6-month statement from an "A level" bank.`,
  });

  checks.push({
    label: "Grades",
    status: "check",
    detail: "Most of the guides we checked publish no fixed minimum GPA for admission; universities judge your transcripts. Some language institutes ask for 70% or more.",
  });

  const visa: KoreaResult["visa"] = i.goal === "language" || (educationOk && !languageOk) ? "D-4-1" : "D-2";
  const verdict: KoreaResult["verdict"] = !educationOk ? "not-yet" : i.goal !== "language" && !languageOk ? "language-first" : "eligible";
  const headline =
    verdict === "not-yet" ? "Not eligible yet: finish the required qualification first."
    : verdict === "language-first" ? "Start with a Korean language course (D-4-1), then move to your degree."
    : i.goal === "language" ? "You can apply for a Korean language course (D-4-1)."
    : `You can apply for a ${i.goal === "bachelor" ? "Bachelor's" : "Master's"} degree (D-2).`;

  return {
    visa,
    verdict,
    headline,
    checks,
    awards: i.goal === "bachelor" && educationOk ? awardsFor(i) : [],
    gks: gksCheck(i),
  };
}
