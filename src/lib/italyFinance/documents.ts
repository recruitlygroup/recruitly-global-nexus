// Ward-document templates (DOCX) in the layout used by Nepali ward offices.
// IMPORTANT: these are PREPARATION templates. They carry no emblem, QR code, seal or signature.
// Per the Department of Consular Services notice of 23 Kartik 2082 (9 Nov 2025), the ward office must
// issue the final document on its own English letterhead, signed and stamped by an authorised officer.
import {
  AlignmentType, BorderStyle, Document, Footer, Packer, Paragraph, Table, TableCell, TableRow,
  TextRun, VerticalAlign, WidthType,
} from "docx";
import type { FinancialApplication, FinancialCalculation, FamilyMember, RuleSet, SourceCalc } from "./types";
import { amountInWords, fmt } from "./money";

const FONT = "Times New Roman";
const SZ = 24; // 12pt
const NOTE =
  "Preparation template by Recruitly Group — not an official document. The ward office must reissue it on its official English letterhead, with signature and seal of the authorised officer.";

const t = (text: string, o: { b?: boolean; i?: boolean; u?: boolean; size?: number; color?: string } = {}) =>
  new TextRun({ text, bold: o.b, italics: o.i, underline: o.u ? {} : undefined, font: FONT, size: o.size ?? SZ, color: o.color });
const p = (runs: TextRun[] | string, o: { align?: (typeof AlignmentType)[keyof typeof AlignmentType]; after?: number; before?: number } = {}) =>
  new Paragraph({ children: typeof runs === "string" ? [t(runs)] : runs, alignment: o.align, spacing: { after: o.after ?? 120, before: o.before ?? 0 } });

const thin = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: thin, bottom: thin, left: thin, right: thin };
const cell = (content: (string | TextRun[])[] | string, w: number, o: { b?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; h?: number } = {}) =>
  new TableCell({
    borders, verticalAlign: VerticalAlign.CENTER, width: { size: w, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: (Array.isArray(content) ? content : [content]).map((c) =>
      new Paragraph({ alignment: o.align ?? AlignmentType.CENTER, spacing: { after: 0 }, children: typeof c === "string" ? [t(c, { b: o.b, size: 22 })] : c })),
  });

function letterhead(app: FinancialApplication) {
  const s = app.student;
  const name = [s.municipality, s.municipalityType === "Municipality" ? "" : ""].join("").trim() || "[Municipality / Rural Municipality]";
  return [
    p([t(name, { b: true, size: 36, color: "C00000" })], { align: AlignmentType.CENTER, after: 0 }),
    p([t(`Ward No. ${s.wardNo || "…"} Office`, { b: true, size: 28, color: "C00000" })], { align: AlignmentType.CENTER, after: 0 }),
    p([t(`${s.district || "[District]"}, ${s.province || "[Province]"}, Nepal`, { size: 22, color: "C00000" })], { align: AlignmentType.CENTER, after: 60 }),
    new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: "C00000", space: 1 } }, spacing: { after: 120 }, children: [t("Ref. No.:", { size: 20, color: "C00000" }), t("\t\t\t\t\t\t\t\t\tDate:", { size: 20, color: "C00000" })] }),
  ];
}
const signature = (app: FinancialApplication) => [
  p("", { before: 360 }),
  p([t("………………………………………")], { align: AlignmentType.RIGHT, after: 0 }),
  p([t(app.student.wardChairperson || "(Name of Ward Chairperson)")], { align: AlignmentType.RIGHT, after: 0 }),
  p([t("Ward Chairperson", {})], { align: AlignmentType.RIGHT, after: 0 }),
  p([t("Contact No.: ………………   Email: ………………………", { b: true, size: 22 })], { align: AlignmentType.RIGHT }),
];
const footer = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [t(NOTE, { i: true, size: 16, color: "7F7F7F" })] })] });
const doc = (children: (Paragraph | Table)[]) =>
  new Document({ creator: "Recruitly Group", title: "Ward document template",
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 720, bottom: 900, left: 1080, right: 1080 } } }, footers: { default: footer() }, children }] });

const NPR_LABEL = "Annual Income (NPR)";
const pronoun = (m?: FamilyMember) => (m?.relationship === "mother" || m?.relationship === "sister" || m?.relationship === "grandmother" || m?.relationship === "aunt" ? "Mrs." : "Mr.");
const relLabel = (m: FamilyMember) =>
  m.relationship === "other" ? m.relationshipOther || "Relative" : m.relationship === "self" ? "Applicant" : m.relationship.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const title = (m: FamilyMember) => `${pronoun(m)} ${m.fullName}`;

