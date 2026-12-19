// Types for the Italy financial-document system. Pure data, no React, no Supabase.

export type Currency = "NPR" | "USD" | "EUR" | "INR" | "AUD" | "GBP" | "QAR" | "AED" | "OTHER";

export type IncomeType =
  | "government_job" | "private_job" | "business" | "agriculture" | "dairy_livestock"
  | "rental" | "foreign_employment" | "pension" | "other";

export type Relationship =
  | "father" | "mother" | "brother" | "sister" | "grandfather" | "grandmother"
  | "uncle" | "aunt" | "legal_guardian" | "self" | "other";

export interface StudentInfo {
  fullName: string;
  passportNo: string;
  permanentAddress: string;
  currentAddress: string;
  university: string;
  intake: string;          // e.g. "September 2027"
  course: string;
  visaLocation: string;    // default "Italian Consulate, Kolkata (via VFS)"
  // Ward details used on the letterhead. All certificates come from the family's ward of permanent residence.
  municipality: string;    // e.g. "Sainamaina Municipality"
  municipalityType: "Municipality" | "Rural Municipality" | "Sub-Metropolitan City" | "Metropolitan City";
  wardNo: string;
  district: string;
  province: string;
  wardChairperson: string; // may be left empty; ward fills in
  citizenshipNo?: string;
  // Added for the multi-country tool (all optional so saved Italy backups still load).
  gender?: "male" | "female";
  birthDate?: string;       // ISO YYYY-MM-DD
  intakeDate?: string;      // ISO YYYY-MM-DD, first day of the intake
  monthlyRentEUR?: number;  // monthly rent at the destination, EUR
  permitMonths?: number;    // months the first permit will run
  insuranceMonthlyEUR?: number; // own health-insurance cost if different from the default
}

export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: Relationship;
  relationshipOther?: string;
  citizenshipNo?: string;
  occupation: string;
  isSponsor: boolean;
}

export interface CropItem { product: string; quantity: number; unit: string; ratePerUnit: number; }

export interface IncomeSource {
  id: string;
  memberId: string;
  type: IncomeType;
  description: string;           // employer / business / property / crop summary
  currency: Currency;            // currency the figures below are entered in
  // ONE amount mode per source: this is what prevents double counting monthly + annual.
  mode: "monthly" | "annual" | "items";
  amount: number;                // monthly or annual amount (ignored for mode "items")
  monthsPerYear: number;         // used for mode "monthly" (default 12)
  items?: CropItem[];            // used for mode "items" (agriculture, dairy, etc.)
  evidence: string[];            // keys of documents the student actually holds
}

export interface FxInfo {
  // Student must enter the rate and its source/date. We never hard-code exchange rates.
  rates: Partial<Record<Currency, number>>; // NPR per 1 unit of currency (NPR itself = 1)
  eurNpr: number;                           // NPR per 1 EUR
  rateDate: string;                         // ISO date
  rateSource: string;                       // e.g. "Nepal Rastra Bank, nrb.org.np/forex"
}

export interface FinancialApplication {
  student: StudentInfo;
  family: FamilyMember[];
  income: IncomeSource[];
  fx: FxInfo;
  /** Destination country code, e.g. "AT". */
  destination?: string;
  /** Ids of the fund sources the student plans to use (from the country JSON). */
  fundSources?: string[];
}

// ── Rules ────────────────────────────────────────────────────────────────────
export type Verification = "verified" | "provisional" | "pending_verification";
export type SponsorStatus = "eligible" | "not_eligible" | "unverified";

export interface RuleSource { label: string; url?: string; verifiedOn?: string; verifiedBy?: string; }

export interface RuleSet {
  id: string;
  version: string;
  country: string;
  applicantNationality: string;
  jurisdiction: string;
  academicYear: string;
  effectiveFrom: string | null;
  verification: Verification;
  sources: RuleSource[];
  /** Minimum annual family income in EUR. null = not configured / not verified. NEVER guess. */
  minAnnualIncomeEUR: { value: number | null; verification: Verification; note: string };
  sponsorRelationships: Record<Relationship, { status: SponsorStatus; verification: Verification; note?: string }>;
  incomeCategories: Record<IncomeType, { label: string; countsTowardsAssessment: boolean; foreignEvidenceNeeded?: boolean; note?: string }>;
  /** Documents a student should hold for each income type. Labels are plain English. */
  evidenceByType: Record<IncomeType, { key: string; label: string; required: boolean }[]>;
  scoringWeights: { incomeSufficiency: number; sponsorEligibility: number; documentCompleteness: number; consistency: number };
  changeLog: { date: string; by: string; change: string }[];
}

// ── Results ──────────────────────────────────────────────────────────────────
export interface SourceCalc {
  sourceId: string; memberId: string; type: IncomeType; description: string;
  currency: Currency; annualOriginal: number; annualNPR: number; annualEUR: number;
  basis: string;               // plain-English "how we got this number"
  counted: boolean;            // counts towards eligible income?
  notCountedReason?: string;
}
export interface FinancialCalculation {
  sources: SourceCalc[];
  byMember: { memberId: string; name: string; declaredNPR: number; eligibleNPR: number }[];
  byCategory: { type: IncomeType; label: string; declaredNPR: number; eligibleNPR: number }[];
  declaredTotalNPR: number; declaredTotalEUR: number;
  eligibleTotalNPR: number; eligibleTotalEUR: number;
  excludedTotalNPR: number;
  requirementEUR: number | null; requirementNPR: number | null;
  requirementStatus: Verification;
  meetsRequirement: boolean | null;   // null = cannot be judged (requirement not configured)
  shortfallEUR: number | null;
  steps: string[];                    // transparent trace
}
export type Severity = "high" | "medium" | "low";
export interface Finding { severity: Severity; code: string; message: string; fix?: string; }
export interface Assessment {
  score: number;                      // 0-100
  scoreIsProvisional: boolean;
  factors: { key: string; label: string; weight: number; points: number; outOf: number; detail: string; scored: boolean }[];
  incomeSufficiency: string; sponsorEligibility: string; documentCompleteness: string;
  missingDocuments: { person: string; source: string; document: string }[];
  findings: Finding[];
  recommendations: string[];
  ruleVersion: string; ruleVerification: Verification; generatedAt: string;
  disclaimer: string;
}
