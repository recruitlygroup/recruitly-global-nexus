// Shared model for the employer / agency portal (employer_opportunities table).
import { lines, type LanguageReq } from "@/lib/opportunity";

export interface EmployerOpp {
  id: string; owner_id: string; status: OppStatus; review_note: string | null; submitted_at: string | null; reviewed_at: string | null; listing_id: string | null;
  job_title: string | null; country: string | null; country_code: string | null; category: string | null; opportunity_type: string | null;
  summary: string | null; description: string | null; responsibilities: string | null; min_experience_years: number | null; skills: string | null;
  languages: LanguageReq[] | null; contract_period: string | null; working_hours: string | null; accommodation: string | null; food: string | null; transport: string | null;
  start_date: string | null; deadline: string | null; vacancies: number | null; gender: string | null; nationality: string | null;
  salary_min: number | null; salary_max: number | null; salary_currency: string | null; salary_display: string | null;
  process_steps: string | null; message_to_staff: string | null; created_at: string; updated_at: string;
}
export type OppStatus = "draft" | "in_review" | "changes_requested" | "live" | "rejected" | "archived";
export interface EmployerAccount { user_id: string; company_name: string; account_type: "employer" | "agency"; country: string | null; contact_name: string | null; phone: string | null; website: string | null; status: "pending" | "approved" | "suspended"; created_at: string }

export const STATUS: Record<OppStatus, { label: string; cls: string }> = {
  draft:             { label: "Draft",             cls: "bg-slate-100 text-slate-700 border-slate-200" },
  in_review:         { label: "Under review",      cls: "bg-amber-100 text-amber-800 border-amber-200" },
  changes_requested: { label: "Changes requested", cls: "bg-orange-100 text-orange-800 border-orange-200" },
  live:              { label: "Live",              cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  rejected:          { label: "Rejected",          cls: "bg-red-100 text-red-800 border-red-200" },
  archived:          { label: "Archived",          cls: "bg-slate-100 text-slate-500 border-slate-200" },
};
export const FILTERS: { key: string; label: string; match: (s: OppStatus) => boolean }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "live", label: "Live", match: (s) => s === "live" },
  { key: "review", label: "Under review", match: (s) => s === "in_review" || s === "changes_requested" },
  { key: "draft", label: "Draft", match: (s) => s === "draft" },
  { key: "archived", label: "Archived", match: (s) => s === "archived" || s === "rejected" },
];
/** Employers can edit only while the opportunity is with them. */
export const editable = (s: OppStatus) => s === "draft" || s === "changes_requested";

export const DEST_COUNTRIES: { name: string; code: string }[] = [
  { name: "Albania", code: "AL" }, { name: "Australia", code: "AU" }, { name: "Belarus", code: "BY" }, { name: "Bulgaria", code: "BG" },
  { name: "Croatia", code: "HR" }, { name: "Germany", code: "DE" }, { name: "Ireland", code: "IE" }, { name: "Italy", code: "IT" },
  { name: "Latvia", code: "LV" }, { name: "Maldives", code: "MV" }, { name: "Mauritius", code: "MU" }, { name: "New Zealand", code: "NZ" },
  { name: "Poland", code: "PL" }, { name: "Romania", code: "RO" }, { name: "Slovenia", code: "SI" },
];
export const CATEGORIES = ["Construction", "Driver", "Engineering", "Entertainment", "Factory", "Health", "Hospitality", "Logistics", "Retail", "Technical", "Trade", "Transport", "Agriculture", "Other"];
export const codeFor = (country: string | null) => DEST_COUNTRIES.find((c) => c.name === country)?.code ?? null;

export interface Check { key: string; label: string; ok: boolean; required: boolean; section: SectionKey }
export type SectionKey = "basics" | "location" | "role" | "eligibility" | "pay" | "process";
export const SECTIONS: { key: SectionKey; title: string }[] = [
  { key: "basics", title: "Basic information" }, { key: "location", title: "Location" }, { key: "role", title: "Role" },
  { key: "eligibility", title: "Eligibility" }, { key: "pay", title: "Pay and logistics" }, { key: "process", title: "Process" },
];

const t = (v?: string | null) => !!v && v.trim().length > 0;
export function readiness(o: Partial<EmployerOpp>): Check[] {
  return [
    { key: "title", label: "Job title", ok: t(o.job_title), required: true, section: "basics" },
    { key: "category", label: "Category", ok: t(o.category), required: true, section: "basics" },
    { key: "summary", label: "One-line summary", ok: t(o.summary), required: true, section: "basics" },
    { key: "vac", label: "Number of openings", ok: !!o.vacancies && o.vacancies > 0, required: true, section: "basics" },
    { key: "country", label: "Country of work", ok: t(o.country), required: true, section: "location" },
    { key: "desc", label: "Role description (40+ characters)", ok: (o.description ?? "").trim().length >= 40, required: true, section: "role" },
    { key: "salary", label: "Salary", ok: t(o.salary_display) || !!o.salary_min || !!o.salary_max, required: true, section: "pay" },
    { key: "resp", label: "At least 3 responsibilities", ok: lines(o.responsibilities).length >= 3, required: false, section: "role" },
    { key: "hours", label: "Working hours", ok: t(o.working_hours), required: false, section: "role" },
    { key: "logi", label: "Accommodation, food and transport stated", ok: t(o.accommodation) && t(o.food) && t(o.transport), required: false, section: "pay" },
    { key: "dates", label: "Start date and application deadline", ok: !!o.start_date && !!o.deadline, required: false, section: "basics" },
    { key: "steps", label: "Selection steps", ok: lines(o.process_steps).length >= 2, required: false, section: "process" },
    { key: "lang", label: "Language requirements", ok: (o.languages ?? []).length > 0, required: false, section: "eligibility" },
  ];
}
export const canSubmit = (o: Partial<EmployerOpp>) => readiness(o).filter((c) => c.required).every((c) => c.ok);
