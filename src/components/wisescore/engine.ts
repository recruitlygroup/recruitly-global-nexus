/* eslint-disable @typescript-eslint/no-explicit-any */
// WiseScore engine: scoring + admin-driven acceptance chance + Top-5 recommendations.
// Everything that used to be hard-coded (the South-Asian "no English test" penalty) is now read from
// `wisescore_demographics`, and per-university numbers come from `universities` / `wisescore_acceptance_overrides`.
import { supabase } from "@/integrations/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PROGRAM_OPTIONS, STREAM_OPTIONS, DEGREE_OPTIONS } from "./options";
import { classifyProgramLevel, effectiveLevel, programFitsLevel } from "./levels";

// New tables/columns are not in the generated Supabase types yet → untyped handle (same approach as lib/universityApi.ts).
const db = supabase as unknown as SupabaseClient;

export interface FormState {
  fullName: string; email: string; phone: string;
  degree: string; destination: string; stream: string; program: string;
  nationality: string; ageRange: string; highestEducation: string; educationStatus: string; educationGap: string;
  gradingScheme: string; gradeValue: string; englishTest: string; englishScore: string; hasPassport: string;
}
export const EMPTY_FORM: FormState = {
  fullName: "", email: "", phone: "", degree: "", destination: "", stream: "", program: "", nationality: "",
  ageRange: "", highestEducation: "", educationStatus: "", educationGap: "", gradingScheme: "", gradeValue: "",
  englishTest: "", englishScore: "", hasPassport: "",
};

export interface Demographic {
  id: string; label: string; nationalities: string[];
  no_english_penalty: number; acceptance_adjust: number; is_default: boolean;
  risk_note?: string | null;
  /** Score-component weights in percent (100 = neutral). */
  grade_weight?: number; english_weight?: number; background_weight?: number;
  /** Extra acceptance adjustment (pp) when the student's destination is this country. */
  country_adjust?: Record<string, number>;
}
export const demoAdjustFor = (d: Demographic, destination: string): number =>
  (d.acceptance_adjust || 0) + (d.country_adjust?.[destination] ?? 0);

// Used only if the table cannot be read (offline / migration not yet applied) — mirrors the original hard-coded rule.
export const FALLBACK_DEMOGRAPHICS: Demographic[] = [
  { id: "fallback-south-asian", label: "South Asian", is_default: false, no_english_penalty: 15, acceptance_adjust: 0,
    nationalities: ["Indian", "Pakistani", "Bangladeshi", "Nepalese", "Sri Lankan", "Afghan", "Maldivian", "Bhutanese"] },
  { id: "fallback-default", label: "All other nationalities", is_default: true, no_english_penalty: 0, acceptance_adjust: 0, nationalities: [] },
];

export async function loadDemographics(): Promise<Demographic[]> {
  try {
    const { data, error } = await db.from("wisescore_demographics").select("*").eq("is_active", true).order("sort_order");
    if (error || !data?.length) return FALLBACK_DEMOGRAPHICS;
    const list = data as Demographic[];
    // Per-country adjustments are optional — if the table is missing/unreadable the groups still work.
    try {
      const { data: ca } = await db.from("wisescore_demographic_country_adjust").select("demographic_id,country,acceptance_adjust");
      for (const r of (ca ?? []) as any[]) {
        const d = list.find((x) => x.id === r.demographic_id);
        if (d) (d.country_adjust ??= {})[r.country] = r.acceptance_adjust;
      }
    } catch { /* ignore */ }
    return list;
  } catch { return FALLBACK_DEMOGRAPHICS; }
}

export const pickDemographic = (list: Demographic[], nationality: string): Demographic =>
  list.find((d) => d.nationalities.includes(nationality)) ?? list.find((d) => d.is_default) ?? list[list.length - 1];