/** 1) Verification of annual income source — one table for the whole family, grand total = sum of rows. */
export function incomeVerificationDoc(app: FinancialApplication, calc: FinancialCalculation, rules: RuleSet) {
  const s = app.student;
  const heldLabels = (id: string, type: SourceCalc["type"]) => {
    const src = app.income.find((x) => x.id === id)!;
    const labels = rules.evidenceByType[type].filter((d) => src.evidence.includes(d.key)).map((d) => d.label);
    return labels.length ? `Based on documents shown: ${labels.join(", ")}.` : "Documents to be examined by the ward office.";
  };
  const rows = calc.sources.filter((x) => x.annualNPR > 0).map((x, i) => {
    const m = app.family.find((f) => f.id === x.memberId)!;
    const orig = x.currency !== "NPR" ? `(${fmt(x.annualOriginal, 0)} ${x.currency})` : "";
    return new TableRow({ children: [
      cell(String(i + 1), 6),
      cell([`${title(m)}`, `(Applicant's ${relLabel(m)})`], 20),
      cell(relLabel(m), 12),
      cell([rules.incomeCategories[x.type].label, ...(x.description ? [`(${x.description})`] : [])], 24),
      cell([fmt(x.annualNPR), ...(orig ? [orig] : [])], 16),
      cell(heldLabels(x.sourceId, x.type), 22),
    ] });
  });
  const people = app.family.filter((f) => calc.sources.some((x) => x.memberId === f.id && x.annualNPR > 0));
  const names = [...people.map((m) => `${title(m)} (${relLabel(m).toLowerCase()})`), `Mr./Ms. ${s.fullName} (applicant)`];
  const body: (Paragraph | Table)[] = [
    ...letterhead(app),
    p([t("Subject: "), t("VERIFICATION OF ANNUAL INCOME SOURCE", { b: true, u: true })]),
    p([t("TO WHOM IT MAY CONCERN", { b: true, u: true })], { align: AlignmentType.CENTER }),
    p([t("This is to certify that "), t(names.join(", "), { b: true }),
       t(` are permanent residents of ${s.municipality}, Ward No. ${s.wardNo}, ${s.district} District, ${s.province}, Nepal. The family has been earning income from the sources detailed below:`)], { align: AlignmentType.JUSTIFIED }),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
      new TableRow({ tableHeader: true, children: ["S.N.", "Name of Income Holder", "Earned by (relation)", "Source of Income", NPR_LABEL, "Remarks"].map((h, i) => cell(h, [6, 20, 12, 24, 16, 22][i], { b: true })) }),
      ...rows,
      new TableRow({ children: [new TableCell({ borders, columnSpan: 4, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t("Grand Total (NPR)", { b: true, size: 22 })] })] }), cell(fmt(calc.declaredTotalNPR), 16, { b: true }), cell("", 22)] }),
      new TableRow({ children: [new TableCell({ borders, columnSpan: 4, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t("Equivalent in Euro", { b: true, size: 22 })] })] }), cell(fmt(calc.declaredTotalEUR), 16, { b: true }), cell("", 22)] }),
    ] }),
    p("", { after: 60 }),
    p([t(`Therefore, the total amount in NPR: ${fmt(calc.declaredTotalNPR)} (${amountInWords(calc.declaredTotalNPR)})`)]),
    p([t(`Prevailing exchange rate: EUR 1 = NPR ${fmt(app.fx.eurNpr)}`, {}), t(`  (Source: ${app.fx.rateSource || "………"}, ${app.fx.rateDate || "date"})`)]),
    ...signature(app),
  ];
  return doc(body);
}

