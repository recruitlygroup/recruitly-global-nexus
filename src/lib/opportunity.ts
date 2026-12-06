// Shared helpers for structured job opportunities (job_listings + job_listing_internal).
import { SITE } from "@/config/site";

export interface LanguageReq { name: string; level: "required" | "preferred" }

export interface OpportunityFields {
  id: string;
  slug: string | null;
  job_title: string;
  country: string | null;
  category: string | null;
  opportunity_type: string | null;
  employer_name: string | null;
  employer_country: string | null;
  source_country: string | null;
  summary: string | null;
  description: string | null;
  responsibilities: string | null;
  min_experience_years: number | null;
  skills: string | null;
  languages: LanguageReq[] | null;
  contract_period: string | null;
  working_hours: string | null;
  accommodation: string | null;
  food: string | null;
  transport: string | null;
  start_date: string | null;
  deadline: string | null;
  vacancies: number | null;
  gender: string | null;
  nationality: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_display: string | null;
  publish_state: string | null;
  published_at: string | null;
  created_at: string | null;
}

export interface InternalFields {
  demand_letter_ref: string;
  compliance_confirmed: boolean;
  employer_contact: string;
  internal_notes: string;
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);

export const makeSlug = (title: string, country: string | null, id: string) =>
  `${slugify(`${title} ${country ?? ""}`)}-${id.slice(0, 6)}`;

export const lines = (s: string | null | undefined) =>
  (s ?? "").split(/\r?\n/).map((l) => l.replace(/^[-•*\s]+/, "").trim()).filter(Boolean);

export const hasSalary = (o: Pick<OpportunityFields, "salary_display" | "salary_min" | "salary_max">) =>
  !!(o.salary_display?.trim() || o.salary_min || o.salary_max);

export interface CheckItem { key: string; label: string; ok: boolean }

/** Everything that must be true before a listing can go public. */
export function publishChecklist(o: Partial<OpportunityFields>, internal: Partial<InternalFields>): CheckItem[] {
  const t = (v?: string | null) => !!v && v.trim().length > 0;
  return [
    { key: "title", label: "Job title, country and category are set", ok: t(o.job_title) && t(o.country) && t(o.category) },
    { key: "employer", label: "Employer name is set", ok: t(o.employer_name) },
    { key: "summary", label: "Short summary (one or two sentences)", ok: t(o.summary) },
    { key: "desc", label: "Role description (at least 40 characters)", ok: (o.description ?? "").trim().length >= 40 },
    { key: "resp", label: "At least 3 responsibilities", ok: lines(o.responsibilities).length >= 3 },
    { key: "salary", label: "Salary is stated", ok: hasSalary(o as OpportunityFields) },
    { key: "logistics", label: "Accommodation, food and transport are stated (write 'Not provided' if none)", ok: t(o.accommodation) && t(o.food) && t(o.transport) },
    { key: "openings", label: "Number of openings is set", ok: !!o.vacancies && o.vacancies > 0 },
    { key: "demand", label: "Demand letter / employer authorisation reference is recorded", ok: t(internal.demand_letter_ref) },
    { key: "signoff", label: "Compliance sign-off confirmed by staff", ok: !!internal.compliance_confirmed },
  ];
}

const ISO: Record<string, string> = {
  Albania: "AL", Belarus: "BY", Bulgaria: "BG", Croatia: "HR", Germany: "DE", Ireland: "IE", Latvia: "LV",
  Romania: "RO", Slovenia: "SI", Poland: "PL", Italy: "IT", "New Zealand": "NZ", Australia: "AU", Maldives: "MV", Mauritius: "MU",
};

/** Google for Jobs structured data. Returns null when the listing lacks what Google requires. */
export function jobPostingJsonLd(o: OpportunityFields) {
  if (!o.description || !o.country) return null;
  const posted = (o.published_at ?? o.created_at ?? "").slice(0, 10);
  if (!posted) return null;
  const body = [
    `<p>${o.description.trim().replace(/\n+/g, "</p><p>")}</p>`,
    lines(o.responsibilities).length ? `<ul>${lines(o.responsibilities).map((l) => `<li>${l}</li>`).join("")}</ul>` : "",
  ].join("");
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: o.job_title,
    description: body,
    datePosted: posted,
    employmentType: "FULL_TIME",
    directApply: false,
    hiringOrganization: { "@type": "Organization", name: o.employer_name || SITE.name, ...(o.employer_name ? {} : { sameAs: SITE.url }) },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: ISO[o.country] ?? o.country } },
    identifier: { "@type": "PropertyValue", name: SITE.name, value: o.id },
  };
  if (o.deadline) ld.validThrough = `${o.deadline}T23:59:59`;
  if (o.salary_min || o.salary_max) {
    ld.baseSalary = {
      "@type": "MonetaryAmount",
      currency: o.salary_currency || "EUR",
      value: { "@type": "QuantitativeValue", ...(o.salary_min ? { minValue: o.salary_min } : {}), ...(o.salary_max ? { maxValue: o.salary_max } : {}), unitText: "MONTH" },
    };
  }
  return ld;
}

export const isPublicState = (o: { publish_state?: string | null }) => (o.publish_state ?? "published") === "published";
