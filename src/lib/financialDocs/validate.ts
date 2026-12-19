// Executable checks for a country JSON file. The JSON Schema (countries/country.schema.json) documents the shape;
// this validator also enforces the rules a schema cannot: consistency between fields. Used by the unit tests and by the registry in dev.
import type { CountryConfig } from "./types";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const REL_KEYS = ["father", "mother", "legal_guardian", "brother", "sister", "grandfather", "grandmother", "uncle", "aunt", "self", "other"];

const isL = (v: unknown): boolean => !!v && typeof v === "object" && typeof (v as { en?: unknown }).en === "string" && (v as { en: string }).en.length > 0;

export function validateCountryConfig(input: unknown, knownTemplateIds: string[]): string[] {
  const e: string[] = [];
  const c = input as CountryConfig;
  if (!c || typeof c !== "object") return ["config is not an object"];
  const need = (cond: boolean, msg: string) => { if (!cond) e.push(msg); };

  need(c.schemaVersion === 1, "schemaVersion must be 1");
  need(/^[A-Z]{2}$/.test(c.code ?? ""), "code must be two capital letters");
  need(/^[a-z-]+$/.test(c.slug ?? ""), "slug must be lower-case letters and hyphens");
  need(isL(c.name), "name needs an English text");
  need(isL(c.permit), "permit needs an English text");
  need(typeof c.verified === "boolean", "verified must be true or false");
  need(c.lastVerified === null || ISO.test(String(c.lastVerified)), "lastVerified must be YYYY-MM-DD or null");
  if (c.verified) need(typeof c.lastVerified === "string", "verified=true needs a lastVerified date");
  need(Array.isArray(c.officialSources) && c.officialSources.length > 0, "officialSources needs at least one source");
  (c.officialSources ?? []).forEach((s, i) => { need(!!s.title, `officialSources[${i}].title missing`); need(/^https:\/\//.test(s.url ?? ""), `officialSources[${i}].url must start with https://`); });
  need(isL(c.addressee), "addressee needs an English text");

  const m = c.monthlyAmountRules;
  need(!!m && Array.isArray(m.bands), "monthlyAmountRules.bands must be an array");
  if (m && Array.isArray(m.bands)) {
    m.bands.forEach((b, i) => {
      need(b.monthlyAmount > 0, `band ${b.id}: monthlyAmount must be positive`);
      need(isL(b.label), `band[${i}] needs a label`);
      const lo = b.minAge ?? 0; const hi = b.maxAgeExclusive ?? Infinity;
      need(lo < hi, `band ${b.id}: minAge must be below maxAgeExclusive`);
    });
    // Bands must cover every age from 0 upwards without gaps or overlaps.
    if (m.bands.length > 0) {
      const sorted = [...m.bands].sort((a, b) => (a.minAge ?? 0) - (b.minAge ?? 0));
      need((sorted[0].minAge ?? 0) === 0, "the first age band must start at age 0");
      for (let i = 1; i < sorted.length; i++) need((sorted[i - 1].maxAgeExclusive ?? Infinity) === (sorted[i].minAge ?? 0), `age bands ${sorted[i - 1].id} and ${sorted[i].id} leave a gap or overlap`);
      need(sorted[sorted.length - 1].maxAgeExclusive === undefined, "the last age band must have no upper limit");
      need(typeof m.amountsYear === "number", "monthlyAmountRules.amountsYear is required when bands are set");
    }
    if (m.verified) need(m.bands.length > 0, "monthlyAmountRules.verified=true needs bands");
  }
  need(!!c.monthsRequired && c.monthsRequired.default >= 1, "monthsRequired.default must be at least 1");
  if (c.monthsRequired?.max != null) need(c.monthsRequired.default <= c.monthsRequired.max, "monthsRequired.default must not exceed max");
  (c.extraCosts ?? []).forEach((x) => need(isL(x.label), `extraCost ${x.id}: label missing`));
  (c.acceptedFundSources ?? []).forEach((s) => { need(isL(s.label), `fund source ${s.id}: label missing`); need(Array.isArray(s.attach) && s.attach.length > 0, `fund source ${s.id}: needs at least one attachment`); });
  need(!!c.bankStatementMonths, "bankStatementMonths missing");
  need(!!c.applicationLocation && typeof c.applicationLocation.verified === "boolean", "applicationLocation.verified missing");

  (c.wardDocuments ?? []).forEach((w) => need(knownTemplateIds.includes(w.template), `wardDocuments: unknown template "${w.template}"`));
  need(c.wordTemplateSet === null || c.wordTemplateSet === "italy-income-v1", "wordTemplateSet must be null or a known set");
  const rel = c.sponsorRelationships ?? {};
  REL_KEYS.forEach((k) => need(k in rel, `sponsorRelationships.${k} missing`));
  const w = c.scoringWeights;
  need(!!w && w.incomeSufficiency + w.sponsorEligibility + w.documentCompleteness + w.consistency === 100, "scoringWeights must sum to 100");
  return e;
}
