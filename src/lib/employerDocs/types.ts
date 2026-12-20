// Slovenia employer documents: shared types. Everything here runs in the browser; nothing is uploaded or stored.
export interface Party { name: string; address: string; registration?: string; representative?: string; representativeRole?: string }
export interface Worker { fullName: string; birthDate: string; address: string; citizenship: string; passportNo?: string }

export interface ContractInput {
  employer: Party;
  worker: Worker;
  /** Job title in Slovenian and English, as it will appear on the permit application. */
  jobTitleSl: string; jobTitleEn: string;
  /** Pay grade or tariff class text, optional (e.g. "IV. tarifni razred"). */
  payGrade?: string;
  duties: string[];
  workplace: string;
  startDate: string; endDate: string;
  probationMonths: number;
  grossMonthlyEUR: number;
  payDay: number;
  weeklyHours: number;
  collectiveAgreement: string;
  includePermitClause: boolean;
  signingPlace: string; signingDate: string;
  draftDeliveredDate: string;
  extraClausesSl?: string; extraClausesEn?: string;
}

export interface Representative { name: string; organisation: string; position: string; phone: string; email: string }
export interface AuthorisationInput {
  workerName: string; workerBirthDate: string;
  representatives: Representative[];
  includeTaxNumber: boolean;
  place: string; date: string;
}
export interface CardSignatureInput { surnameName: string; birthDate: string; citizenshipSl: string }

export type IssueLevel = "error" | "warning";
export interface Issue { level: IssueLevel; code: string; messageEn: string }
export interface FontBytes { latin: Uint8Array; latinBold: Uint8Array; ext: Uint8Array; extBold: Uint8Array }
