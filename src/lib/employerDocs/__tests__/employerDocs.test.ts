import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { validateContract, validateAuthorisation, hasErrors, monthsBetween } from "../validate";
import { buildContractPdf, buildAuthorisationPdf, buildCardSignaturePdf } from "../documents";
import { loadFontsNode } from "../fontsNode";
import type { ContractInput } from "../types";

// Fictional sample data only. Never put a real person's details in tests.
const base: ContractInput = { employer: { name: "Primer d.o.o.", address: "Testna cesta 1, 1000 Ljubljana", registration: "0000000", representative: "Janez Novak", representativeRole: "direktor" },
  worker: { fullName: "Ram Bahadur Testi", birthDate: "1995-04-12", address: "Kathmandu, Nepal", citizenship: "Nepal" }, jobTitleSl: "Varilec", jobTitleEn: "Welder", duties: ["varjenje", "montaža"], workplace: "Ljubljana", startDate: "2027-03-01", endDate: "2029-02-28", probationMonths: 3, grossMonthlyEUR: 1750, payDay: 10, weeklyHours: 40, collectiveAgreement: "Kolektivna pogodba kovinske industrije", includePermitClause: true, signingPlace: "Ljubljana", signingDate: "2027-02-10", draftDeliveredDate: "2027-02-01" };
const codes = (c: ContractInput) => validateContract(c).map((i) => i.code);
(async () => {
  assert.equal(hasErrors(validateContract(base)), false, "clean sample has no errors");
  assert.equal(monthsBetween(new Date("2026-11-01"), new Date("2027-10-31")), 12);
  assert.ok(codes({ ...base, endDate: "2028-02-29" }).includes("end-before-start") === false, "end after start is fine");
  assert.ok(codes({ ...base, startDate: "2026-11-01", endDate: "2026-10-31" }).includes("end-before-start"), "end before start is caught (the sample-contract error)");
  assert.ok(codes({ ...base, startDate: "2026-11-01", endDate: "2028-10-31", signingDate: "2026-09-24", draftDeliveredDate: "2026-09-20", grossMonthlyEUR: 1400 }).includes("min-wage"), "below 2026 minimum wage");
  assert.ok(!codes({ ...base, startDate: "2026-11-01", endDate: "2028-10-31", grossMonthlyEUR: 1481.88 }).includes("min-wage"), "exact minimum passes");
  assert.ok(codes({ ...base, endDate: "2030-03-01" }).includes("permit-max"), "over 2 years warns");
  assert.ok(codes({ ...base, probationMonths: 7 }).includes("probation-max"));
  assert.ok(codes({ ...base, signingDate: "2027-02-02" }).includes("draft-3-days"));
  assert.ok(codes({ ...base, worker: { ...base.worker, birthDate: "2015-01-01" } }).includes("age"));
  assert.ok(codes({ ...base, employer: { ...base.employer, name: "" } }).includes("missing"));
  assert.equal(hasErrors(validateAuthorisation({ workerName: "A", workerBirthDate: "1990-01-01", representatives: [], includeTaxNumber: true, place: "x", date: "2027-01-01" })), true);

  const fonts = loadFontsNode();
  const pdf = await buildContractPdf({ ...base, jobTitleSl: "Varilec, črpalke Šuštar Žaga" }, fonts);
  const doc = await PDFDocument.load(pdf); assert.ok(doc.getPageCount() >= 2, "contract has pages");
  assert.ok(Buffer.from(pdf.slice(0, 5)).toString() === "%PDF-");
  const auth = await buildAuthorisationPdf({ workerName: "Ram Bahadur Testi", workerBirthDate: "1995-04-12", representatives: [{ name: "Ana Horvat", organisation: "Primer HR d.o.o.", position: "HR", phone: "+386 1 000 0000", email: "ana@example.com" }], includeTaxNumber: true, place: "Kathmandu", date: "2027-01-05" }, fonts);
  assert.ok((await PDFDocument.load(auth)).getPageCount() >= 1);
  const card = await buildCardSignaturePdf({ surnameName: "TESTI Ram Bahadur", birthDate: "1995-04-12", citizenshipSl: "Nepal" }, fonts);
  assert.equal((await PDFDocument.load(card)).getPageCount(), 1);
  console.log("employerDocs tests passed");
})().catch((e) => { console.error(e); process.exit(1); });