/** 2) Itemised income statement for farming / dairy / livestock sources (one document per source). */
export function itemisedIncomeDoc(app: FinancialApplication, calc: FinancialCalculation, sourceId: string) {
  const src = app.income.find((x) => x.id === sourceId)!;
  const m = app.family.find((f) => f.id === src.memberId)!;
  const c = calc.sources.find((x) => x.sourceId === sourceId)!;
  const s = app.student;
  const subject = src.type === "dairy_livestock" ? "INCOME FROM DAIRY AND LIVESTOCK" : "INCOME FROM AGRICULTURE";
  const items = src.items ?? [];
  const body: (Paragraph | Table)[] = [
    ...letterhead(app),
    p([t("Subject: "), t(subject, { b: true, u: true })]),
    p([t("TO WHOM IT MAY CONCERN", { b: true, u: true })], { align: AlignmentType.CENTER }),
    p([t("This is to certify that "), t(title(m), { b: true }),
       t(`, a permanent resident of ${s.municipality}, Ward No. ${s.wardNo}, ${s.district} District, ${s.province}, Nepal, is engaged in ${src.type === "dairy_livestock" ? "dairy farming and livestock" : "agricultural production"}${src.description ? ` (${src.description})` : ""} for his/her livelihood. Based on the land/livestock records and the verification conducted by this Ward Office, the annual income for the current fiscal year is summarised as follows:`)], { align: AlignmentType.JUSTIFIED }),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
      new TableRow({ tableHeader: true, children: ["S.N.", "Product", "Quantity Sold", "Rate (per unit)", `Income (${src.currency})`].map((h, i) => cell(h, [8, 32, 20, 20, 20][i], { b: true })) }),
      ...items.map((i, n) => new TableRow({ children: [cell(String(n + 1), 8), cell(i.product, 32), cell(`${fmt(i.quantity, 0)} ${i.unit}`, 20), cell(`${src.currency} ${fmt(i.ratePerUnit)}`, 20), cell(fmt(i.quantity * i.ratePerUnit), 20)] })),
      new TableRow({ children: [new TableCell({ borders, columnSpan: 4, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t("Total Estimated Annual Income", { b: true, size: 22 })] })] }), cell(fmt(c.annualOriginal), 20, { b: true })] }),
    ] }),
    p("", { after: 60 }),
    p([t(`Total in NPR: ${fmt(c.annualNPR)} (${amountInWords(c.annualNPR)}), equivalent to EUR ${fmt(c.annualEUR)} at EUR 1 = NPR ${fmt(app.fx.eurNpr)} (Source: ${app.fx.rateSource || "………"}, ${app.fx.rateDate || "date"}).`)], { align: AlignmentType.JUSTIFIED }),
    p("This letter is issued upon request for official use and reflects the estimated annual income based on local records, field verification and the applicant family's declaration.", { align: AlignmentType.JUSTIFIED }),
    ...signature(app),
  ];
  return doc(body);
}

/** 3) Relationship verification — structure follows the DoCS "Relationship Verification" format
 *  (name, citizenship no., relationship, photo). Photo boxes are left as brackets to paste photos into. */
export function relationshipDoc(app: FinancialApplication) {
  const s = app.student;
  const people = app.family.filter((f) => ["father", "mother", "brother", "sister", "grandfather", "grandmother", "legal_guardian", "uncle", "aunt", "other"].includes(f.relationship));
  const box = (label: string) => new TableCell({ borders, width: { size: 100 / (people.length + 1), type: WidthType.PERCENTAGE }, margins: { top: 60, bottom: 60, left: 60, right: 60 },
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 700, after: 700 }, children: [t("[ Attach passport-size photo here ]", { i: true, size: 18, color: "7F7F7F" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [t(label, { b: true, size: 20 })] }),
    ] });
  const body: (Paragraph | Table)[] = [
    ...letterhead(app),
    p([t("Subject: "), t("RELATIONSHIP VERIFICATION", { b: true, u: true })]),
    p([t("TO WHOM IT MAY CONCERN", { b: true, u: true })], { align: AlignmentType.CENTER }),
    p([t(`${s.fullName || "………"}`, { b: true }), t(`, holder of Passport No. ${s.passportNo || "………"}${s.citizenshipNo ? ` and Citizenship Certificate No. ${s.citizenshipNo}` : ""}, a permanent resident of ${s.municipality}, Ward No. ${s.wardNo}, ${s.district} District, ${s.province}, Nepal, has the following relationship with the under-mentioned persons, as verified by this Ward Office following local inquiry and the records available:`)], { align: AlignmentType.JUSTIFIED }),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
      new TableRow({ tableHeader: true, children: ["S.N.", "Name", "Citizenship Certificate No.", "Relationship with the applicant"].map((h, i) => cell(h, [8, 38, 28, 26][i], { b: true })) }),
      ...people.map((m, i) => new TableRow({ children: [cell(String(i + 1), 8), cell(title(m), 38), cell(m.citizenshipNo || "………………", 28), cell(relLabel(m), 26)] })),
    ] }),
    p("", { after: 120 }),
    p([t("Photographs", { b: true })]),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: [...people.map((m) => box(`${relLabel(m)}\n${m.fullName}`)), box(`Applicant\n${s.fullName}`)] })] }),
    p("", { after: 120 }),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: { top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }, bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }, left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }, right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }, insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }, insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" } },
      rows: [new TableRow({ children: [
        new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, children: [p([t("Signature of Applicant: ………………………", { size: 22 })]), p([t("Thumb impressions:   Left [        ]    Right [        ]", { size: 22 })])] }),
        new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, children: [p([t("Relationship verifying authority:", { size: 22, b: true })], { after: 0 }), p([t("Name: ", { size: 22 }), t(s.wardChairperson || "………………………", { size: 22 })], { after: 0 }), p([t("Designation: Ward Chairperson / authorised officer", { size: 22 })], { after: 0 }), p([t("Signature & seal: ………………", { size: 22 })])] }),
      ] })] }),
  ];
  return doc(body);
}


