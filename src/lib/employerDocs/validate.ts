import type { ContractInput, Issue, AuthorisationInput, CardSignatureInput } from "./types";
import { RULES } from "./rules";

const d = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + "T00:00:00Z") : null);
/** Whole months from the start date to the end date, counting the end date as the last day of work (so 1 Nov to 31 Oct is 12 months). */
export function monthsBetween(a: Date, b: Date): number {
  const e = new Date(b.getTime() + 86400000);
  let m = (e.getUTCFullYear() - a.getUTCFullYear()) * 12 + (e.getUTCMonth() - a.getUTCMonth());
  if (e.getUTCDate() < a.getUTCDate()) m -= 1;
  return m;
}
const age = (birth: Date, on: Date) => { let a = on.getUTCFullYear() - birth.getUTCFullYear(); if (on.getUTCMonth() < birth.getUTCMonth() || (on.getUTCMonth() === birth.getUTCMonth() && on.getUTCDate() < birth.getUTCDate())) a--; return a; };

export function validateContract(c: ContractInput): Issue[] {
  const out: Issue[] = []; const e = (code: string, messageEn: string) => out.push({ level: "error", code, messageEn }); const w = (code: string, messageEn: string) => out.push({ level: "warning", code, messageEn });
  const req: [string, string][] = [[c.employer.name, "Employer name"], [c.employer.address, "Employer address"], [c.worker.fullName, "Worker name"], [c.worker.address, "Worker address"], [c.worker.citizenship, "Worker citizenship"], [c.jobTitleSl, "Job title in Slovenian"], [c.jobTitleEn, "Job title in English"], [c.workplace, "Place of work"], [c.signingPlace, "Place of signing"]];
  for (const [v, label] of req) if (!v.trim()) e("missing", `${label} is required.`);
  const start = d(c.startDate), end = d(c.endDate), birth = d(c.worker.birthDate), sign = d(c.signingDate), draft = d(c.draftDeliveredDate);
  if (!start) e("start", "Enter the start date."); if (!end) e("end", "Enter the end date of the fixed term.");
  if (!birth) e("birth", "Enter the worker's date of birth."); else if (start && age(birth, start) < 18) e("age", "The worker must be at least 18 on the start date.");
  if (start && end) {
    if (end.getTime() <= start.getTime()) e("end-before-start", "The end date is not after the start date. A fixed-term contract must end after it begins.");
    else {
      const m = monthsBetween(start, end);
      if (m > RULES.firstPermitMaxMonths) w("permit-max", `A first single permit is issued for the length of the contract but never for more than 2 years. This term is about ${m} months, so plan to file an extension, or shorten the contract.`);
      if (m > RULES.fixedTermSameJobMaxMonths) w("fixed-term", "Fixed-term contracts for the same job are limited to two years unless the law gives an exception. Check the legal basis with your adviser.");
    }
  }
  if (!(c.grossMonthlyEUR > 0)) e("pay", "Enter the gross monthly pay."); else if (start && start.getUTCFullYear() === RULES.minimumWageEUR.year && c.grossMonthlyEUR < RULES.minimumWageEUR.amount) e("min-wage", `Pay is below the ${RULES.minimumWageEUR.year} statutory minimum wage of EUR ${RULES.minimumWageEUR.amount.toFixed(2)} gross per month.`);
  else if (start && start.getUTCFullYear() !== RULES.minimumWageEUR.year) w("min-wage-year", `The tool only knows the ${RULES.minimumWageEUR.year} minimum wage (EUR ${RULES.minimumWageEUR.amount.toFixed(2)} gross). The start date is in another year, so check the minimum wage and any sector minimum yourself.`);
  if (c.probationMonths < 0) e("probation", "Probation cannot be negative."); else if (c.probationMonths > RULES.probationMaxMonths) w("probation-max", "The law allows at most six months of probation, with exceptions set by law. Check before using a longer period.");
  if (!(c.weeklyHours > 0) || c.weeklyHours > 40) w("hours", "Full-time work is normally 40 hours per week. Check the figure you entered.");
  if (c.payDay < 1 || c.payDay > 31) e("payday", "Pay day must be between 1 and 31.");
  if (c.duties.filter((x) => x.trim()).length === 0) w("duties", "List at least a few duties so the job description is clear on the permit application.");
  if (sign && start && sign.getTime() > start.getTime()) w("sign-after-start", "The signing date is after the start date.");
  if (sign && draft) { const days = Math.round((sign.getTime() - draft.getTime()) / 86400000); if (days < 3) w("draft-3-days", "Give the worker the written draft at least 3 days before signing (the sample contract we reviewed states this). The dates entered leave fewer days."); }
  if (!draft) w("draft-date", "Enter the date the written draft is handed to the worker.");
  if (!c.collectiveAgreement.trim()) w("collective", "Name the collective agreement that applies to your company, or write that none applies.");
  return out;
}

export function validateAuthorisation(a: AuthorisationInput): Issue[] {
  const out: Issue[] = []; const e = (code: string, messageEn: string) => out.push({ level: "error", code, messageEn });
  if (!a.workerName.trim()) e("worker", "Worker name is required."); if (!d(a.workerBirthDate)) e("birth", "Enter the worker's date of birth.");
  const reps = a.representatives.filter((r) => r.name.trim());
  if (!reps.length) e("rep", "Add at least one authorised person.");
  for (const r of reps) { if (!r.organisation.trim()) e("rep-org", `Add the organisation of ${r.name}.`); if (r.email && !/^\S+@\S+\.\S+$/.test(r.email)) e("rep-email", `The email of ${r.name} does not look right.`); }
  return out;
}
export function validateCardSignature(c: CardSignatureInput): Issue[] {
  const out: Issue[] = []; if (!c.surnameName.trim()) out.push({ level: "error", code: "name", messageEn: "Enter the surname and name exactly as in the passport." }); if (!d(c.birthDate)) out.push({ level: "error", code: "birth", messageEn: "Enter the date of birth." }); return out;
}
export const hasErrors = (i: Issue[]) => i.some((x) => x.level === "error");