// ── Score (same weights as the previous WiseScoreFormV2; only the visa-risk penalty is now data-driven) ──
export interface ScoreResult { score: number; tier: string; advice: string; hasVisaRisk: boolean; demographic: Demographic; riskNote: string | null }

const MOI_RECENT = ["none", "0-1", "1-2"];

export function computeScore(f: FormState, demographic: Demographic): ScoreResult {
  let score = 0;
  const g = parseFloat(f.gradeValue) || 0;
  const wGrade = (demographic.grade_weight ?? 100) / 100, wEng = (demographic.english_weight ?? 100) / 100, wBg = (demographic.background_weight ?? 100) / 100;
  if (f.gradingScheme === "division") score += { distinction: 35, first: 20, second: 10 }[f.gradeValue as "distinction"] ?? 5;
  else if (f.gradingScheme === "gpa") score += g >= 3.7 ? 35 : g >= 3.3 ? 25 : g >= 3.0 ? 20 : g >= 2.8 ? 15 : g >= 2.4 ? 10 : 5;
  else if (f.gradingScheme === "percentage") score += g >= 80 ? 35 : g >= 70 ? 25 : g >= 60 ? 18 : g >= 50 ? 10 : 5;
  else if (f.gradingScheme === "cgpa") score += g >= 9 ? 35 : g >= 8 ? 25 : g >= 7 ? 20 : 10;

  score *= wGrade; // everything added so far is the grade component
  const afterGrade = score;
  if (f.englishTest !== "moi" && f.englishScore) {
    const s = parseFloat(f.englishScore) || 0;
    const t = f.englishTest;
    if (t === "ielts") score += s >= 7 ? 30 : s >= 6 ? 20 : 15;
    else if (t === "toefl") score += s >= 100 ? 30 : s >= 80 ? 20 : 15;
    else if (t === "pte") score += s >= 65 ? 30 : s >= 55 ? 20 : 15;
    else score += 15;
  }
  else if (f.englishTest === "moi" && MOI_RECENT.includes(f.educationGap)) score += 8; // many (not all) universities accept an MOI letter from recent graduates
  score = afterGrade + (score - afterGrade) * wEng; // english component
  const afterEng = score;
  score += ({ master: 15, "4yr-bachelor": 12, "3yr-bachelor": 10, "a-level": 8 } as Record<string, number>)[f.highestEducation] ?? 5;
  score += ({ none: 10, "0-1": 8, "1-2": 5 } as Record<string, number>)[f.educationGap] ?? 0;
  if (f.hasPassport === "yes") score += 5;
  score = afterEng + (score - afterEng) * wBg; // education / gap / passport component

  const penalty = demographic.no_english_penalty || 0;
  const hasVisaRisk = f.englishTest === "moi" && penalty > 0;
  if (hasVisaRisk) score -= penalty;
  score = Math.max(0, Math.min(100, Math.round(score)));

  let tier: string, advice: string;
  if (score >= 80) { tier = "Top Candidate"; advice = "Your grades and English score are strong. Compare them with each university's stated requirements and apply early."; }
  else if (score >= 65) { tier = "Strong Candidate"; advice = "Good profile. Strengthening your English score may widen your options."; }
  else if (score >= 50) { tier = "Developing Candidate"; advice = "You have potential. An English test (IELTS/PTE) can strengthen your profile."; }
  else { tier = "High Risk - Needs Improvement"; advice = "Some requirements may not be met yet. An English test and stronger grades can help; ask us about pathway options."; }
  if (hasVisaRisk) advice = "⚠️ ENGLISH TEST NEEDED: " + advice + " Several universities do not accept an MOI letter or Grade 12 English as proof, so an IELTS/PTE/TOEFL score keeps more options open.";
  return { score, tier, advice, hasVisaRisk, demographic, riskNote: demographic.risk_note?.trim() || null };
}

