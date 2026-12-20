// Builds the three Slovenia employer documents as PDFs. Original wording, Slovenian first with an English reading copy beneath.
import { rgb } from "pdf-lib";
// These are templates for review: the employer remains responsible, and the signed contract must be in Slovenian.
import { Writer } from "./pdf";
import type { AuthorisationInput, CardSignatureInput, ContractInput, FontBytes } from "./types";

export const fmtDate = (iso: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); return m ? `${m[3]}.${m[2]}.${m[1]}` : iso; };
const eur = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const FOOT = "Predloga za pregled / Template for review. Recruitly Group, recruitlygroup.com";

export async function buildContractPdf(c: ContractInput, fonts: FontBytes): Promise<Uint8Array> {
  const w = await Writer.create(fonts, "Employment contract draft (fixed term)", FOOT);
  const E = c.employer, W = c.worker;
  w.text("OSNUTEK / DRAFT", { size: 9, grey: true, after: 2 });
  w.text("POGODBA O ZAPOSLITVI ZA DOLOČEN ČAS", { size: 15, bold: true, after: 1 });
  w.text("Employment contract for a fixed term", { size: 11, grey: true, after: 8 });
  w.rule();
  w.pair(`Delodajalec: ${E.name}, ${E.address}${E.registration ? `, matična številka ${E.registration}` : ""}${E.representative ? `, ki ga zastopa ${E.representative}${E.representativeRole ? ` (${E.representativeRole})` : ""}` : ""} (v nadaljevanju delodajalec).`,
    `Employer: ${E.name}, ${E.address}${E.registration ? `, registration number ${E.registration}` : ""}${E.representative ? `, represented by ${E.representative}${E.representativeRole ? ` (${E.representativeRole})` : ""}` : ""} (the employer).`);
  w.pair(`Delavec: ${W.fullName}, rojen/a ${fmtDate(W.birthDate)}, državljan/ka ${W.citizenship}, stalno prebivališče: ${W.address}${W.passportNo ? `, št. potnega lista ${W.passportNo}` : ""} (v nadaljevanju delavec).`,
    `Worker: ${W.fullName}, born ${fmtDate(W.birthDate)}, citizen of ${W.citizenship}, permanent address: ${W.address}${W.passportNo ? `, passport no. ${W.passportNo}` : ""} (the worker).`);
  w.text("Pogodbeni stranki se dogovorita, kot sledi. / The parties agree as follows.", { size: 10, after: 8 });

  let n = 0; const art = (sl: string, en: string) => { n++; w.ensure(60); w.text(`${n}. člen / Article ${n}`, { bold: true, after: 2 }); w.pair(sl, en); };
  const months = Math.max(0, Math.round((Date.parse(c.endDate) - Date.parse(c.startDate)) / 86400000 / 30.44));
  art(`Delavec opravlja delo na delovnem mestu: ${c.jobTitleSl}${c.payGrade ? ` (${c.payGrade})` : ""}.`, `The worker is employed as: ${c.jobTitleEn}${c.payGrade ? ` (${c.payGrade})` : ""}.`);
  const duties = c.duties.map((d) => d.trim()).filter(Boolean);
  if (duties.length) art(`Delo obsega predvsem: ${duties.join("; ")}. Delodajalec lahko delavcu naloži tudi druga dela, ki ustrezajo njegovi izobrazbi in znanju, v skladu z zakonom.`, `The work mainly includes: ${duties.join("; ")}. The employer may also assign other work that matches the worker's qualifications and skills, as the law allows.`);
  art(`Delavec dela v kraju: ${c.workplace}.`, `The place of work is: ${c.workplace}.`);
  art(`Pogodba se sklepa za določen čas, od ${fmtDate(c.startDate)} do vključno ${fmtDate(c.endDate)} (približno ${months} mesecev). Delavec začne delo dne ${fmtDate(c.startDate)}. Razlog za določen čas: zaposlitev tujca na podlagi enotnega dovoljenja za določen čas.`,
    `This is a fixed-term contract from ${fmtDate(c.startDate)} up to and including ${fmtDate(c.endDate)} (about ${months} months). The worker starts on ${fmtDate(c.startDate)}. Reason for the fixed term: employment of a foreign national under a single permit issued for a fixed period.`);
  art(c.probationMonths > 0 ? `Dogovorjeno je poskusno delo v trajanju ${c.probationMonths} mesecev.` : "Poskusno delo ni dogovorjeno.", c.probationMonths > 0 ? `A probation period of ${c.probationMonths} months is agreed.` : "No probation period is agreed.");
  art(`Redni delovni čas je ${c.weeklyHours} ur na teden. Razporeditev delovnega časa določi delodajalec v skladu z zakonom in kolektivno pogodbo.`, `Regular working time is ${c.weeklyHours} hours per week. The employer sets the schedule in line with the law and the collective agreement.`);
  art(`Osnovna plača znaša ${eur(c.grossMonthlyEUR)} EUR bruto na mesec. Plača se izplača do ${c.payDay}. dne v mesecu za pretekli mesec, na račun delavca. Delodajalec delavcu izroči obračun plače.`,
    `The base pay is EUR ${eur(c.grossMonthlyEUR)} gross per month. It is paid by the ${c.payDay}th day of the following month into the worker's bank account. The employer gives the worker a pay statement.`);
  art("Delavec ima pravico do letnega dopusta, odmorov, počitkov in nadomestil v skladu z zakonom in kolektivno pogodbo. Odpovedni roki in razlogi za odpoved se določijo po zakonu.", "The worker is entitled to annual leave, breaks, rest periods and allowances under the law and the collective agreement. Notice periods and grounds for termination follow the law.");
  art(c.collectiveAgreement.trim() ? `Za delovno razmerje velja: ${c.collectiveAgreement}.` : "Delodajalec delavca pisno seznani, katera kolektivna pogodba velja zanj.", c.collectiveAgreement.trim() ? `The following applies to this employment: ${c.collectiveAgreement}.` : "The employer will tell the worker in writing which collective agreement applies.");
  if (c.includePermitClause) art("Pogodba je sklenjena pod pogojem, da delavec pridobi enotno dovoljenje za prebivanje in delo. Delodajalec poskrbi za pravočasno prijavo delavca v socialna zavarovanja. Če dovoljenje ni izdano, delo ne sme biti začeto.", "This contract depends on the worker obtaining a single residence and work permit. The employer registers the worker for social insurance on time. If the permit is not issued, work must not begin.");
  if (c.extraClausesSl?.trim() || c.extraClausesEn?.trim()) art(c.extraClausesSl?.trim() || "—", c.extraClausesEn?.trim() || "—");
  art("Pogodba je sestavljena v dveh izvodih, od katerih vsaka stranka prejme enega. Za razlago velja slovensko besedilo. Pisni osnutek pogodbe je bil delavcu izročen dne " + fmtDate(c.draftDeliveredDate) + ".", "The contract is made in two copies, one for each party. The Slovenian text prevails. The written draft was handed to the worker on " + fmtDate(c.draftDeliveredDate) + ".");
  w.gap(6); w.pair(`Kraj in datum podpisa: ${c.signingPlace}, ${fmtDate(c.signingDate)}.`, `Place and date of signing: ${c.signingPlace}, ${fmtDate(c.signingDate)}.`);
  w.ensure(70); w.gap(26); const y = w.M, x2 = y + 270;
  w.signature("Delodajalec / Employer", E.representative ?? E.name, y); w.signature("Delavec / Worker", W.fullName, x2, 190);
  w.gap(44); w.text("Predloga ni pravni nasvet. Pred podpisom naj besedilo pregleda odvetnik ali svetovalec delodajalca. / This template is not legal advice. Have a lawyer or your own adviser review it before signing.", { size: 8.5, grey: true });
  return w.save();
}

