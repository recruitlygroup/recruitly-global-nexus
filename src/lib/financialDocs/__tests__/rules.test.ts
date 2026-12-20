import assert from "node:assert/strict";
import { COUNTRIES, getCountry } from "../countries";
import { validateCountryConfig } from "../validate";
import { TEMPLATE_IDS } from "../templates";
import { amountsYearBanner, rulesBanner } from "../freshness";
import { M } from "../messages";

const t = (name: string, fn: () => void) => { fn(); console.log("ok", name); };
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

t("every country file passes validation", () => { for (const c of COUNTRIES) assert.deepEqual(validateCountryConfig(c, TEMPLATE_IDS), [], c.code); });
t("registry accepts a code or a slug, in any case", () => { assert.equal(getCountry("at")?.code, "AT"); assert.equal(getCountry("Austria")?.code, "AT"); assert.equal(getCountry("xx"), undefined); assert.equal(getCountry(null), undefined); });
t("Austria is verified on 2026-12-19 and carries the unverified flags", () => {
  const at = getCountry("AT")!; assert.equal(at.verified, true); assert.equal(at.lastVerified, "2026-12-19");
  const ids = at.unverifiedItems.map((u) => u.id);
  for (const id of ["age_cutoff_wording", "accommodation_threshold_reading"]) assert.ok(ids.includes(id), id);
  for (const id of ["ward_letters_accepted", "ward_letters_legalisation", "application_location"]) assert.ok(!ids.includes(id), id + " is now settled");
  assert.equal(at.applicationLocation.verified, true); assert.equal(at.monthlyAmountRules.ageReferenceVerified, false);
});
t("Austria figures", () => {
  const at = getCountry("AT")!; const r = at.monthlyAmountRules;
  assert.deepEqual(r.bands.map((b) => [b.id, b.monthlyAmount]), [["under24", 722.58], ["age24plus", 1308.39]]);
  assert.equal(r.amountsYear, 2026); assert.equal(at.monthsRequired.max, 12); assert.equal(at.bankStatementMonths.months, 6);
  assert.equal(at.fees[0].amount, 218); assert.equal(at.applyTiming.minMonthsBefore, 3); assert.equal(at.applyTiming.recommendedMonthsBefore, 6);
  const acc = at.extraCosts.find((x) => x.id === "accommodation")!; assert.equal(acc.kind === "excess_over_threshold" && acc.threshold, 386.43);
  const ins = at.extraCosts.find((x) => x.id === "health_insurance")!; assert.equal(ins.kind === "monthly_fixed" && ins.amount, 78.84);
  assert.equal(at.officialSources.length, 3);
});
t("Italy has no invented figures and is not verified", () => {
  const it = getCountry("IT")!; assert.equal(it.verified, false); assert.equal(it.lastVerified, null);
  assert.equal(it.monthlyAmountRules.bands.length, 0); assert.equal(it.annualIncomeRule.valueEUR, null);
});
t("validation catches inconsistent files", () => {
  const at = getCountry("AT")!;
  let c = clone(at); c.lastVerified = null; assert.ok(validateCountryConfig(c, TEMPLATE_IDS).some((e) => /lastVerified/.test(e)));
  c = clone(at); c.monthlyAmountRules.bands[1].minAge = 30; assert.ok(validateCountryConfig(c, TEMPLATE_IDS).some((e) => /gap or overlap/.test(e)));
  c = clone(at); c.wardDocuments.push({ template: "nope", audience: "student" }); assert.ok(validateCountryConfig(c, TEMPLATE_IDS).some((e) => /unknown template/.test(e)));
  c = clone(at); c.scoringWeights.consistency = 5; assert.ok(validateCountryConfig(c, TEMPLATE_IDS).some((e) => /sum to 100/.test(e)));
  c = clone(at); c.officialSources = [{ title: "x", url: "http://insecure" }]; assert.ok(validateCountryConfig(c, TEMPLATE_IDS).some((e) => /https/.test(e)));
  c = clone(at); c.monthlyAmountRules.bands[0].monthlyAmount = -1; assert.ok(validateCountryConfig(c, TEMPLATE_IDS).length > 0);
});
t("yellow banner: unverified, never checked, or older than 120 days", () => {
  const at = getCountry("AT")!; const it = getCountry("IT")!;
  assert.equal(rulesBanner(at, "2026-12-19").show, false);
  assert.equal(rulesBanner(at, "2027-04-18").show, false); // exactly 120 days
  assert.deepEqual(rulesBanner(at, "2027-04-19").reasons, ["stale"]); // 121 days
  assert.equal(rulesBanner(it, "2026-12-19").show, true); assert.ok(rulesBanner(it, "2026-12-19").reasons.includes("unverified"));
  const unv = clone(at); unv.verified = false; assert.deepEqual(rulesBanner(unv, "2026-12-19").reasons, ["unverified"]);
});
t("banner wording", () => {
  assert.equal(M.unverifiedBanner("Austria", "en"), "Rules for Austria are not verified against the official source; this output is a preparation guide only.");
  assert.equal(M.amountsYearBanner(2027, "en"), "2027 amounts not yet confirmed.");
});
t("1 January banner for the next amounts year", () => {
  const at = getCountry("AT")!;
  assert.equal(amountsYearBanner(at, "2026-12-31"), null); assert.equal(amountsYearBanner(at, "2027-01-01"), 2027); assert.equal(amountsYearBanner(at, "2027-09-09"), 2027);
  assert.equal(amountsYearBanner(at, "2028-01-01"), 2028); assert.equal(amountsYearBanner(getCountry("IT")!, "2030-01-01"), null);
});
t("Austria's user-facing flags and labels have Nepali text", () => {
  const at = getCountry("AT")!;
  at.unverifiedItems.forEach((u) => assert.ok(u.text.ne, u.id)); at.acceptedFundSources.forEach((s) => assert.ok(s.label.ne, s.id));
  at.extraDocuments.forEach((d) => assert.ok(d.label.ne, d.id)); assert.ok(at.addressee.ne);
});