// Who normally issues each supporting document. Plain-English help-desk guidance, NOT an official embassy list.
const ISSUER: Record<string, string> = {
  salary_cert: "Your employer (we give a template)", bank_stmt: "Your bank", tax_doc: "Tax office / Inland Revenue Office",
  reg_cert: "Company Registrar / municipality", land_record: "Land Revenue (Malpot) Office", ward_letter: "Ward office (we prepare the draft)",
  coop_record: "Dairy cooperative or buyer", rent_agreement: "You and your tenant", foreign_tax: "Foreign tax authority (for example IRS)",
  employer_letter: "Employer abroad (we give a template)", pension_cert: "Pension office", any_proof: "Whoever can confirm the income",
};
const JOB_TYPES = ["government_job", "private_job", "foreign_employment"];

/** 0) Proof-of-funds checklist: for every income the student entered, which papers to collect and from whom. */
export function proofChecklistDoc(app: FinancialApplication, calc: FinancialCalculation, rules: RuleSet) {
  const s = app.student;
  const body: (Paragraph | Table)[] = [
    p([t("PROOF OF FUNDS CHECKLIST", { b: true, size: 32 })], { align: AlignmentType.CENTER, after: 40 }),
    p([t(`Student: ${s.fullName || "………"}   |   Passport: ${s.passportNo || "………"}   |   ${s.university || "University"} – ${s.intake || "intake"}`, { size: 22 })], { align: AlignmentType.CENTER }),
    p([t("Collect these papers before you visit the ward office. Tick each box when you have it. This is a working guide by Recruitly Group, not an official embassy list — always confirm the current requirements.", { i: true, size: 20 })]),
  ];
  for (const m of app.family) {
    const srcs = app.income.filter((x) => x.memberId === m.id);
    if (!srcs.length) continue;
    body.push(p([t(`${title(m)} (${relLabel(m)})`, { b: true })], { before: 200 }));
    for (const src of srcs) {
      const c = calc.sources.find((x) => x.sourceId === src.id)!;
      body.push(p([t(`${rules.incomeCategories[src.type].label}${src.description ? ` – ${src.description}` : ""}: NPR ${fmt(c.annualNPR)} per year`, { size: 22 })], { after: 60 }));
      body.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
        new TableRow({ tableHeader: true, children: ["Done", "Document", "Who gives it", "Needed?"].map((h, i) => cell(h, [8, 44, 34, 14][i], { b: true })) }),
        ...rules.evidenceByType[src.type].map((d) => new TableRow({ children: [cell(src.evidence.includes(d.key) ? "[ X ]" : "[    ]", 8), cell(d.label, 44, { align: AlignmentType.LEFT }), cell(ISSUER[d.key] ?? "", 34, { align: AlignmentType.LEFT }), cell(d.required ? "Yes" : "If available", 14)] })),
      ] }));
      if (rules.incomeCategories[src.type].foreignEvidenceNeeded)
        body.push(p([t("Note: a Nepal ward office cannot verify foreign tax returns. Keep the foreign documents ready; the ward letter only records what was shown.", { i: true, size: 20 })], { before: 60 }));
    }
  }
  body.push(p([t("Also for every family: ward income letter (we prepare the draft), relationship letter with photos, citizenship copies. Then attestation by the Department of Consular Services (doc.nepalconsular.gov.np).", { size: 22 })], { before: 240 }));
  return doc(body);
}

