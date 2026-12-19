// Adapter: turns a country JSON file into the RuleSet the income calculator and the readiness score already use.
import type { RuleSet, Relationship, IncomeType, Verification as V } from "../italyFinance/types";
import type { CountryConfig, SharedConfig } from "./types";

export function toRuleSet(c: CountryConfig, shared: SharedConfig): RuleSet {
  const verification: V = c.verified ? "verified" : "pending_verification";
  return {
    id: `${c.code}-NP-${c.academicYear}`,
    version: `${c.code}-${c.academicYear}${c.verified ? "" : "-unverified"}`,
    country: c.name.en,
    applicantNationality: "Nepal",
    jurisdiction: c.applicationLocation.value ?? "Not verified",
    academicYear: c.academicYear,
    effectiveFrom: null,
    verification,
    sources: c.officialSources.map((s) => ({ label: s.title, url: s.url })),
    minAnnualIncomeEUR: {
      value: c.annualIncomeRule.valueEUR,
      verification: c.annualIncomeRule.verified ? "verified" : "pending_verification",
      note: c.annualIncomeRule.note?.en ?? "Not configured.",
    },
    sponsorRelationships: c.sponsorRelationships as RuleSet["sponsorRelationships"],
    incomeCategories: shared.incomeCategories as RuleSet["incomeCategories"],
    evidenceByType: shared.evidenceByType as RuleSet["evidenceByType"],
    scoringWeights: c.scoringWeights,
    changeLog: c.changeLog,
  };
}
export type { Relationship, IncomeType };