t("Lithuania: 0.5 x 2026 minimum wage (1,153) = 576.50 a month, 12 months, no age bands, unverified flags present", () => {
  const lt = getCountry("lithuania")!; assert.equal(lt.verified, true);
  assert.deepEqual(lt.monthlyAmountRules.bands.map((b) => b.monthlyAmount), [576.5]); assert.equal(576.5, 1153 / 2);
  assert.equal(lt.extraCosts.length, 0); assert.equal(lt.monthsRequired.max, 12);
  const ids = lt.unverifiedItems.map((u) => u.id);
  for (const id of ["ward_letters_accepted", "ward_letters_legalisation", "application_location", "return_travel_amount", "mmw_2027"]) assert.ok(ids.includes(id), id);
  lt.unverifiedItems.forEach((u) => assert.ok(u.text.ne, u.id)); assert.equal(lt.officialSources.length, 5);
});

t("Slovakia: subsistence minimum 295.22 (from 1 July 2026), 3-month statement, free application, unverified flags", () => {
  const sk = getCountry("slovakia")!; assert.equal(sk.verified, true);
  assert.deepEqual(sk.monthlyAmountRules.bands.map((b) => b.monthlyAmount), [295.22]); assert.equal(sk.bankStatementMonths.months, 3);
  assert.equal(sk.fees.length, 0); assert.equal(sk.officialSources.length, 6);
  const ids = sk.unverifiedItems.map((u) => u.id);
  for (const id of ["ward_letters_accepted", "ward_letters_legalisation", "application_location", "amount_changes_each_july"]) assert.ok(ids.includes(id), id);
  sk.unverifiedItems.forEach((u) => assert.ok(u.text.ne, u.id));
});

t("Slovenia: basic minimum income 507.43 from 1 March 2026, parent statement first, unverified flags", () => {
  const si = getCountry("slovenia")!; assert.equal(si.verified, true);
  assert.deepEqual(si.monthlyAmountRules.bands.map((b) => b.monthlyAmount), [507.43]); assert.equal(si.acceptedFundSources[0].id, "parents_sponsor");
  const ids = si.unverifiedItems.map((u) => u.id);
  for (const id of ["ward_letters_accepted", "ward_letters_legalisation", "application_location", "amount_changes_each_march"]) assert.ok(ids.includes(id), id);
  si.unverifiedItems.forEach((u) => assert.ok(u.text.ne, u.id));
});
