// Required-funds calculator. Pure functions: every number comes from the country config, nothing is hard-coded here.
import type { CountryConfig, FundsInput, FundsLine, FundsResult, L } from "./types";
import { ageOn, minusMonths, parseISO } from "./dates";

const toMinor = (n: number) => Math.round((Number.isFinite(n) ? n : 0) * 100);
export const round2 = (n: number) => toMinor(n) / 100;
/** 1308.39 -> "1,308.39" (fixed format so tests and PDFs never depend on the visitor's locale). */
export const money = (n: number) => round2(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const none = (reason: string, c: CountryConfig, status: FundsResult["status"] = "invalid_input"): FundsResult =>
  ({ status, reason, lines: [], amountsYear: c.monthlyAmountRules.amountsYear, amountsYearMismatch: false, notes: [] });

function bandFor(c: CountryConfig, age: number) {
  return c.monthlyAmountRules.bands.find((b) => age >= (b.minAge ?? 0) && age < (b.maxAgeExclusive ?? Infinity));
}

export function requiredFunds(c: CountryConfig, input: FundsInput): FundsResult {
  const rules = c.monthlyAmountRules;
  if (rules.bands.length === 0) {
    return { ...none("The monthly amounts for this country are not configured.", c, "not_configured") };
  }
  const birth = parseISO(input.birthDate); const intake = parseISO(input.intakeDate);
  if (!birth) return none("Enter a valid birth date.", c);
  if (!intake) return none("Enter a valid intake start date.", c);
  const ageAtIntake = ageOn(input.birthDate, input.intakeDate);
  if (ageAtIntake === null || ageAtIntake < 0) return none("The intake date is before the birth date.", c);
  const band = bandFor(c, ageAtIntake);
  if (!band) return none("No age band matches this age.", c, "not_configured");

  const notes: L[] = [];
  if (!rules.ageReferenceVerified && rules.ageNote) notes.push(rules.ageNote);

  // Does the band change between today and the intake? Then the student must check which age counts.
  let bandChangesBeforeIntake = false; let bandIfAgeTodayId: string | undefined;
  if (input.today && parseISO(input.today)) {
    const ageToday = ageOn(input.birthDate, input.today);
    const bToday = ageToday !== null && ageToday >= 0 ? bandFor(c, ageToday) : undefined;
    if (bToday && bToday.id !== band.id) { bandChangesBeforeIntake = true; bandIfAgeTodayId = bToday.id; }
  }

  const maxM = c.monthsRequired.max;
  const asked = input.permitMonths && input.permitMonths > 0 ? Math.floor(input.permitMonths) : c.monthsRequired.default;
  const months = maxM != null ? Math.min(asked, maxM) : asked;
  const monthsCapped = maxM != null && asked > maxM;

  const lines: FundsLine[] = [{ id: "base", label: { en: "Monthly living costs", ne: "मासिक जीवन खर्च" }, monthly: band.monthlyAmount, formula: money(band.monthlyAmount) }];
  let wholeRentExtra: number | null = null;
  for (const x of c.extraCosts) {
    if (x.kind === "excess_over_threshold") {
      const rent = input.monthlyRentEUR;
      if (rent == null || !(rent >= 0)) {
        lines.push({ id: x.id, label: x.label, monthly: 0, formula: "0.00 (rent not entered)" });
        notes.push({ en: `Monthly rent not entered, so no amount is added for accommodation above EUR ${money(x.threshold)}.`, ne: `मासिक भाडा नराखिएकाले EUR ${money(x.threshold)} भन्दा बढीको बास खर्च जोडिएको छैन।` });
      } else {
        const extra = round2(Math.max(0, rent - x.threshold));
        lines.push({ id: x.id, label: x.label, monthly: extra, formula: rent > x.threshold ? `${money(rent)} rent − ${money(x.threshold)} threshold = ${money(extra)}` : `${money(rent)} rent is not above ${money(x.threshold)}, so 0.00` });
        if (rent > x.threshold) wholeRentExtra = round2(rent);
        if (!x.interpretationVerified && x.note) notes.push(x.note);
      }
    } else {
      const amount = x.overridable && input.insuranceMonthlyEUR != null && input.insuranceMonthlyEUR >= 0 ? input.insuranceMonthlyEUR : x.amount;
      lines.push({ id: x.id, label: x.label, monthly: amount, formula: money(amount) });
    }
  }
  const monthlyTotal = round2(lines.reduce((t, l) => t + l.monthly, 0));
  const total = round2(monthlyTotal * months);
  let totalIfWholeRent: number | undefined;
  if (wholeRentExtra != null) {
    const acc = lines.find((l) => c.extraCosts.some((x) => x.id === l.id && x.kind === "excess_over_threshold"))!;
    totalIfWholeRent = round2((monthlyTotal - acc.monthly + wholeRentExtra) * months);
  }
  const formula = `(${lines.map((l) => money(l.monthly)).join(" + ")}) × ${months} month${months === 1 ? "" : "s"} = EUR ${money(total)}`;

  const applyBy = c.applyTiming.minMonthsBefore != null ? minusMonths(input.intakeDate, c.applyTiming.minMonthsBefore) ?? undefined : undefined;
  const applyRecommendedBy = c.applyTiming.recommendedMonthsBefore != null ? minusMonths(input.intakeDate, c.applyTiming.recommendedMonthsBefore) ?? undefined : undefined;

  return {
    status: "ok", ageAtIntake, bandId: band.id, bandLabel: band.label, bandChangesBeforeIntake, bandIfAgeTodayId,
    baseMonthly: band.monthlyAmount, lines, monthlyTotal, months, monthsCapped, total, totalIfWholeRent, formula,
    amountsYear: rules.amountsYear, amountsYearMismatch: rules.amountsYear != null && intake.y !== rules.amountsYear,
    applyBy, applyRecommendedBy, notes,
  };
}
