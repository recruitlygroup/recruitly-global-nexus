// Types for the multi-country financial-documents tool. Pure data, no React, no network.
// The JSON files in ./countries are the single source of country rules; see README.md.

/** Text in English, with an optional Nepali version. A missing "ne" falls back to English. */
export interface L { en: string; ne?: string }
export type Lang = "en" | "ne";

export interface AmountBand {
  id: string;
  label: L;
  /** Inclusive lower age bound in whole years (default 0). */
  minAge?: number;
  /** Exclusive upper age bound ("under 24" = 24). Omit for no upper bound. */
  maxAgeExclusive?: number;
  monthlyAmount: number;
}

export interface MonthlyAmountRules {
  amountsYear: number | null;
  currency: "EUR";
  /** Which date the age is measured on. Only "intake_start" is implemented. */
  ageReference: "intake_start";
  ageReferenceVerified: boolean;
  ageNote?: L;
  bands: AmountBand[];
  verified: boolean;
  source?: string;
}

export type ExtraCost =
  | { id: string; kind: "excess_over_threshold"; label: L; threshold: number; note?: L; interpretationVerified: boolean; verified: boolean }
  | { id: string; kind: "monthly_fixed"; label: L; amount: number; overridable: boolean; note?: L; verified: boolean };

export interface FundSource {
  id: string;
  label: L;
  /** What the student must attach if this source is used. */
  attach: L[];
  note?: L;
}

export interface UnverifiedItem { id: string; text: L }
export interface OfficialSource { title: string; url: string }

export type WardAudience = "each_parent" | "each_sponsor" | "student";
export interface WardDocumentRef {
  /** Template id: templates/<id>.json */
  template: string;
  audience: WardAudience;
  optional?: boolean;
}

export type SponsorStatus = "eligible" | "not_eligible" | "unverified";
export type Verification = "verified" | "provisional" | "pending_verification";

export interface CountryConfig {
  schemaVersion: 1;
  code: string;
  slug: string;
  name: L;
  /** Permit or visa this configuration is about. */
  permit: L;
  verified: boolean;
  /** ISO date (YYYY-MM-DD) when the rules were last checked against the official source, or null if never. */
  lastVerified: string | null;
  unverifiedItems: UnverifiedItem[];
  applicationLocation: { value: string | null; verified: boolean; note?: L };
  /** Monthly proof-of-funds rule (e.g. Austria). Bands empty = not configured. */
  monthlyAmountRules: MonthlyAmountRules;
  /** Annual family-income rule (e.g. Italy). valueEUR null = not configured. */
  annualIncomeRule: { valueEUR: number | null; verified: boolean; note?: L };
  monthsRequired: { default: number; max: number | null; basis?: L };
  extraCosts: ExtraCost[];
  acceptedFundSources: FundSource[];
  mixedSourcesAllowed: boolean | null;
  bankStatementMonths: { months: number | null; allTransactions: boolean; originOfFundsRequired: boolean };
  extraDocuments: { id: string; label: L; note?: L }[];
  fees: { id: string; label: L; amount: number; currency: "EUR" }[];
  applyTiming: { minMonthsBefore: number | null; recommendedMonthsBefore: number | null; note?: L };
  legalisationNotes: L[];
  officialSources: OfficialSource[];
  /** Who ward-office letters are addressed to. */
  addressee: L;
  wardDocuments: WardDocumentRef[];
  /** Legacy Word template set to offer next to the PDFs. null = none. */
  wordTemplateSet: "italy-income-v1" | null;
  sponsorRelationships: Record<string, { status: SponsorStatus; verification: Verification; note?: string }>;
  scoringWeights: { incomeSufficiency: number; sponsorEligibility: number; documentCompleteness: number; consistency: number };
  academicYear: string;
  changeLog: { date: string; by: string; change: string }[];
}

/** Shared (not country-specific) income categories and evidence lists. */
export interface SharedConfig {
  incomeCategories: Record<string, { label: string; countsTowardsAssessment: boolean; foreignEvidenceNeeded?: boolean; note?: string }>;
  evidenceByType: Record<string, { key: string; label: string; required: boolean }[]>;
}

// ── Calculator ───────────────────────────────────────────────────────────────
export interface FundsInput {
  /** ISO date YYYY-MM-DD */
  birthDate: string;
  /** ISO date YYYY-MM-DD: first day of the intake / planned entry. */
  intakeDate: string;
  /** Monthly rent in EUR; null/undefined = not entered. */
  monthlyRentEUR?: number | null;
  /** Months the first permit will run; defaults to config.monthsRequired.default. */
  permitMonths?: number | null;
  /** Monthly health insurance override in EUR; null = use the config default. */
  insuranceMonthlyEUR?: number | null;
  /** Today's date for the "age band changes before intake" check (default: new Date()). */
  today?: string;
}

export interface FundsLine { id: string; label: L; monthly: number; formula: string }
export type FundsStatus = "ok" | "not_configured" | "invalid_input";
export interface FundsResult {
  status: FundsStatus;
  reason?: string;
  ageAtIntake?: number;
  bandId?: string;
  bandLabel?: L;
  /** Set when the age band at today's date differs from the band at intake. */
  bandChangesBeforeIntake?: boolean;
  bandIfAgeTodayId?: string;
  baseMonthly?: number;
  lines: FundsLine[];
  monthlyTotal?: number;
  months?: number;
  monthsCapped?: boolean;
  total?: number;
  /** Total if the authority counts the whole rent instead of the part above the threshold. Only set when rent is above the threshold. */
  totalIfWholeRent?: number;
  /** Plain-text formula for display and PDF. */
  formula?: string;
  amountsYear: number | null;
  /** Intake year differs from the year the amounts apply to. */
  amountsYearMismatch: boolean;
  applyBy?: string;
  applyRecommendedBy?: string;
  notes: L[];
}
