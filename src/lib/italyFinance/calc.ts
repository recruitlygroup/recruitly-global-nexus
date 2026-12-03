import type { Currency, FinancialApplication, FinancialCalculation, IncomeSource, RuleSet, SourceCalc } from "./types";
import { fmt, round2 } from "./money";

export function annualOriginal(s: IncomeSource): { value: number; basis: string } {
  if (s.mode === "items") {
    const items = s.items ?? [];
    const value = round2(items.reduce((t, i) => t + round2(i.quantity * i.ratePerUnit), 0));
    const basis = items.length
      ? items.map((i) => `${i.product}: ${fmt(i.quantity, 0)} ${i.unit} × ${fmt(i.ratePerUnit)} = ${fmt(round2(i.quantity * i.ratePerUnit))}`).join("; ")
      : "No items entered";
    return { value, basis };
  }
  if (s.mode === "monthly") {
    const m = Math.min(12, Math.max(0, s.monthsPerYear || 12));
    return { value: round2(s.amount * m), basis: `${fmt(s.amount)} per month × ${m} months` };
  }
  return { value: round2(s.amount), basis: `${fmt(s.amount)} per year (entered as yearly amount)` };
}

export function rateToNPR(c: Currency, app: FinancialApplication): number | null {
  if (c === "NPR") return 1;
  const r = app.fx.rates[c];
  return r && r > 0 ? r : null;
}

export function calculate(app: FinancialApplication, rules: RuleSet): FinancialCalculation {
  const steps: string[] = [];
  const eurNpr = app.fx.eurNpr > 0 ? app.fx.eurNpr : 0;
  const sources: SourceCalc[] = [];

  for (const s of app.income) {
    const m = app.family.find((f) => f.id === s.memberId);
    const { value, basis } = annualOriginal(s);
    const rate = rateToNPR(s.currency, app);
    const annualNPR = rate ? round2(value * rate) : 0;
    const annualEUR = eurNpr ? round2(annualNPR / eurNpr) : 0;
    const cat = rules.incomeCategories[s.type];
    const rel = m ? rules.sponsorRelationships[m.relationship] : undefined;

    let counted = true; let reason: string | undefined;
    if (!m) { counted = false; reason = "Person not found"; }
    else if (!m.isSponsor) { counted = false; reason = "This person is not marked as a sponsor"; }
    else if (!rel || rel.status === "not_eligible") { counted = false; reason = "Relationship is not an eligible sponsor under the current rules"; }
    else if (rel.status === "unverified") { counted = false; reason = "Sponsor eligibility of this relationship is not yet verified"; }
    else if (!cat.countsTowardsAssessment) { counted = false; reason = "Income type is not counted under the current rules"; }
    else if (!rate) { counted = false; reason = `No exchange rate entered for ${s.currency}`; }
    else if (!(annualNPR > 0)) { counted = false; reason = "Amount is zero"; }

    sources.push({
      sourceId: s.id, memberId: s.memberId, type: s.type, description: s.description, currency: s.currency,
      annualOriginal: value, annualNPR, annualEUR,
      basis: `${basis}${s.currency !== "NPR" && rate ? `; × ${fmt(rate)} NPR per ${s.currency} = NPR ${fmt(annualNPR)}` : ""}`,
      counted, notCountedReason: reason,
    });
  }

  const sum = (xs: number[]) => round2(xs.reduce((a, b) => a + b, 0));
  const declaredTotalNPR = sum(sources.map((x) => x.annualNPR));
  const eligibleTotalNPR = sum(sources.filter((x) => x.counted).map((x) => x.annualNPR));
  const eur = (n: number) => (eurNpr ? round2(n / eurNpr) : 0);

  const byMember = app.family.map((f) => ({
    memberId: f.id, name: f.fullName,
    declaredNPR: sum(sources.filter((x) => x.memberId === f.id).map((x) => x.annualNPR)),
    eligibleNPR: sum(sources.filter((x) => x.memberId === f.id && x.counted).map((x) => x.annualNPR)),
  })).filter((x) => x.declaredNPR > 0);

  const byCategory = (Object.keys(rules.incomeCategories) as (keyof typeof rules.incomeCategories)[]).map((t) => ({
    type: t, label: rules.incomeCategories[t].label,
    declaredNPR: sum(sources.filter((x) => x.type === t).map((x) => x.annualNPR)),
    eligibleNPR: sum(sources.filter((x) => x.type === t && x.counted).map((x) => x.annualNPR)),
  })).filter((x) => x.declaredNPR > 0);

  const req = rules.minAnnualIncomeEUR;
  const requirementEUR = req.value;
  const requirementNPR = requirementEUR != null && eurNpr ? round2(requirementEUR * eurNpr) : null;
  const eligibleEUR = eur(eligibleTotalNPR);
  const meets = requirementEUR == null || !eurNpr ? null : eligibleEUR >= requirementEUR;
  const shortfall = requirementEUR == null || !eurNpr ? null : Math.max(0, round2(requirementEUR - eligibleEUR));

  steps.push(`1. Each income is turned into a yearly amount (monthly × months, or crop quantity × rate).`);
  steps.push(`2. Non-NPR amounts are converted with the rates you entered (${app.fx.rateSource || "source not entered"}, ${app.fx.rateDate || "date not entered"}).`);
  steps.push(`3. Declared family income = everything you entered: NPR ${fmt(declaredTotalNPR)}.`);
  steps.push(`4. Eligible income = only income of people marked as sponsors whose relationship is accepted under rule set ${rules.version}: NPR ${fmt(eligibleTotalNPR)}.`);
  steps.push(requirementEUR == null
    ? `5. The official minimum income is not configured yet, so we cannot say whether the income is enough.`
    : `5. Eligible income EUR ${fmt(eligibleEUR)} compared with requirement EUR ${fmt(requirementEUR)} (${req.verification}).`);

  return {
    sources, byMember, byCategory,
    declaredTotalNPR, declaredTotalEUR: eur(declaredTotalNPR),
    eligibleTotalNPR, eligibleTotalEUR: eligibleEUR,
    excludedTotalNPR: round2(declaredTotalNPR - eligibleTotalNPR),
    requirementEUR, requirementNPR, requirementStatus: req.verification,
    meetsRequirement: meets, shortfallEUR: shortfall, steps,
  };
}
