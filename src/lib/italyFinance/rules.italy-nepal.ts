// ─────────────────────────────────────────────────────────────────────────────
// ITALY × NEPAL × KOLKATA jurisdiction — financial rules (versioned).
//
// HOW TO CHANGE A RULE (no admin panel by design):
//   1. Copy the object below to a new const (e.g. ITALY_NEPAL_2027_28), bump `id`/`version`,
//      set `effectiveFrom`, fill in `sources` with the official page you checked.
//   2. Add it to RULESETS at the bottom. The newest *effective* version is used automatically.
//   3. Add a line to `changeLog`. Old versions stay in this file, so old assessments can be
//      reproduced: every saved assessment stores the `version` it was calculated with.
//
// NOTHING BELOW IS PRESENTED AS AN OFFICIAL REQUIREMENT unless verification === "verified".
// The minimum income is deliberately null until you give us the official figure.
// ─────────────────────────────────────────────────────────────────────────────
import type { RuleSet } from "./types";

export const ITALY_NEPAL_2027_28_DRAFT: RuleSet = {
  id: "IT-NP-KOL-2027-28",
  version: "2027-28.0-draft",
  country: "Italy",
  applicantNationality: "Nepal",
  jurisdiction: "Italian Consulate General, Kolkata (applications lodged via VFS)",
  academicYear: "2027/28",
  effectiveFrom: null,
  verification: "pending_verification",
  sources: [
    { label: "Italian Ministry of Foreign Affairs visa portal (to be checked per intake)", url: "https://vistoperitalia.esteri.it" },
    { label: "Universitaly — student visa & pre-enrolment (to be checked per intake)", url: "https://www.universitaly.it" },
  ],

  minAnnualIncomeEUR: {
    value: null,
    verification: "pending_verification",
    note: "Official minimum annual family income for the 2027/28 intake has not been entered yet. The tool shows income, but cannot say whether it is enough.",
  },

  sponsorRelationships: {
    father:         { status: "eligible",   verification: "provisional", note: "Working assumption taken from files already prepared by Recruitly. Confirm for this intake." },
    mother:         { status: "eligible",   verification: "provisional", note: "Working assumption taken from files already prepared by Recruitly. Confirm for this intake." },
    legal_guardian: { status: "unverified", verification: "pending_verification" },
    brother:        { status: "unverified", verification: "pending_verification" },
    sister:         { status: "unverified", verification: "pending_verification" },
    grandfather:    { status: "unverified", verification: "pending_verification" },
    grandmother:    { status: "unverified", verification: "pending_verification" },
    uncle:          { status: "unverified", verification: "pending_verification" },
    aunt:           { status: "unverified", verification: "pending_verification" },
    self:           { status: "unverified", verification: "pending_verification", note: "Applicant's own income. Not treated as sponsor income until confirmed." },
    other:          { status: "unverified", verification: "pending_verification" },
  },

  incomeCategories: {
    government_job:     { label: "Government job",        countsTowardsAssessment: true },
    private_job:        { label: "Private job",           countsTowardsAssessment: true },
    business:           { label: "Business",              countsTowardsAssessment: true },
    agriculture:        { label: "Farming (crops)",       countsTowardsAssessment: true },
    dairy_livestock:    { label: "Dairy / livestock",     countsTowardsAssessment: true },
    rental:             { label: "Rental income",         countsTowardsAssessment: true },
    foreign_employment: { label: "Job abroad",            countsTowardsAssessment: true, foreignEvidenceNeeded: true,
                          note: "A Nepal ward office cannot verify foreign tax returns. Foreign evidence must come from the employer, tax office or bank." },
    pension:            { label: "Pension",               countsTowardsAssessment: true },
    other:              { label: "Other income",          countsTowardsAssessment: true },
  },

  // Plain-English evidence a student should hold. These are working lists — the dedicated
  // tax/evidence-mapping module (Part 2) will replace them with verified rules.
  evidenceByType: {
    government_job:     [{ key: "salary_cert", label: "Salary certificate from employer", required: true }, { key: "bank_stmt", label: "Bank statement (salary account)", required: true }],
    private_job:        [{ key: "salary_cert", label: "Salary certificate from employer", required: true }, { key: "bank_stmt", label: "Bank statement (salary account)", required: true }, { key: "tax_doc", label: "Tax payment proof", required: false }],
    business:           [{ key: "reg_cert", label: "Business registration certificate", required: true }, { key: "tax_doc", label: "Tax clearance / tax return", required: true }, { key: "bank_stmt", label: "Business bank statement", required: false }],
    agriculture:        [{ key: "land_record", label: "Land ownership record (Lalpurja)", required: true }, { key: "ward_letter", label: "Ward letter on farm income", required: true }],
    dairy_livestock:    [{ key: "coop_record", label: "Dairy cooperative / buyer record", required: true }, { key: "ward_letter", label: "Ward letter on income", required: true }],
    rental:             [{ key: "rent_agreement", label: "Rental agreement", required: true }, { key: "tax_doc", label: "Rental tax payment proof", required: true }, { key: "land_record", label: "Property ownership record", required: true }],
    foreign_employment: [{ key: "foreign_tax", label: "Foreign tax return / tax statement", required: true }, { key: "employer_letter", label: "Employer letter or pay slips", required: true }, { key: "bank_stmt", label: "Bank statements", required: true }],
    pension:            [{ key: "pension_cert", label: "Pension certificate", required: true }, { key: "bank_stmt", label: "Bank statement (pension account)", required: false }],
    other:              [{ key: "any_proof", label: "Any written proof of the income", required: true }],
  },

  // Recruitly's own transparent methodology — NOT an embassy rule. Weights must sum to 100.
  scoringWeights: { incomeSufficiency: 35, sponsorEligibility: 20, documentCompleteness: 25, consistency: 20 },

  changeLog: [{ date: "2026-12-02", by: "Recruitly (initial build)", change: "Created draft rule set. Minimum income and sponsor list pending official verification." }],
};

/** All known versions. Add new ones here; the newest one that is in effect on the given date wins. */
export const RULESETS: RuleSet[] = [ITALY_NEPAL_2027_28_DRAFT];

export function getActiveRuleSet(asOf: Date = new Date(), id?: string): RuleSet {
  if (id) { const exact = RULESETS.find((r) => r.version === id || r.id === id); if (exact) return exact; }
  const inEffect = RULESETS.filter((r) => r.effectiveFrom && new Date(r.effectiveFrom) <= asOf)
    .sort((a, b) => (a.effectiveFrom! < b.effectiveFrom! ? 1 : -1));
  return inEffect[0] ?? RULESETS[RULESETS.length - 1];
}
