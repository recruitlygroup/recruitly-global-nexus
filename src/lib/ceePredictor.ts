// CEE admission engine: exact standing (from real MEC 2083 result lists) compared with REAL last-admitted ranks from MEC
// matching lists for BS 2082, 2081 and 2080 (src/data/ceeAdmissionHistory.ts, ceeCutoffs.ts). No estimated closing ranks.
import { MBBS_QUOTAS } from "@/data/ceeCutoffs";
import { FEE_CEILING_NPR, NEPAL_COLLEGES, type NepalCollege } from "@/data/nepalColleges";
import { HISTORY_YEARS, NURSING_OPEN_BY_COLLEGE, PAYING_HISTORY, QUALIFIED_BY_YEAR, QUOTA_HISTORY } from "@/data/ceeAdmissionHistory";
import type { ResultProgram } from "@/lib/ceeResults";

export type Program = ResultProgram;
export type Tier = "high" | "borderline" | "low";
/** Reservation groups a candidate can tick. A candidate may hold several at once (e.g. Female + Janajati + Backward area). */
export type Group =
  | "Janajati" | "Madhesi" | "Dalit" | "Tharu" | "Muslim" | "Khas Arya" | "Backward Area" | "Disability" | "Martyr Family";
export const GROUPS: Group[] = ["Janajati", "Madhesi", "Dalit", "Tharu", "Muslim", "Khas Arya", "Backward Area", "Disability", "Martyr Family"];

export interface Category {
  female: boolean;
  groups: Group[];
  /** Foreign national: no Nepal reservation quota applies, Open merit only. */
  foreign?: boolean;
}

export const NO_CATEGORY: Category = { female: false, groups: [] };

/** Short label saved on the lead and shown in the report, e.g. "Female + Janajati". "Open" when no quota is ticked. */
export function categoryLabel(c: Category): string {
  if (c.foreign) return "Foreign";
  const parts = [...(c.female ? ["Female"] : []), ...c.groups];
  return parts.length ? parts.join(" + ") : "Open";
}

/** Inverse of categoryLabel, also reads the single labels saved by the old dropdown ("Open", "Female", "Dalit"...). */
export function parseCategoryLabel(label: string): Category {
  const parts = label.split("+").map((x) => x.trim()).filter(Boolean);
  if (parts.includes("Foreign")) return { female: false, groups: [], foreign: true };
  return { female: parts.includes("Female"), groups: GROUPS.filter((g) => parts.includes(g)) };
}

/** Quotas a candidate may compete in, from the MBBS quota table (ids in ceeCutoffs.ts).
 *  Combined quotas apply only when BOTH conditions hold (Dalit female needs Dalit AND female, Madhesi Dalit needs Madhesi AND Dalit,
 *  Muslim female needs Muslim AND female). Everyone also competes in Open merit. */
export function quotaIds(c: Category): string[] {
  const ids = ["open"];
  if (c.foreign) return ids;
  const g = new Set(c.groups);
  if (c.female) ids.push("female");
  if (g.has("Janajati")) ids.push("janajati");
  if (g.has("Madhesi")) ids.push("madhesi");
  if (g.has("Dalit")) ids.push("dalit");
  if (g.has("Madhesi") && g.has("Dalit")) ids.push("madhesi_dalit");
  if (g.has("Dalit") && c.female) ids.push("dalit_female");
  if (g.has("Tharu")) ids.push("tharu");
  if (g.has("Muslim")) ids.push("muslim");
  if (g.has("Muslim") && c.female) ids.push("muslim_female");
  if (g.has("Khas Arya")) ids.push("khas_arya");
  if (g.has("Backward Area")) ids.push("backward_area");
  if (g.has("Disability")) ids.push("disability");
  if (g.has("Martyr Family")) ids.push("martyr");
  return ids;
}

const WEIGHTS = [0.5, 0.3, 0.2] as const; // BS 2082, 2081, 2080 (most recent counts most)
const RANK_SHOULDER = 0.15; // within 15% beyond a closing rank = borderline, tapering to 0
const clampPct = (p: number) => Math.round(Math.min(0.97, Math.max(0.02, p)) * 100);
const chance = (rank: number, closing: number) => (rank <= closing ? 1 : Math.max(0, 1 - (rank - closing) / (RANK_SHOULDER * closing)));

