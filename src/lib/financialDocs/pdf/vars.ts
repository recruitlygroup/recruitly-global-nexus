// Builds the placeholder values for one ward document, in one language.
import type { CountryConfig, FundsResult, Lang } from "../types";
import type { FamilyMember, FinancialApplication, FinancialCalculation, RuleSet } from "../../italyFinance/types";
import type { TemplateVars } from "./types";
import { money } from "../calc";

const REL: Record<string, { en: string; ne: string; honorific: string }> = {
  father: { en: "father", ne: "बुबा", honorific: "श्री" },
  mother: { en: "mother", ne: "आमा", honorific: "श्रीमती" },
  legal_guardian: { en: "legal guardian", ne: "कानूनी संरक्षक", honorific: "श्री/सुश्री" },
  brother: { en: "brother", ne: "दाजु/भाइ", honorific: "श्री" },
  sister: { en: "sister", ne: "दिदी/बहिनी", honorific: "सुश्री" },
  grandfather: { en: "grandfather", ne: "हजुरबुबा", honorific: "श्री" },
  grandmother: { en: "grandmother", ne: "हजुरआमा", honorific: "श्रीमती" },
  uncle: { en: "uncle", ne: "काका/मामा", honorific: "श्री" },
  aunt: { en: "aunt", ne: "काकी/माइजू", honorific: "श्रीमती" },
  self: { en: "self", ne: "आफू", honorific: "श्री/सुश्री" },
  other: { en: "relative", ne: "नातेदार", honorific: "श्री/सुश्री" },
};
const INCOME_NE: Record<string, string> = {
  government_job: "सरकारी जागिर", private_job: "निजी जागिर", business: "व्यवसाय", agriculture: "कृषि (बाली)", dairy_livestock: "दुग्ध / पशुपालन",
  rental: "घर/जग्गा भाडा", foreign_employment: "वैदेशिक रोजगारी", pension: "पेन्सन", other: "अन्य आम्दानी",
};
const WARD_TYPE: Record<string, { en: string; ne: string }> = {
  Municipality: { en: "Municipality", ne: "नगरपालिका" },
  "Rural Municipality": { en: "Rural Municipality", ne: "गाउँपालिका" },
  "Sub-Metropolitan City": { en: "Sub-Metropolitan City", ne: "उपमहानगरपालिका" },
  "Metropolitan City": { en: "Metropolitan City", ne: "महानगरपालिका" },
};
const COMMA = (n: number) => n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function buildVars(opts: {
  lang: Lang; country: CountryConfig; app: FinancialApplication; calc: FinancialCalculation; rules: RuleSet;
  member?: FamilyMember | null; funds?: FundsResult | null;
}): TemplateVars {
  const { lang, country, app, calc, rules, member, funds } = opts;
  const s = app.student; const male = s.gender !== "female";
  const rel = (r: string) => (REL[r] ?? REL.other)[lang];
  const pick = (l?: { en: string; ne?: string }) => (l ? (lang === "ne" ? l.ne ?? l.en : l.en) : "");

  const scalars: Record<string, string> = {
    "student.name": s.fullName, "student.passport": s.passportNo, "student.citizenship": s.citizenshipNo ?? "",
    "student.university": s.university, "student.course": s.course, "student.intake": s.intake,
    "student.sonOrDaughter": lang === "ne" ? (male ? "छोरा" : "छोरी") : male ? "son" : "daughter",
    "student.honorific": lang === "ne" ? (male ? "श्री" : "सुश्री") : male ? "Mr." : "Ms.",
    "student.hisHer": lang === "ne" ? "उनको" : male ? "his" : "her",
    "ward.municipality": s.municipality, "ward.type": (WARD_TYPE[s.municipalityType] ?? WARD_TYPE.Municipality)[lang],
    "ward.no": s.wardNo, "ward.district": s.district, "ward.province": s.province, "ward.chairperson": s.wardChairperson,
    "country.name": pick(country.name), "addressee": pick(country.addressee),
    "funds.total": funds?.status === "ok" && funds.total != null ? money(funds.total) : "",
    "funds.months": funds?.status === "ok" && funds.months != null ? String(funds.months) : "",
  };
  const lists: Record<string, string[]> = {
    "family.lines": app.family.map((m) => `${m.fullName || "………………"} – ${rel(m.relationship)}${m.citizenshipNo ? `, ${lang === "ne" ? "नागरिकता नं." : "Citizenship No."} ${m.citizenshipNo}` : ""}`),
    "income.lines": [],
  };
  if (member) {
    scalars["member.name"] = member.fullName; scalars["member.citizenship"] = member.citizenshipNo ?? "";
    scalars["member.relation"] = rel(member.relationship); scalars["member.occupation"] = member.occupation;
    scalars["member.honorific"] = (REL[member.relationship] ?? REL.other).honorific;
    const mine = calc.sources.filter((x) => x.memberId === member.id);
    lists["income.lines"] = mine.map((x) => {
      const label = lang === "ne" ? INCOME_NE[x.type] ?? x.type : rules.incomeCategories[x.type].label;
      return `${label}${x.description ? ` – ${x.description}` : ""}: ${lang === "ne" ? "रु." : "NPR"} ${COMMA(x.annualNPR)} ${lang === "ne" ? "प्रति वर्ष" : "per year"}`;
    });
    const total = mine.reduce((t, x) => t + x.annualNPR, 0);
    scalars["income.totalNPR"] = total > 0 ? COMMA(total) : "";
  }
  return { scalars, lists };
}
