import assert from "node:assert/strict";
import { requiredFunds, money, round2 } from "../calc";
import { ageOn, minusMonths } from "../dates";
import { getCountry } from "../countries";

const t = (name: string, fn: () => void) => { fn(); console.log("ok", name); };
const AT = getCountry("AT")!; const IT = getCountry("IT")!;
const base = { birthDate: "2003-10-02", intakeDate: "2027-10-01", monthlyRentEUR: 300, today: "2026-12-19" };

t("ageOn: the birthday itself counts as the new age", () => {
  assert.equal(ageOn("2003-10-02", "2027-10-01"), 23);
  assert.equal(ageOn("2003-10-02", "2027-10-02"), 24);
  assert.equal(ageOn("2004-02-29", "2027-02-28"), 22); // leap-day birthday, day before 1 Mar rule: not yet 23
  assert.equal(ageOn("2004-02-29", "2027-03-01"), 23);
});
t("age 23 at intake uses the under-24 amount (722.58)", () => {
  const r = requiredFunds(AT, base);
  assert.equal(r.status, "ok"); assert.equal(r.ageAtIntake, 23); assert.equal(r.bandId, "under24"); assert.equal(r.baseMonthly, 722.58);
});
t("age 24 at intake (on the birthday) uses the 24-or-older amount (1308.39)", () => {
  const r = requiredFunds(AT, { ...base, intakeDate: "2027-10-02" });
  assert.equal(r.ageAtIntake, 24); assert.equal(r.bandId, "age24plus"); assert.equal(r.baseMonthly, 1308.39);
});
t("a much older student stays in the top band", () => assert.equal(requiredFunds(AT, { ...base, birthDate: "1980-01-01" }).bandId, "age24plus"));
t("band that changes between today and intake is flagged", () => {
  // 23 today (born 2003-06-01), 24 at the October 2027 intake
  const r = requiredFunds(AT, { ...base, birthDate: "2003-06-01" });
  assert.equal(r.bandId, "age24plus"); assert.equal(r.bandChangesBeforeIntake, true); assert.equal(r.bandIfAgeTodayId, "under24");
  assert.equal(requiredFunds(AT, base).bandChangesBeforeIntake, false);
});
t("12-month cap: 18 months counts as 12, 6 stays 6, default is 12", () => {
  const a = requiredFunds(AT, { ...base, permitMonths: 18 }); assert.equal(a.months, 12); assert.equal(a.monthsCapped, true);
  const b = requiredFunds(AT, { ...base, permitMonths: 6 }); assert.equal(b.months, 6); assert.equal(b.monthsCapped, false);
  assert.equal(requiredFunds(AT, base).months, 12);
  assert.equal(requiredFunds(AT, { ...base, permitMonths: 12 }).monthsCapped, false);
});
t("rent at or below the 386.43 threshold adds nothing", () => {
  for (const rent of [0, 300, 386.43]) {
    const r = requiredFunds(AT, { ...base, monthlyRentEUR: rent });
    assert.equal(r.lines.find((l) => l.id === "accommodation")!.monthly, 0);
    assert.equal(r.monthlyTotal, round2(722.58 + 78.84)); assert.equal(r.totalIfWholeRent, undefined);
  }
});
t("rent above the threshold adds only the excess; the whole-rent total is shown too", () => {
  const r = requiredFunds(AT, { ...base, monthlyRentEUR: 500 });
  assert.equal(r.lines.find((l) => l.id === "accommodation")!.monthly, 113.57);
  assert.equal(r.monthlyTotal, 914.99); assert.equal(r.total, 10979.88);
  assert.equal(r.totalIfWholeRent, 15617.04); // (722.58 + 500 + 78.84) x 12
  assert.match(r.formula!, /\(722\.58 \+ 113\.57 \+ 78\.84\) × 12 months = EUR 10,979\.88/);
});
t("rent not entered adds nothing and says so", () => {
  const r = requiredFunds(AT, { ...base, monthlyRentEUR: null });
  assert.equal(r.monthlyTotal, round2(722.58 + 78.84)); assert.ok(r.notes.some((n) => /rent not entered/i.test(n.en)));
});
t("insurance can be overridden; negative or missing values fall back to the default", () => {
  assert.equal(requiredFunds(AT, { ...base, insuranceMonthlyEUR: 100 }).lines.find((l) => l.id === "health_insurance")!.monthly, 100);
  assert.equal(requiredFunds(AT, { ...base, insuranceMonthlyEUR: -5 }).lines.find((l) => l.id === "health_insurance")!.monthly, 78.84);
  assert.equal(requiredFunds(AT, { ...base, insuranceMonthlyEUR: null }).lines.find((l) => l.id === "health_insurance")!.monthly, 78.84);
});
t("amounts year mismatch when the intake is not in the amounts year", () => {
  assert.equal(requiredFunds(AT, { ...base, intakeDate: "2026-10-01", birthDate: "2004-01-01" }).amountsYearMismatch, false);
  assert.equal(requiredFunds(AT, base).amountsYearMismatch, true);
});
t("apply-by dates: 3 months minimum, 6 recommended, month ends are clamped", () => {
  const r = requiredFunds(AT, base); assert.equal(r.applyBy, "2027-07-01"); assert.equal(r.applyRecommendedBy, "2027-04-01");
  assert.equal(minusMonths("2027-05-31", 3), "2027-02-28"); assert.equal(minusMonths("2028-05-31", 3), "2028-02-29"); assert.equal(minusMonths("2027-01-15", 2), "2026-11-15");
});
t("bad input is reported, not guessed", () => {
  assert.equal(requiredFunds(AT, { ...base, birthDate: "" }).status, "invalid_input");
  assert.equal(requiredFunds(AT, { ...base, birthDate: "2003-02-31" }).status, "invalid_input");
  assert.equal(requiredFunds(AT, { ...base, intakeDate: "2001-01-01" }).status, "invalid_input"); // before birth
});
t("a country without verified amounts gives no figure", () => {
  const r = requiredFunds(IT, base); assert.equal(r.status, "not_configured"); assert.equal(r.total, undefined);
});
t("money formatting is locale independent", () => { assert.equal(money(1308.39), "1,308.39"); assert.equal(money(10979.88), "10,979.88"); assert.equal(money(0.1 + 0.2), "0.30"); });