// ── Acceptance chance ───────────────────────────────────────────────────────
//   start  = admin override for (program|university, demographic)   — exact % the admin typed
//            otherwise  program.base ?? university.base  + demographic.acceptance_adjust
//   chance = start + (WiseScore − 60) × 0.4, clamped to 5…97
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
export function computeChance(o: { score: number; base: number; demographicAdjust: number; override?: number | null; extra?: number }): number {
  const start = o.override ?? clamp(o.base + o.demographicAdjust, 1, 99);
  return clamp(Math.round(start + (o.score - 60) * 0.4 + (o.extra ?? 0)), 5, 97);
}
// ── Country rules: age preference + study-gap tolerance (admin-editable, table wisescore_country_rules) ──
export interface CountryRule { country: string; age_adjust: Record<string, number>; gap_adjust: Record<string, number>; note: string | null }
export async function loadCountryRule(country: string): Promise<CountryRule | null> {
  try {
    const { data } = await db.from("wisescore_country_rules").select("country,age_adjust,gap_adjust,note").eq("country", country).maybeSingle();
    return (data as CountryRule) ?? null;
  } catch { return null; }
}
export const countryAdjustPP = (rule: CountryRule | null, f: FormState): number =>
  rule ? (rule.age_adjust?.[f.ageRange] ?? 0) + (rule.gap_adjust?.[f.educationGap] ?? 0) : 0;
export function countryNotes(rule: CountryRule | null, f: FormState): string[] {
  if (!rule) return [];
  const out: string[] = [];
  const gap = rule.gap_adjust?.[f.educationGap] ?? 0, age = rule.age_adjust?.[f.ageRange] ?? 0;
  if (gap < 0) out.push(`Your study gap lowers your admission chances in ${f.destination}. A clear, documented explanation (work, courses, language study) helps.`);
  if (age < 0) out.push(`In ${f.destination}, places are often awarded to younger applicants when scores are equal, so a higher age slightly lowers your chance.`);
  if (rule.note) out.push(rule.note);
  return out;
}

export const matchLabel = (chance: number) => chance >= 70 ? "Strong match" : chance >= 45 ? "Good match" : "Ambitious reach";

// ── Recommendations ─────────────────────────────────────────────────────────
export interface MatchedProgram {
  id: string; course_name: string; level: string | null; tuition_fee: string | null;
  external_link: string | null; internal_link: string | null;
}
export interface Recommendation {
  id: string; slug: string | null; name: string; country: string; type: string | null;
  website: string | null; imageUrl: string | null; applyEmail: string | null;
  chance: number; label: string; program: MatchedProgram | null; verified: boolean;
}

// The imported dataset contains some non-university rows (e.g. "1", "ID", banner text) — never recommend those.
const isRealUniversityName = (n: string) => /[A-Za-zÀ-ÿ]{3}/.test(n) && !/^\d+$/.test(n.trim()) && !/study programs/i.test(n) && n.trim().length >= 4;

const programLabel = (f: FormState) => PROGRAM_OPTIONS[f.stream]?.find((p) => p.value === f.program)?.label ?? "";
export const streamLabel = (f: FormState) => STREAM_OPTIONS.find((s) => s.value === f.stream)?.label ?? f.stream;
/** Note shown when the requested level had to be corrected (e.g. a +2 / A-Level student asked for a master's). */
export const levelNotice = (f: FormState): string | null => effectiveLevel(f.degree, f.highestEducation).message;
export const degreeLabel = (f: FormState) => { const v = effectiveLevel(f.degree, f.highestEducation).level; return DEGREE_OPTIONS.find((d) => d.value === v)?.label ?? v; };


const GENERIC_WORDS = ["science", "management", "engineering", "technology"];
const searchTokens = (label: string) => label.split(/[^a-z]+/).filter((t) => t.length > 3 && !GENERIC_WORDS.includes(t));