export async function buildAuthorisationPdf(a: AuthorisationInput, fonts: FontBytes): Promise<Uint8Array> {
  const w = await Writer.create(fonts, "Authorisation (pooblastilo)", FOOT);
  w.text("POOBLASTILO", { size: 16, bold: true, after: 1 }); w.text("Authorisation", { size: 11, grey: true, after: 8 }); w.rule();
  const reps = a.representatives.filter((r) => r.name.trim());
  w.pair(`Podpisani/a ${a.workerName}, rojen/a ${fmtDate(a.workerBirthDate)} (pooblastitelj), pooblaščam naslednje osebe${reps.length ? "" : ""}:`, `I, the undersigned ${a.workerName}, born ${fmtDate(a.workerBirthDate)} (the principal), authorise the following persons:`);
  for (const r of reps) w.text(`• ${r.name}, ${r.position ? r.position + ", " : ""}${r.organisation}${r.phone ? `, tel. ${r.phone}` : ""}${r.email ? `, ${r.email}` : ""}`, { indent: 10, after: 2 });
  w.gap(6);
  w.pair("da v mojem imenu vložijo vloge in opravijo vsa potrebna dejanja pri Zavodu Republike Slovenije za zaposlovanje in pri upravni enoti v postopku pridobitve enotnega dovoljenja za prebivanje in delo; da prejemajo dokumente in odločbe; ter da vlogo umaknejo ali prekličejo.", "to file applications on my behalf and take all necessary steps at the Employment Service of Slovenia and the Administrative Unit in the procedure for a single residence and work permit; to receive documents and decisions; and to withdraw or cancel the application.");
  if (a.includeTaxNumber) w.pair("Pooblastilo velja tudi za pridobitev davčne številke pri Finančni upravi Republike Slovenije (FURS).", "This authorisation also covers obtaining my tax number from the Financial Administration of Slovenia (FURS).");
  w.pair("Pooblastilo velja do preklica ali do zaključka postopka.", "The authorisation is valid until revoked or until the procedure ends.");
  w.gap(6); w.pair(`Kraj in datum: ${a.place}, ${fmtDate(a.date)}`, `Place and date: ${a.place}, ${fmtDate(a.date)}`);
  w.gap(34); w.signature("Podpis pooblastitelja / Signature of principal", a.workerName, w.M, 260);
  w.gap(50); w.text("Delavec naj pooblastilo podpiše sam. Če ga pošlje iz tujine, vprašajte pristojni organ, ali zahteva overitev. / The worker signs this personally. If it is sent from abroad, ask the authority whether certification is required.", { size: 8.5, grey: true });
  return w.save();
}