/** Employer salary-certificate template: the employer fills the blanks and issues it on company letterhead. */
export function employerLetterDoc(app: FinancialApplication, calc: FinancialCalculation, sourceId: string) {
  const src = app.income.find((x) => x.id === sourceId)!;
  const m = app.family.find((f) => f.id === src.memberId)!;
  const c = calc.sources.find((x) => x.sourceId === sourceId)!;
  const monthly = src.mode === "monthly" ? src.amount : c.annualOriginal / 12;
  const row = (a: string, b: string) => new TableRow({ children: [cell(a, 40, { b: true, align: AlignmentType.LEFT }), cell(b, 60, { align: AlignmentType.LEFT })] });
  return doc([
    p([t("[ EMPLOYER LETTERHEAD — to be printed by the employer ]", { i: true, color: "7F7F7F" })], { align: AlignmentType.CENTER, after: 240 }),
    p([t("Date: ………………………")], { align: AlignmentType.RIGHT }),
    p([t("TO WHOM IT MAY CONCERN", { b: true, u: true })], { align: AlignmentType.CENTER }),
    p([t("Subject: "), t("EMPLOYMENT AND SALARY CERTIFICATE", { b: true, u: true })]),
    p([t("This is to certify that "), t(title(m), { b: true }), t(` is employed with ${src.description || "………………"} with the details below. This certificate is issued at the employee's request to support the student visa application of ${app.student.fullName || "………"} (child) to Italy.`)], { align: AlignmentType.JUSTIFIED }),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
      row("Employee name", m.fullName), row("Designation / position", "………………………"), row("Employed since (date)", "………………………"),
      row("Type of employment", "Permanent / Contract / Other: ………"), row(`Monthly salary (${src.currency})`, fmt(monthly)), row(`Annual salary (${src.currency})`, fmt(c.annualOriginal)),
    ] }),
    p("", { after: 200 }),
    p("The above information is true to the best of our records."),
    p("", { before: 360 }), p([t("………………………………………")], { align: AlignmentType.RIGHT, after: 0 }),
    p([t("Name, designation and company seal of authorised signatory")], { align: AlignmentType.RIGHT, after: 0 }),
    p([t("Employer contact: ………………………   Email: ………………………", { size: 22 })], { align: AlignmentType.RIGHT }),
  ]);
}

export interface GeneratedDoc { id: string; fileName: string; title: string; build: () => Promise<Blob>; }

export function listDocuments(app: FinancialApplication, calc: FinancialCalculation, rules: RuleSet): GeneratedDoc[] {
  const safe = (x: string) => (x || "student").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const base = safe(app.student.fullName);
  const out: GeneratedDoc[] = [
    { id: "checklist", title: "Proof of funds checklist (what to collect, from whom)", fileName: `${base}_Proof_of_Funds_Checklist.docx`, build: () => Packer.toBlob(proofChecklistDoc(app, calc, rules)) },
    { id: "income", title: "Verification of Annual Income Source (for the ward)", fileName: `${base}_Income_Source_Verification.docx`, build: () => Packer.toBlob(incomeVerificationDoc(app, calc, rules)) },
  ];
  app.income.filter((x) => x.mode === "items" && (x.items?.length ?? 0) > 0).forEach((x, i) => {
    const m = app.family.find((f) => f.id === x.memberId);
    out.push({ id: `item-${x.id}`, title: `${x.type === "dairy_livestock" ? "Dairy / livestock" : "Farm"} income statement – ${m?.fullName ?? ""}`, fileName: `${base}_${x.type}_${i + 1}_Income_Statement.docx`, build: () => Packer.toBlob(itemisedIncomeDoc(app, calc, x.id)) });
  });
  app.income.filter((x) => JOB_TYPES.includes(x.type) && x.mode !== "items").forEach((x, i) => {
    const m = app.family.find((f) => f.id === x.memberId);
    out.push({ id: `emp-${x.id}`, title: `Employer salary certificate template – ${m?.fullName ?? ""}`, fileName: `${base}_Employer_Salary_Certificate_${i + 1}.docx`, build: () => Packer.toBlob(employerLetterDoc(app, calc, x.id)) });
  });
  out.push({ id: "relationship", title: "Relationship Verification (with photo boxes)", fileName: `${base}_Relationship_Verification.docx`, build: () => Packer.toBlob(relationshipDoc(app)) });
  return out;
}