t("Lithuania: same amount at any age, 12 months = 6,918.00, 6-month permit = 3,459.00", () => {
  const LT = getCountry("LT")!;
  for (const birthDate of ["2010-01-01", "1990-01-01"]) { const r = requiredFunds(LT, { birthDate, intakeDate: "2026-10-01", today: "2026-06-01" }); assert.equal(r.total, 6918); assert.equal(r.monthlyTotal, 576.5); assert.equal(r.amountsYearMismatch, false); }
  assert.equal(requiredFunds(LT, { birthDate: "2004-01-01", intakeDate: "2026-10-01", permitMonths: 6 }).total, 3459);
  assert.equal(requiredFunds(LT, { birthDate: "2004-01-01", intakeDate: "2026-10-01", permitMonths: 24 }).total, 6918);
  assert.equal(requiredFunds(LT, { birthDate: "2004-01-01", intakeDate: "2027-10-01" }).amountsYearMismatch, true);
});

t("Slovakia: 12 x 295.22 = 3,542.64; 6 months = 1,771.32; same at any age", () => {
  const SK = getCountry("SK")!;
  for (const birthDate of ["2008-01-01", "1990-01-01"]) { const r = requiredFunds(SK, { birthDate, intakeDate: "2026-10-01", today: "2026-06-01" }); assert.equal(r.total, 3542.64); assert.equal(r.monthlyTotal, 295.22); }
  assert.equal(requiredFunds(SK, { birthDate: "2004-01-01", intakeDate: "2026-10-01", permitMonths: 6 }).total, 1771.32);
});

t("Slovenia: 12 x 507.43 = 6,089.16; 6 months = 3,044.58", () => {
  const SI = getCountry("SI")!;
  assert.equal(requiredFunds(SI, { birthDate: "2004-01-01", intakeDate: "2026-10-01" }).total, 6089.16);
  assert.equal(requiredFunds(SI, { birthDate: "2004-01-01", intakeDate: "2026-10-01", permitMonths: 6 }).total, 3044.58);
});