/** Weighted chance across the years that have data (weights re-normalised when a year is missing). */
export function weightedChance(rank: number, closings: readonly (number | null)[]): number {
  let w = 0, sum = 0;
  closings.forEach((c, i) => { if (c != null) { w += WEIGHTS[i]; sum += WEIGHTS[i] * chance(rank, c); } });
  return w ? sum / w : 0;
}

export function toTier(pct: number): Tier {
  if (pct >= 75) return "high";
  if (pct >= 10) return "borderline";
  return "low";
}

// ---- Scholarship quotas (national, real last-admitted ranks) ---------------------------------------
export interface QuotaRow { id: string; name: string; seats: number; lowest: readonly [number | null, number | null, number | null] }
const QUOTA_NAMES: Record<string, string> = Object.fromEntries(MBBS_QUOTAS.map((q) => [q.id, q.name]));

export function quotaRows(program: Program): QuotaRow[] {
  if (program === "MBBS") return MBBS_QUOTAS.map((q) => ({ id: q.id, name: q.name, seats: q.seats2082, lowest: [q.y2082[1], q.y2081[1], q.y2080[1]] as const }));
  return (QUOTA_HISTORY[program] ?? []).map((q) => ({ id: q.id, name: QUOTA_NAMES[q.id] ?? q.id, seats: q.seats, lowest: q.lowest }));
}

export interface QuotaResult { id: string; name: string; seats: number; lowest: readonly [number | null, number | null, number | null]; probability: number; tier: Tier }

export function scholarshipQuotas(program: Program, rank: number, category: Category): QuotaResult[] {
  const ids = new Set(quotaIds(category));
  return quotaRows(program).filter((q) => ids.has(q.id)).map((q) => {
    const probability = clampPct(weightedChance(rank, q.lowest));
    return { ...q, probability, tier: toTier(probability) };
  }).sort((a, b) => b.probability - a.probability);
}

// ---- Colleges -------------------------------------------------------------------------------------
export interface CollegeResult {
  college: NepalCollege;
  seats: number;
  probability: number; // 0-100
  tier: Tier;
  /** Last rank admitted in BS 2082 / 2081 / 2080 (null = no data that year). */
  closing: readonly [number | null, number | null, number | null];
  feeText?: string;
  withinBudget?: boolean;
  note?: string;
}

const collegeById = (id: string): NepalCollege =>
  NEPAL_COLLEGES.find((c) => c.id === id) ?? { id, name: id, type: "private", seats: { MBBS: 0, BDS: 0, "BSc Nursing": 0 }, valley: false };

const lakh = (n: number) => (n / 100000).toFixed(2).replace(/\.00$/, "");

export function feeFor(program: Program, c: NepalCollege): { text: string; max: number } {
  if (program === "MBBS") {
    if (c.valley) return { text: `≈ NPR ${lakh(FEE_CEILING_NPR.MBBS_INSIDE_VALLEY[0])}–${lakh(FEE_CEILING_NPR.MBBS_INSIDE_VALLEY[1])} lakh (MEC ceiling)`, max: FEE_CEILING_NPR.MBBS_INSIDE_VALLEY[1] };
    return { text: `≈ NPR ${lakh(FEE_CEILING_NPR.MBBS_OUTSIDE_VALLEY)} lakh (MEC ceiling)`, max: FEE_CEILING_NPR.MBBS_OUTSIDE_VALLEY };
  }
  const v = FEE_CEILING_NPR[program];
  return { text: `≈ NPR ${lakh(v)} lakh (MEC ceiling)`, max: v };
}

export const budgetCap = (budget: string): number =>
  budget.startsWith("Up to 45") ? 4500000 : budget.startsWith("45") ? 6000000 : Infinity;

/** BSc Nursing only: the last open-merit scholarship rank allotted at each college in BS 2082 (the only year published per college). */
export function openScholarshipColleges(program: Program, rank: number, qualified: boolean): CollegeResult[] {
  if (program !== "BSc Nursing") return [];
  return NURSING_OPEN_BY_COLLEGE.map((o) => {
    const p = qualified ? clampPct(chance(rank, o.rank)) : 2;
    return {
      college: collegeById(o.id), seats: o.seats, probability: p, tier: toTier(p), closing: [o.rank, null, null] as const,
      note: o.last ? "No open seat went here in later rounds; rank shown is from the last round that did." : undefined,
    };
  }).sort((a, b) => b.probability - a.probability || (b.closing[0] ?? 0) - (a.closing[0] ?? 0));
}

