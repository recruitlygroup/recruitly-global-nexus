// Builds the "Proof of funds checklist" for the chosen country: what to attach, the required amount with its formula, and where to confirm it.
// Pure data in, plain strings out (one language), so the same result renders on screen and in the PDF.
import type { CountryConfig, FundsResult, Lang } from "./types";
import type { FamilyMember, FinancialApplication, FinancialCalculation, RuleSet } from "../italyFinance/types";
import { money } from "./calc";
import { M, pick } from "./messages";

export interface ChecklistItem { text: string; note?: string; done?: boolean }
export interface ChecklistSection { id: string; heading: string; intro?: string; items: ChecklistItem[]; warn?: boolean }
export interface Checklist {
  country: string;
  sections: ChecklistSection[];
  sources: { title: string; url: string }[];
  unverified: string[];
}

const T = (lang: Lang, en: string, ne: string) => (lang === "ne" ? ne : en);

export function buildChecklist(opts: { lang: Lang; country: CountryConfig; app: FinancialApplication; calc: FinancialCalculation; rules: RuleSet; funds: FundsResult | null }): Checklist {
  const { lang, country: c, app, calc, rules, funds } = opts;
  const sections: ChecklistSection[] = [];
  const P = (l: Parameters<typeof pick>[0]) => pick(l, lang);

  // 1. Required amount
  if (funds && funds.status === "ok") {
    const items: ChecklistItem[] = funds.lines.map((l) => ({ text: `${P(l.label)}: EUR ${money(l.monthly)} ${T(lang, "per month", "प्रति महिना")}`, note: l.formula }));
    items.push({ text: `${T(lang, "Formula", "सूत्र")}: ${funds.formula}` });
    items.push({ text: `${T(lang, "Required amount", "आवश्यक रकम")}: EUR ${money(funds.total!)}` });
    if (funds.totalIfWholeRent != null) items.push({ text: `${T(lang, "If the authority counts the whole rent instead", "निकायले पूरै भाडा गणना गरेमा")}: EUR ${money(funds.totalIfWholeRent)}`, note: T(lang, "Confirm which reading applies.", "कुन व्यवस्था लागू हुन्छ निश्चित गर्नुहोस्।") });
    funds.notes.forEach((n) => items.push({ text: P(n) }));
    if (funds.monthsCapped) items.push({ text: T(lang, `Funds are counted for a maximum of ${c.monthsRequired.max} months.`, `रकम बढीमा ${c.monthsRequired.max} महिनाका लागि गणना गरिन्छ।`) });
    if (funds.bandChangesBeforeIntake) items.push({ text: T(lang, "Your age band changes between today and the intake date. Confirm with the embassy which age counts.", "आज र भर्ना मितिबीच तपाईंको उमेर समूह बदलिन्छ। कुन उमेर गणना हुन्छ भनी दूतावाससँग निश्चित गर्नुहोस्।") });
    if (funds.amountsYearMismatch) items.push({ text: T(lang, `These amounts apply to ${funds.amountsYear}. The amounts for your intake year are not yet confirmed.`, `यी रकमहरू ${funds.amountsYear} का लागि हुन्। तपाईंको भर्ना वर्षका रकमहरू अझै पुष्टि भएका छैनन्।`) });
    sections.push({ id: "amount", heading: T(lang, "Required amount", "आवश्यक रकम"), items, warn: funds.amountsYearMismatch });
  } else {
    sections.push({ id: "amount", heading: T(lang, "Required amount", "आवश्यक रकम"), warn: true, items: [{ text: funds?.status === "invalid_input" ? T(lang, `Cannot calculate yet: ${funds.reason}`, "अहिले गणना गर्न सकिँदैन: आवश्यक विवरण पूरा गर्नुहोस्।") : T(lang, `The required amount for ${P(c.name)} is not verified, so the tool does not show one.`, `${P(c.name)} का लागि आवश्यक रकम प्रमाणित भएको छैन, त्यसैले टुलले रकम देखाउँदैन।`) }] });
  }

  // 2. Fund sources
  if (c.acceptedFundSources.length > 0) {
    const chosen = c.acceptedFundSources.filter((s) => (app.fundSources ?? []).includes(s.id));
    const items: ChecklistItem[] = [];
    if (chosen.length === 0) items.push({ text: T(lang, "Choose how you will show the funds (step 3), then this list fills in.", "रकम कसरी देखाउने भन्ने रोज्नुहोस् (चरण ३), त्यसपछि यो सूची भरिन्छ।") });
    for (const s of chosen) {
      items.push({ text: P(s.label) });
      s.attach.forEach((a) => items.push({ text: `${T(lang, "Attach", "संलग्न गर्नुहोस्")}: ${P(a)}`, note: undefined }));
      if (s.note) items.push({ text: P(s.note) });
    }
    if (chosen.length > 1 && c.mixedSourcesAllowed) items.push({ text: T(lang, "Mixed sources are allowed. Show how the sources add up to the required amount.", "मिश्रित स्रोत स्वीकार्य छ। स्रोतहरू जोडेर आवश्यक रकम पुग्छ भनी देखाउनुहोस्।") });
    sections.push({ id: "sources", heading: T(lang, "Where the money comes from", "रकम कहाँबाट आएको हो"), items });
  }

  // 3. Bank statements
  const b = c.bankStatementMonths;
  if (b.months != null) {
    const items: ChecklistItem[] = [{ text: T(lang, `Bank statements for the last ${b.months} months${b.allTransactions ? ", showing all transactions" : ""}.`, `पछिल्लो ${b.months} महिनाको${b.allTransactions ? " सबै कारोबार देखिने" : ""} बैंक स्टेटमेन्ट।`) }];
    if (b.originOfFundsRequired) items.push({ text: T(lang, "Proof of the origin of the funds (for example salary slips, tax or business documents).", "रकमको स्रोतको प्रमाण (जस्तै तलबपत्र, कर वा व्यवसायका कागजात)।") });
    sections.push({ id: "bank", heading: T(lang, "Bank statements", "बैंक स्टेटमेन्ट"), items });
  }

  // 4. Per-person income evidence (documents the family already holds for each income)
  const evidence: ChecklistItem[] = [];
  for (const m of app.family as FamilyMember[]) {
    for (const s of app.income.filter((x) => x.memberId === m.id)) {
      for (const d of rules.evidenceByType[s.type]) evidence.push({ text: `${m.fullName || m.relationship}: ${d.label}${d.required ? "" : " (optional)"}`, done: s.evidence.includes(d.key) });
    }
  }
  if (evidence.length > 0) sections.push({ id: "evidence", heading: T(lang, "Income documents for each person", "प्रत्येक व्यक्तिका आम्दानीका कागजात"), items: evidence });

  // 5. Other documents, fees, timing
  const other: ChecklistItem[] = c.extraDocuments.map((d) => ({ text: P(d.label), note: d.note ? P(d.note) : undefined }));
  c.fees.forEach((f) => other.push({ text: `${P(f.label)}: EUR ${money(f.amount)}` }));
  if (c.applyTiming.minMonthsBefore != null) other.push({ text: P(c.applyTiming.note) || T(lang, `Apply at least ${c.applyTiming.minMonthsBefore} months before travel.`, `यात्राभन्दा कम्तीमा ${c.applyTiming.minMonthsBefore} महिना अगाडि आवेदन दिनुहोस्।`) });
  if (funds?.status === "ok" && funds.applyBy) other.push({ text: T(lang, `Latest date to apply: ${funds.applyBy}${funds.applyRecommendedBy ? `. Recommended: ${funds.applyRecommendedBy}.` : "."}`, `आवेदन दिने अन्तिम मिति: ${funds.applyBy}${funds.applyRecommendedBy ? `। सिफारिस गरिएको: ${funds.applyRecommendedBy}।` : "।"}`) });
  c.legalisationNotes.forEach((n) => other.push({ text: P(n) }));
  if (other.length > 0) sections.push({ id: "other", heading: T(lang, "Other documents, fees and timing", "अन्य कागजात, शुल्क र समय"), items: other });

  // Notice: funds must be genuine
  sections.push({ id: "genuine", heading: T(lang, "Important", "महत्त्वपूर्ण"), warn: true, items: [{ text: P(M.genuineFunds) }] });

  return { country: P(c.name), sections, sources: c.officialSources, unverified: c.unverifiedItems.map((u) => P(u.text)) };
}