/** How well a programme matches the chosen subject (0 = not at all). Whole words only, so "human" does not match "humanities". */
export function matchStrength(p: { course_name?: string | null; department?: string | null }, label: string): number {
  const l = label.toLowerCase();
  if (!l) return 0;
  const hay = `${p.course_name ?? ""} ${p.department ?? ""}`.toLowerCase();
  return (hay.includes(l) ? 3 : 0) + searchTokens(l).filter((t) => new RegExp(`\\b${t}\\b`).test(hay)).length;
}

function pickProgram(allProgs: any[], f: FormState): { program: any; strength: number } | null {
  const label = programLabel(f);
  // Level is a hard filter, never a bonus: a +2 / A-Level student is never shown a master's programme (and vice versa).
  const target = effectiveLevel(f.degree, f.highestEducation).level;
  let best: any = null, bestScore = 0;
  for (const p of allProgs) {
    if (!programFitsLevel(classifyProgramLevel(p), target)) continue;
    const s = matchStrength(p, label);
    // On a tie, prefer a programme we have checked, then one with a link.
    const better = s > bestScore || (s === bestScore && s > 0 && rankProgram(p) > rankProgram(best));
    if (better) { best = p; bestScore = s; }
  }
  return best ? { program: best, strength: bestScore } : null;
}
const rankProgram = (p: any) => (p?.data_status === "verified" ? 2 : 0) + (p?.external_link || p?.program_url || p?.link ? 1 : 0);