/** Paying seats: chance from the last rank each college actually admitted in 2082 / 2081 / 2080. */
export function payingColleges(program: Program, rank: number, qualified: boolean, budget: string): CollegeResult[] {
  const cap = budgetCap(budget);
  return PAYING_HISTORY[program].map((h) => {
    const college = collegeById(h.id);
    const closing = [h.y[0]?.[1] ?? null, h.y[1]?.[1] ?? null, h.y[2]?.[1] ?? null] as const;
    const pct = qualified ? clampPct(weightedChance(rank, closing)) : 2;
    const fee = feeFor(program, college);
    return { college, seats: h.seats, probability: pct, tier: toTier(pct), closing, feeText: fee.text, withinBudget: fee.max <= cap };
  }).sort((a, b) => b.probability - a.probability || (b.closing[0] ?? 0) - (a.closing[0] ?? 0));
}

export interface Prediction {
  program: Program;
  rank: number;
  quotas: QuotaResult[];
  /** BSc Nursing only: open-merit scholarship reach per college (2082). */
  scholarship: CollegeResult[];
  paying: CollegeResult[];
  overall: Tier;
}

const ORDER: Tier[] = ["low", "borderline", "high"];
const bestTier = (tiers: Tier[]): Tier => tiers.reduce<Tier>((a, t) => (ORDER.indexOf(t) > ORDER.indexOf(a) ? t : a), "low");

export function predict(program: Program, rank: number, qualified: boolean, category: Category, budget: string): Prediction {
  const r = qualified ? rank : 1e9;
  const quotas = scholarshipQuotas(program, r, category);
  const scholarship = openScholarshipColleges(program, r, qualified);
  const paying = payingColleges(program, r, qualified, budget);
  const payingOk = paying.filter((p) => p.withinBudget);
  const overall = budget === "Scholarship Only" ? bestTier(quotas.map((q) => q.tier)) : bestTier([...quotas.map((q) => q.tier), ...payingOk.map((p) => p.tier)]);
  return { program, rank, quotas, scholarship, paying, overall };
}

/** How much bigger this year's qualifying pool is than last year's, e.g. 0.43 = +43%. Closing ranks may move accordingly. */
export const poolGrowth = (program: Program) => QUALIFIED_BY_YEAR[program].y2083 / QUALIFIED_BY_YEAR[program].y2082 - 1;

export const ASSUMPTIONS = [
  "Your rank, score and percentile come straight from the complete MEC MECEE-BL 2027 (BS 2083) result lists (MBBS 10,321 · BDS 6,256 · BSc Nursing 10,805 qualified candidates).",
  "Chances compare your 2083 rank with the REAL last-admitted rank of earlier cycles (BS 2082, 2081, 2080) taken from MEC matching lists: per scholarship quota and, for paying seats, per college. Nothing is estimated from seat counts. Weights are 50% / 30% / 20% for 2082 / 2081 / 2080; a rank up to 15% beyond a cut-off tapers from borderline to unlikely.",
  "You can tick every reservation group you hold. We take the most favourable quota you are eligible for, as MEC does when it allots seats (a candidate competes in Open merit and in each quota they belong to). Combined quotas apply only when both conditions are true: Dalit female needs Dalit and female, Madhesi Dalit needs Madhesi and Dalit, Muslim female needs Muslim and female. Tick a group only if you hold the certificate MEC asks for.",
  "The 2083 matching lists are not out yet. More candidates qualified this year than last year, so cut-off ranks can move; chances are guidance based on history, not a guarantee. Quotas with one or two seats (for example Muslim, Martyr, Madhesi Dalit in BDS) swing a lot from year to year.",
  "Paying-seat cut-offs are the last rank allotted on that college's paying seats after all matching and re-matching rounds. Which government college a scholarship seat lands in depends on your preference list; MEC publishes college-wise scholarship ranks only per round, so we show them for BSc Nursing open merit (2082).",
  "Fees shown are MEC ceilings for Nepali paying seats; an individual college's instalment plan and extra charges may differ.",
];

export { HISTORY_YEARS };
