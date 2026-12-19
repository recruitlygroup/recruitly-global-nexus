import type { Assessment, Finding, FinancialApplication, FinancialCalculation, RuleSet } from "./types";
import { fmt } from "./money";

export const disclaimerFor = (country: string) =>
  `This is a financial document readiness check, not a visa prediction. The visa decision is made by the ${country} authorities and depends on many things outside this tool. Rules shown here may change; always confirm with the official source.`;

export function assess(app: FinancialApplication, calc: FinancialCalculation, rules: RuleSet, now = new Date()): Assessment {
  const findings: Finding[] = [];
  const add = (severity: Finding["severity"], code: string, message: string, fix?: string) => findings.push({ severity, code, message, fix });
  const nameOf = (id: string) => app.family.find((f) => f.id === id)?.fullName || "Unknown person";

  // ── Sponsor eligibility ──
  const sponsors = app.family.filter((f) => f.isSponsor);
  let sponsorPts = 0; let sponsorDetail = "";
  if (sponsors.length === 0) { add("high", "NO_SPONSOR", "No sponsor selected.", "Mark at least one family member as sponsor."); sponsorDetail = "No sponsor selected."; }
  else {
    const st = sponsors.map((s) => ({ s, r: rules.sponsorRelationships[s.relationship] }));
    const ok = st.filter((x) => x.r.status === "eligible");
    sponsorPts = ok.length / st.length;
    st.forEach(({ s, r }) => {
      if (r.status === "not_eligible") add("high", "SPONSOR_NOT_ELIGIBLE", `${s.fullName || "Sponsor"} (${s.relationship}) is not an eligible sponsor under the current rules.`, "Use an eligible family member as sponsor.");
      else if (r.status === "unverified") add("medium", "SPONSOR_UNVERIFIED", `Whether a ${s.relationship.replace("_", " ")} can sponsor is not yet verified for this intake. Their income is not counted.`, "Confirm with the official source or the Recruitly team.");
      else if (r.verification !== "verified") add("low", "SPONSOR_PROVISIONAL", `${s.fullName || "Sponsor"} (${s.relationship}) is accepted on a working assumption that is not yet verified for this intake.`);
    });
    sponsorDetail = `${ok.length} of ${st.length} sponsor(s) have a relationship accepted under the current rules.`;
  }

  // ── Income sufficiency ──
  let incomePts = 0; let incomeScored = false; let incomeDetail = "";
  if (calc.requirementEUR == null) {
    incomeDetail = "The official minimum income is not configured for this intake, so income sufficiency is not scored.";
    add("medium", "REQ_PENDING", "The official minimum annual income for this intake is still pending verification. We cannot tell you if your income is enough.", "Check back after Recruitly updates the rules, or confirm with the official source.");
  } else if (app.fx.eurNpr <= 0) {
    incomeDetail = "Enter the EUR exchange rate to compare income with the requirement.";
    add("high", "NO_FX", "EUR exchange rate is missing.", "Enter today's rate from Nepal Rastra Bank.");
  } else {
    incomeScored = true; incomePts = Math.min(1, calc.eligibleTotalEUR / calc.requirementEUR);
    incomeDetail = calc.meetsRequirement
      ? `Eligible income EUR ${fmt(calc.eligibleTotalEUR)} meets the configured requirement of EUR ${fmt(calc.requirementEUR)}.`
      : `Eligible income EUR ${fmt(calc.eligibleTotalEUR)} is EUR ${fmt(calc.shortfallEUR ?? 0)} below the configured requirement of EUR ${fmt(calc.requirementEUR)}.`;
    if (!calc.meetsRequirement) add("high", "BELOW_MIN", incomeDetail, "Add another eligible sponsor or documented income source, if genuinely available.");
  }
  if (calc.excludedTotalNPR > 0) add("medium", "EXCLUDED_INCOME", `NPR ${fmt(calc.excludedTotalNPR)} of declared income cannot be counted (see the calculation table for reasons).`);

  // ── Documents ──
  const missing: Assessment["missingDocuments"] = [];
  let reqTotal = 0; let reqHeld = 0;
  for (const s of app.income) {
    for (const d of rules.evidenceByType[s.type]) {
      if (!d.required) continue;
      reqTotal++;
      if (s.evidence.includes(d.key)) reqHeld++;
      else missing.push({ person: nameOf(s.memberId), source: rules.incomeCategories[s.type].label + (s.description ? ` – ${s.description}` : ""), document: d.label });
    }
  }
  const docPts = reqTotal ? reqHeld / reqTotal : 0;
  const docDetail = reqTotal ? `${reqHeld} of ${reqTotal} required supporting documents are marked as available.` : "No income sources entered yet.";
  if (missing.length) add("medium", "MISSING_DOCS", `${missing.length} supporting document(s) are missing.`, "Collect them before visiting the ward office.");

  // ── Consistency ──
  let consistencyPts = 1;
  const penalty = (p: number) => { consistencyPts = Math.max(0, consistencyPts - p); };
  if (!app.student.fullName || !app.student.passportNo) { add("medium", "STUDENT_INCOMPLETE", "Student name or passport number is missing."); penalty(0.15); }
  if (!app.student.municipality || !app.student.wardNo) { add("high", "NO_WARD", "Ward and municipality of permanent residence are missing. All ward documents must come from the ward where the family permanently lives."); penalty(0.3); }
  for (const s of app.income) {
    const m = app.family.find((f) => f.id === s.memberId);
    const c = calc.sources.find((x) => x.sourceId === s.id)!;
    if (!m) { add("high", "ORPHAN_INCOME", "An income source is not linked to any person."); penalty(0.2); continue; }
    if (s.currency !== "NPR" && !c.annualNPR) { add("high", "NO_RATE", `No exchange rate for ${s.currency} (${m.fullName}).`, "Enter the rate in the exchange-rate box."); penalty(0.15); }
    if (!(c.annualOriginal > 0)) { add("medium", "ZERO_INCOME", `Income entry for ${m.fullName} has no amount.`); penalty(0.1); }
    if (rules.incomeCategories[s.type].foreignEvidenceNeeded)
      add("medium", "FOREIGN_INCOME", `${m.fullName}: income from abroad. A Nepal ward office cannot verify foreign tax returns — the ward letter will only say what documents were shown. Keep the foreign tax return, employer letter and bank statements ready.`);
    if (s.mode === "items" && (s.items ?? []).some((i) => !(i.quantity > 0) || !(i.ratePerUnit > 0))) { add("medium", "BAD_ITEMS", `Crop/product lines for ${m.fullName} have a zero quantity or rate.`); penalty(0.1); }
  }
  if (app.income.some((s) => s.currency !== "NPR") && (!app.fx.rateSource || !app.fx.rateDate)) { add("medium", "FX_SOURCE", "Exchange rate source or date is missing.", "Note the Nepal Rastra Bank rate and the date."); penalty(0.1); }
  const unlinkedSponsors = sponsors.filter((s) => !app.income.some((i) => i.memberId === s.id));
  unlinkedSponsors.forEach((s) => { add("medium", "SPONSOR_NO_INCOME", `${s.fullName || "Sponsor"} is a sponsor but has no income source.`); penalty(0.1); });

  const { incomeSufficiency: wI, sponsorEligibility: wS, documentCompleteness: wD, consistency: wC } = rules.scoringWeights;
  const factors = [
    { key: "income", label: "Income sufficiency", weight: wI, pts: incomePts, scored: incomeScored, detail: incomeDetail },
    { key: "sponsor", label: "Sponsor eligibility", weight: wS, pts: sponsorPts, scored: true, detail: sponsorDetail },
    { key: "docs", label: "Document completeness", weight: wD, pts: docPts, scored: true, detail: docDetail },
    { key: "consistency", label: "Information consistency", weight: wC, pts: consistencyPts, scored: true, detail: findings.some((f) => ["STUDENT_INCOMPLETE","NO_WARD","ORPHAN_INCOME","NO_RATE","ZERO_INCOME","BAD_ITEMS","FX_SOURCE","SPONSOR_NO_INCOME"].includes(f.code)) ? "Some details are missing or inconsistent." : "No inconsistencies found." },
  ];
  const active = factors.filter((f) => f.scored);
  const wSum = active.reduce((t, f) => t + f.weight, 0) || 1;
  // Re-scale so that unscored factors don't silently drag the score to 0 — and mark the score provisional.
  const score = Math.round(active.reduce((t, f) => t + f.pts * f.weight, 0) / wSum * 100);

  const high = findings.filter((f) => f.severity === "high").length;
  const recommendations = [
    ...new Set(findings.filter((f) => f.fix).sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.severity] - { high: 0, medium: 1, low: 2 }[b.severity])).map((f) => f.fix!)),
  ];
  if (!recommendations.length && !high) recommendations.push("Take the generated templates to your ward office with the supporting documents listed.");

  return {
    score, scoreIsProvisional: !incomeScored || rules.verification !== "verified",
    factors: factors.map((f) => ({ key: f.key, label: f.label, weight: f.weight, points: Math.round(f.pts * f.weight * 10) / 10, outOf: f.weight, detail: f.detail, scored: f.scored })),
    incomeSufficiency: incomeDetail, sponsorEligibility: sponsorDetail, documentCompleteness: docDetail,
    missingDocuments: missing, findings, recommendations,
    ruleVersion: rules.version, ruleVerification: rules.verification, generatedAt: now.toISOString(), disclaimer: disclaimerFor(rules.country),
  };
}