export async function buildCardSignaturePdf(c: CardSignatureInput, fonts: FontBytes): Promise<Uint8Array> {
  const w = await Writer.create(fonts, "Official signature for the residence permit card", FOOT);
  w.text("URADNI PODPIS ZA KARTICO", { size: 16, bold: true, after: 1 }); w.text("Official signature for the permit card", { size: 11, grey: true, after: 10 }); w.rule();
  w.pair(`Priimek in ime / Surname and name: ${c.surnameName}`, ""); w.pair(`Datum rojstva / Date of birth: ${fmtDate(c.birthDate)}`, "");
  if (c.citizenshipSl.trim()) w.pair(`Državljanstvo / Citizenship: ${c.citizenshipSl}`, "");
  w.gap(10); w.text("Podpišite v okvir z modrim ali črnim kemičnim svinčnikom. Podpis naj ne sega izven okvirja. / Sign inside the box with a blue or black pen. The signature must not leave the box.", { size: 10 });
  w.gap(8); const top = w.y, h = 110; w.page.drawRectangle({ x: w.M, y: top - h, width: w.width, height: h, borderWidth: 1.2, borderColor: rgb(0.1, 0.1, 0.15) });
  w.y = top - h - 14; w.text("Pred tiskanjem preverite zahteve upravne enote glede velikosti in oblike podpisnega polja. / Before printing, check the administrative unit's requirements for the signature box size and layout.", { size: 8.5, grey: true });
  return w.save();
}