export async function fetchRecommendations(f: FormState, result: ScoreResult): Promise<Recommendation[]> {
  const { data: unis, error } = await db.from("universities")
    .select("id,slug,university_name,country,type,website_url,link,image_url,apply_email,base_acceptance,wisescore_rank,data_status")
    .eq("country", f.destination).or("status.is.null,status.neq.CLOSED").eq("wisescore_enabled", true)
    .order("wisescore_rank", { ascending: true, nullsFirst: false })
    .order("university_name").limit(500);
  if (error) throw error;

  const w = (s: string | null) => (s === "verified" ? 0 : s === "partial" ? 1 : 2);
  const real = ((unis ?? []) as any[])
    .filter((u) => isRealUniversityName(u.university_name))
    .sort((a, b) => (a.wisescore_rank ?? 999) - (b.wisescore_rank ?? 999) || w(a.data_status) - w(b.data_status) || a.university_name.localeCompare(b.university_name))
    // The imported list repeats some universities; keep the first row per name so a student never sees one twice.
    .filter((u, i, all) => all.findIndex((x) => x.university_name.trim().toLowerCase() === u.university_name.trim().toLowerCase()) === i);
  if (!real.length) return [];

  // Find the courses first, then the universities that teach them: a university without a matching course is only
  // shown when no university in the country has one.
  const label = programLabel(f).toLowerCase();
  const words = [...new Set([...searchTokens(label), ...(searchTokens(label).length ? [] : label.split(/[^a-z]+/).filter((t) => t.length > 3))])];
  let progs: any[] = [];
  if (words.length) {
    const { data, error: progError } = await db.from("university_programs")
      .select("id,university_id,university_name,course_name,level,department,tuition_fee,base_acceptance,external_link,internal_link,link,program_url,data_status")
      .eq("country", f.destination).or("status.is.null,status.neq.CLOSED")
      .or(words.flatMap((t) => [`course_name.ilike.%${t}%`, `department.ilike.%${t}%`]).join(",")).limit(1000);
    if (progError) throw progError;
    progs = (data ?? []) as any[];
  }
  const withMatch = real.map((u) => ({ u, match: pickProgram(progs.filter((p) => p.university_id === u.id || p.university_name === u.university_name), f) }));
  const matched = withMatch.filter((x) => x.match).sort((a, b) => b.match!.strength - a.match!.strength); // stable: keeps the rank order within a strength
  const chosen = (matched.length ? matched : withMatch).slice(0, 5);
  const top = chosen.map((x) => x.u);

  const ids = top.map((u) => u.id);
  const demo = result.demographic;
  const extra = countryAdjustPP(await loadCountryRule(f.destination), f);
  const hasRealDemo = !demo.id.startsWith("fallback");

  const ovRes = hasRealDemo
    ? await db.from("wisescore_acceptance_overrides").select("university_id,program_id,acceptance_pct").in("university_id", ids).eq("demographic_id", demo.id)
    : { data: [] as any[] };
  const overrides = ((ovRes as any).data ?? []) as any[];

  return top.map((u): Recommendation => {
    const prog = chosen.find((x) => x.u.id === u.id)?.match?.program ?? null;
    const ovProg = prog ? overrides.find((o) => o.program_id === prog.id)?.acceptance_pct : undefined;
    const ovUni = overrides.find((o) => o.university_id === u.id && !o.program_id)?.acceptance_pct;
    const chance = computeChance({
      score: result.score,
      base: prog?.base_acceptance ?? u.base_acceptance ?? 60,
      demographicAdjust: demoAdjustFor(demo, f.destination),
      override: ovProg ?? ovUni ?? null,
      extra,
    });
    return {
      id: u.id, slug: u.slug, name: u.university_name, country: u.country, type: u.type,
      website: u.website_url || u.link || null, imageUrl: u.image_url || null, applyEmail: u.apply_email || null,
      chance, label: matchLabel(chance), verified: u.data_status === "verified",
      program: prog ? {
        id: prog.id, course_name: prog.course_name, level: prog.level, tuition_fee: prog.tuition_fee,
        external_link: [prog.external_link, prog.program_url, prog.link].find((x) => /^https?:\/\//i.test(x ?? "")) || null, internal_link: prog.internal_link || null,
      } : null,
    };
  });
}

// ── University photo ────────────────────────────────────────────────────────
// Admin-set `image_url` always wins. Otherwise we look up the lead photo from the university's Wikipedia page
// (free, CORS-enabled) and cache it for the session. Logos/seals are rejected; the card falls back to a designed placeholder.
const BAD_IMG = /logo|seal|coat_of_arms|crest|emblem|wordmark|\.svg/i;
export async function lookupUniversityPhoto(name: string): Promise<string | null> {
  const key = `ws-photo:${name}`;
  try { const c = sessionStorage.getItem(key); if (c !== null) return c || null; } catch { /* storage unavailable */ }
  const title = name.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim().replace(/ /g, "_");
  let url: string | null = null;
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
    if (res.ok) {
      const j = await res.json();
      const src: string | undefined = j?.originalimage?.source || j?.thumbnail?.source;
      if (src && j?.type === "standard" && !BAD_IMG.test(src)) {
        url = j?.thumbnail?.source && /\/\d+px-/.test(j.thumbnail.source) ? j.thumbnail.source.replace(/\/\d+px-/, "/960px-") : src;
      }
    }
  } catch { /* offline / blocked → placeholder */ }
  try { sessionStorage.setItem(key, url ?? ""); } catch { /* ignore */ }
  return url;
}


/** Admission-pathway notices for the result screen (rules from university / DAAD-style requirements, not numbers). */
export function admissionNotices(f: FormState): string[] {
  const out: string[] = [];
  if (f.destination === "Germany" && f.nationality === "Nepalese" && f.degree === "bachelor" && f.highestEducation === "grade-12")
    out.push("Germany: Nepal's Grade 12 (12 years of school) is normally not enough for direct bachelor entry. Most Nepali applicants join a one-year foundation course (Studienkolleg) first, so plan for that pathway and German language.");
  if (f.englishTest === "moi" && !MOI_RECENT.includes(f.educationGap))
    out.push("An MOI letter is usually accepted only for recent graduates (some universities say within 2 years of finishing). With your gap you will probably need an English test.");
  if (f.englishTest === "moi")
    out.push("Some UK universities, for example Manchester and Aston, do not accept an MOI letter or Nepal's Grade 12 English as English proof. Others, such as UEL and St Mary's, do under conditions.");
  return out;
}
