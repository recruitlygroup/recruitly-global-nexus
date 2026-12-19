import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { buildWardPdf, fill } from "../pdf/build";
import { loadFontsNode } from "../pdf/fontsNode";
import { buildVars } from "../pdf/vars";
import { TEMPLATES } from "../templates";
import { COUNTRIES, SHARED } from "../countries";
import { toRuleSet } from "../rules";
import { calculate } from "../../italyFinance/calc";
import { requiredFunds } from "../calc";
import { buildChecklist } from "../checklist";

const labels = { en: { ref: "Ref. No.", date: "Date", to: "To,", name: "Name", photo: "Photo", stamp: "Office stamp", page: "Page" }, ne: { ref: "चलानी नं.", date: "मिति", to: "प्रति,", name: "नाम", photo: "फोटो", stamp: "कार्यालयको छाप", page: "पृष्ठ" } };
const app: any = { student: { fullName: "Test Student", passportNo: "P1", citizenshipNo: "1", permanentAddress: "", currentAddress: "", university: "U", intake: "Oct 2027", course: "C", visaLocation: "", municipality: "M", municipalityType: "Municipality", wardNo: "3", district: "D", province: "P", wardChairperson: "", gender: "male", birthDate: "2004-01-01", intakeDate: "2027-10-01", monthlyRentEUR: 450 },
  family: [{ id: "f", fullName: "Father Name", relationship: "father", occupation: "Teacher", isSponsor: true, citizenshipNo: "9" }],
  income: [{ id: "i", memberId: "f", type: "government_job", description: "School", currency: "NPR", mode: "monthly", amount: 50000, monthsPerYear: 12, evidence: [] }], fx: { rates: {}, eurNpr: 145, rateDate: "", rateSource: "" }, fundSources: ["parents_sponsor"] };

const t = async (name: string, fn: () => Promise<void> | void) => { await fn(); console.log("ok", name); };
(async () => {
  await t("fill: a missing value becomes a dotted line to write on", () => {
    assert.equal(fill("A {{x}} B", { x: "1" }), "A 1 B"); assert.match(fill("A {{x}} B", {}), /A …+ B/); assert.match(fill("{{ x }}", { x: "  " }), /^…+$/);
  });
  await t("every template of every country builds a 2-page PDF (Nepali page + English page)", async () => {
    const fonts = loadFontsNode();
    for (const c of COUNTRIES) {
      const rules = toRuleSet(c, SHARED); const calc = calculate(app, rules);
      const funds = requiredFunds(c, { birthDate: app.student.birthDate, intakeDate: app.student.intakeDate, monthlyRentEUR: 450 });
      for (const w of c.wardDocuments) {
        const template = TEMPLATES[w.template]; assert.ok(template, w.template);
        const member = app.family[0];
        const bytes = await buildWardPdf({ template, labels, footer: { en: "Template.", ne: "नमूना।" },
          vars: { en: buildVars({ lang: "en", country: c, app, calc, rules, member, funds }), ne: buildVars({ lang: "ne", country: c, app, calc, rules, member, funds }) } }, fonts);
        const doc = await PDFDocument.load(bytes); assert.equal(doc.getPageCount(), 2, `${c.code}/${w.template}`);
      }
    }
  });
  await t("the PDF shows the required amount only when it is configured", async () => {
    const at = COUNTRIES.find((c) => c.code === "AT")!; const it = COUNTRIES.find((c) => c.code === "IT")!;
    const f = requiredFunds(at, { birthDate: "2004-01-01", intakeDate: "2027-10-01", monthlyRentEUR: 450 });
    assert.ok(buildVars({ lang: "en", country: at, app, calc: calculate(app, toRuleSet(at, SHARED)), rules: toRuleSet(at, SHARED), member: app.family[0], funds: f }).scalars["funds.total"]);
    assert.equal(buildVars({ lang: "en", country: it, app, calc: calculate(app, toRuleSet(it, SHARED)), rules: toRuleSet(it, SHARED), member: app.family[0], funds: requiredFunds(it, { birthDate: "2004-01-01", intakeDate: "2027-10-01" }) }).scalars["funds.total"], "");
  });
  await t("checklist: amount, formula, chosen sources, official sources", () => {
    const at = COUNTRIES.find((c) => c.code === "AT")!; const rules = toRuleSet(at, SHARED);
    const funds = requiredFunds(at, { birthDate: "2004-01-01", intakeDate: "2027-10-01", monthlyRentEUR: 450 });
    const cl = buildChecklist({ lang: "en", country: at, app, calc: calculate(app, rules), rules, funds });
    const all = cl.sections.flatMap((s) => s.items.map((i) => i.text)).join("\n");
    assert.match(all, /Formula: \(722\.58 \+ 63\.57 \+ 78\.84\) × 12 months = EUR 10,/); assert.match(all, /Declaration that the funds are at the applicant's free disposal/);
    assert.ok(!/Own account in the applicant/.test(all)); // only the chosen source is listed
    assert.match(all, /Funds must be genuine/); assert.equal(cl.sources.length, 3);
    const it = COUNTRIES.find((c) => c.code === "IT")!; const itRules = toRuleSet(it, SHARED);
    const itl = buildChecklist({ lang: "en", country: it, app, calc: calculate(app, itRules), rules: itRules, funds: requiredFunds(it, { birthDate: "2004-01-01", intakeDate: "2027-10-01" }) });
    assert.match(itl.sections[0].items[0].text, /not verified/);
    const ne = buildChecklist({ lang: "ne", country: at, app, calc: calculate(app, rules), rules, funds });
    assert.match(ne.sections[0].heading, /आवश्यक रकम/);
  });
})();
