// /employers/hire-in/slovenia/documents — free employer document generator for hiring a Nepali worker in Slovenia.
// PUBLIC, no sign-up. Runs entirely in the browser: no analytics on fields, no network calls with user data, nothing stored.
// Templates for review only. Not legal advice; the employer is responsible for the final text.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Download, Info, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { RULES } from "@/lib/employerDocs/rules";
import { hasErrors, validateAuthorisation, validateCardSignature, validateContract } from "@/lib/employerDocs/validate";
import type { AuthorisationInput, CardSignatureInput, ContractInput, Issue, Representative } from "@/lib/employerDocs/types";

const inputCls = "h-11 text-base sm:text-sm";
const download = (bytes: Uint8Array, name: string) => { const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" })); const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url); };
const slug = (s: string) => (s || "worker").replace(/[^\p{L}\p{N}]+/gu, "_").slice(0, 40);

const F = ({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) => (
  <div className="space-y-1"><Label htmlFor={id} className="text-sm">{label}</Label>{children}{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>
);
const Issues = ({ items }: { items: Issue[] }) => items.length === 0 ? (
  <p className="flex gap-2 text-sm text-green-800 bg-green-50 border border-green-200 rounded-md p-3"><CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />No problems found by the checks. This does not replace a legal review.</p>
) : (
  <ul className="space-y-2" aria-live="polite">{items.map((i, k) => (
    <li key={k} className={`flex gap-2 text-sm border rounded-md p-3 ${i.level === "error" ? "bg-red-50 border-red-200 text-red-900" : "bg-yellow-50 border-yellow-300 text-yellow-900"}`}>
      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><span><strong>{i.level === "error" ? "Fix: " : "Check: "}</strong>{i.messageEn}</span></li>))}</ul>
);

const EMPTY_CONTRACT: ContractInput = { employer: { name: "", address: "", registration: "", representative: "", representativeRole: "" }, worker: { fullName: "", birthDate: "", address: "", citizenship: "Nepal", passportNo: "" }, jobTitleSl: "", jobTitleEn: "", payGrade: "", duties: [""], workplace: "", startDate: "", endDate: "", probationMonths: 3, grossMonthlyEUR: 0, payDay: 10, weeklyHours: 40, collectiveAgreement: "", includePermitClause: true, signingPlace: "", signingDate: "", draftDeliveredDate: "", extraClausesSl: "", extraClausesEn: "" };
const EMPTY_REP: Representative = { name: "", organisation: "", position: "", phone: "", email: "" };
type Tab = "contract" | "auth" | "card";

export default function SloveniaEmployerDocuments() {
  useSEO({ title: "Slovenia Employer Documents: Contract Draft, Authorisation, Card Signature | Recruitly Group", description: "Free tool for Slovenian employers hiring from Nepal: bilingual fixed-term employment contract draft, worker authorisation letter and residence-card signature sheet as PDFs. Runs in your browser.", canonicalUrl: "https://www.recruitlygroup.com/employers/hire-in/slovenia/documents" });
  const [tab, setTab] = useState<Tab>("contract");
  const [c, setC] = useState<ContractInput>(EMPTY_CONTRACT);
  const [a, setA] = useState<AuthorisationInput>({ workerName: "", workerBirthDate: "", representatives: [{ ...EMPTY_REP }], includeTaxNumber: true, place: "", date: "" });
  const [s, setS] = useState<CardSignatureInput>({ surnameName: "", birthDate: "", citizenshipSl: "Nepal" });
  const [busy, setBusy] = useState(false);
  const cIssues = useMemo(() => validateContract(c), [c]); const aIssues = useMemo(() => validateAuthorisation(a), [a]); const sIssues = useMemo(() => validateCardSignature(s), [s]);
  const setE = (k: keyof ContractInput["employer"], v: string) => setC({ ...c, employer: { ...c.employer, [k]: v } });
  const setW = (k: keyof ContractInput["worker"], v: string) => setC({ ...c, worker: { ...c.worker, [k]: v } });
  const set = <K extends keyof ContractInput>(k: K, v: ContractInput[K]) => setC({ ...c, [k]: v });

  const make = async (kind: Tab) => {
    setBusy(true);
    try {
      const [{ loadFonts }, docs] = await Promise.all([import("@/lib/employerDocs/fonts.browser"), import("@/lib/employerDocs/documents")]);
      const fonts = await loadFonts();
      if (kind === "contract") download(await docs.buildContractPdf({ ...c, duties: c.duties.filter((d) => d.trim()) }, fonts), `Employment_contract_draft_${slug(c.worker.fullName)}.pdf`);
      if (kind === "auth") download(await docs.buildAuthorisationPdf(a, fonts), `Authorisation_${slug(a.workerName)}.pdf`);
      if (kind === "card") download(await docs.buildCardSignaturePdf(s, fonts), `Card_signature_sheet_${slug(s.surnameName)}.pdf`);
      toast.success("PDF created on your device. Nothing was uploaded.");
    } catch { toast.error("Could not create the PDF. Please try again."); } finally { setBusy(false); }
  };
  const Btn = ({ kind, issues }: { kind: Tab; issues: Issue[] }) => (
    <Button type="button" size="lg" className="w-full sm:w-auto" disabled={busy || hasErrors(issues)} onClick={() => make(kind)}>
      {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> : <Download className="w-4 h-4 mr-2" aria-hidden="true" />}Download PDF</Button>
  );
  const TABS: [Tab, string][] = [["contract", "1. Employment contract"], ["auth", "2. Worker authorisation"], ["card", "3. Card signature sheet"]];
  const wa = `https://wa.me/9779743208282?text=${encodeURIComponent("Hello Recruitly Group, I am a Slovenian employer and used your documents tool. I would like to discuss hiring workers from Nepal.")}`;

  return (
    <main className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground"><Link to="/employers/hire-in/slovenia" className="underline">Hire in Slovenia</Link> / <Link to="/employers/hire-in/slovenia/kit" className="underline">Employer kit</Link></p>
        <h1 className="text-2xl sm:text-3xl font-bold">Slovenia employer documents</h1>
        <p className="text-muted-foreground">Free templates for a Slovenian employer hiring a worker from Nepal: a bilingual fixed-term contract draft, the worker's letter of authorisation, and the signature sheet for the residence card. Everything is made on your device.</p>
      </header>
      <div role="note" className="flex gap-2 text-sm border rounded-md p-3 bg-blue-50 border-blue-200 text-blue-900"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><div className="space-y-1">
        <p><strong>Privacy.</strong> Nothing you type is sent to us or stored. Close the page and it is gone.</p>
        <p><strong>Templates for review, not legal advice.</strong> The employer is responsible for the final text. A contract with a foreign worker without a valid permit is void in Slovenia, and the signed contract must be in Slovenian. Have a lawyer or your own adviser check it. Pay and permit checks use 2026 figures (minimum wage EUR {RULES.minimumWageEUR.amount.toFixed(2)} gross, checked {RULES.minimumWageEUR.checked}).</p></div></div>

      <div role="tablist" aria-label="Documents" className="flex flex-col sm:flex-row gap-2">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`h-11 px-4 rounded-md border text-sm font-medium text-left ${tab === k ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"}`}>{l}</button>)}
      </div>

      {tab === "contract" && <section className="space-y-5" aria-label="Employment contract">
        <h2 className="text-xl font-semibold">Employment contract draft</h2>
        <fieldset className="space-y-3"><legend className="font-medium mb-1">Employer</legend>
          <F id="en" label="Company name"><Input id="en" className={inputCls} value={c.employer.name} onChange={(e) => setE("name", e.target.value)} /></F>
          <F id="ea" label="Company address"><Input id="ea" className={inputCls} value={c.employer.address} onChange={(e) => setE("address", e.target.value)} /></F>
          <div className="grid sm:grid-cols-2 gap-3"><F id="er" label="Registration number (optional)"><Input id="er" className={inputCls} value={c.employer.registration} onChange={(e) => setE("registration", e.target.value)} /></F>
            <F id="erp" label="Signatory name (optional)"><Input id="erp" className={inputCls} value={c.employer.representative} onChange={(e) => setE("representative", e.target.value)} /></F></div>
          <F id="erl" label="Signatory role, e.g. direktor (optional)"><Input id="erl" className={inputCls} value={c.employer.representativeRole} onChange={(e) => setE("representativeRole", e.target.value)} /></F></fieldset>
        <fieldset className="space-y-3"><legend className="font-medium mb-1">Worker</legend>
          <F id="wn" label="Full name, as in the passport"><Input id="wn" className={inputCls} value={c.worker.fullName} onChange={(e) => setW("fullName", e.target.value)} /></F>
          <div className="grid sm:grid-cols-2 gap-3"><F id="wb" label="Date of birth"><Input id="wb" type="date" className={inputCls} value={c.worker.birthDate} onChange={(e) => setW("birthDate", e.target.value)} /></F>
            <F id="wc" label="Citizenship"><Input id="wc" className={inputCls} value={c.worker.citizenship} onChange={(e) => setW("citizenship", e.target.value)} /></F></div>
          <F id="wa" label="Permanent address"><Input id="wa" className={inputCls} value={c.worker.address} onChange={(e) => setW("address", e.target.value)} /></F>
          <F id="wp" label="Passport number (optional)"><Input id="wp" className={inputCls} value={c.worker.passportNo} onChange={(e) => setW("passportNo", e.target.value)} /></F></fieldset>
        <fieldset className="space-y-3"><legend className="font-medium mb-1">Job and pay</legend>
          <div className="grid sm:grid-cols-2 gap-3"><F id="js" label="Job title in Slovenian"><Input id="js" className={inputCls} value={c.jobTitleSl} onChange={(e) => set("jobTitleSl", e.target.value)} /></F>
            <F id="je" label="Job title in English"><Input id="je" className={inputCls} value={c.jobTitleEn} onChange={(e) => set("jobTitleEn", e.target.value)} /></F></div>
          <F id="pg" label="Pay grade (optional)"><Input id="pg" className={inputCls} value={c.payGrade} onChange={(e) => set("payGrade", e.target.value)} /></F>
          <F id="wk" label="Place of work"><Input id="wk" className={inputCls} value={c.workplace} onChange={(e) => set("workplace", e.target.value)} /></F>
          <div className="space-y-2"><Label className="text-sm">Main duties</Label>
            {c.duties.map((d, i) => <div key={i} className="flex gap-2"><Input aria-label={`Duty ${i + 1}`} className={inputCls} value={d} onChange={(e) => set("duties", c.duties.map((x, j) => (j === i ? e.target.value : x)))} />
              <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" aria-label={`Remove duty ${i + 1}`} onClick={() => set("duties", c.duties.filter((_, j) => j !== i))}><Trash2 className="w-4 h-4" /></Button></div>)}
            <Button type="button" variant="outline" size="sm" onClick={() => set("duties", [...c.duties, ""])}><Plus className="w-4 h-4 mr-1" />Add duty</Button></div>
          <div className="grid sm:grid-cols-2 gap-3"><F id="sd" label="Start date"><Input id="sd" type="date" className={inputCls} value={c.startDate} onChange={(e) => set("startDate", e.target.value)} /></F>
            <F id="ed" label="End date (last day of the fixed term)"><Input id="ed" type="date" className={inputCls} value={c.endDate} onChange={(e) => set("endDate", e.target.value)} /></F></div>
          <div className="grid sm:grid-cols-2 gap-3"><F id="gp" label="Gross monthly pay (EUR)"><Input id="gp" type="number" inputMode="decimal" min={0} step="0.01" className={inputCls} value={c.grossMonthlyEUR || ""} onChange={(e) => set("grossMonthlyEUR", Number(e.target.value))} /></F>
            <F id="pd" label="Pay day of the month"><Input id="pd" type="number" inputMode="numeric" min={1} max={31} className={inputCls} value={c.payDay} onChange={(e) => set("payDay", Number(e.target.value))} /></F>
            <F id="pm" label="Probation (months)"><Input id="pm" type="number" inputMode="numeric" min={0} className={inputCls} value={c.probationMonths} onChange={(e) => set("probationMonths", Number(e.target.value))} /></F>
            <F id="wh" label="Weekly hours"><Input id="wh" type="number" inputMode="numeric" min={1} className={inputCls} value={c.weeklyHours} onChange={(e) => set("weeklyHours", Number(e.target.value))} /></F></div>
          <F id="ca" label="Collective agreement that applies" hint="Name it exactly, or write that none applies."><Input id="ca" className={inputCls} value={c.collectiveAgreement} onChange={(e) => set("collectiveAgreement", e.target.value)} /></F>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 h-4 w-4" checked={c.includePermitClause} onChange={(e) => set("includePermitClause", e.target.checked)} />Include the clause that the contract depends on the single permit</label></fieldset>
        <fieldset className="space-y-3"><legend className="font-medium mb-1">Signing</legend>
          <div className="grid sm:grid-cols-3 gap-3"><F id="sp" label="Place of signing"><Input id="sp" className={inputCls} value={c.signingPlace} onChange={(e) => set("signingPlace", e.target.value)} /></F>
            <F id="sg" label="Signing date"><Input id="sg" type="date" className={inputCls} value={c.signingDate} onChange={(e) => set("signingDate", e.target.value)} /></F>
            <F id="dd" label="Draft handed over on"><Input id="dd" type="date" className={inputCls} value={c.draftDeliveredDate} onChange={(e) => set("draftDeliveredDate", e.target.value)} /></F></div>
          <div className="grid sm:grid-cols-2 gap-3"><F id="x1" label="Extra clauses, Slovenian (optional)"><textarea id="x1" rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm" value={c.extraClausesSl} onChange={(e) => set("extraClausesSl", e.target.value)} /></F>
            <F id="x2" label="Extra clauses, English (optional)"><textarea id="x2" rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm" value={c.extraClausesEn} onChange={(e) => set("extraClausesEn", e.target.value)} /></F></div></fieldset>
        <Issues items={cIssues} /><Btn kind="contract" issues={cIssues} />
      </section>}

      {tab === "auth" && <section className="space-y-5" aria-label="Worker authorisation">
        <h2 className="text-xl font-semibold">Worker authorisation (pooblastilo)</h2>
        <p className="text-sm text-muted-foreground">The worker lets named people file the permit applications for them at the Employment Service and the Administrative Unit. The worker signs it personally.</p>
        <div className="grid sm:grid-cols-2 gap-3"><F id="an" label="Worker full name"><Input id="an" className={inputCls} value={a.workerName} onChange={(e) => setA({ ...a, workerName: e.target.value })} /></F>
          <F id="ab" label="Worker date of birth"><Input id="ab" type="date" className={inputCls} value={a.workerBirthDate} onChange={(e) => setA({ ...a, workerBirthDate: e.target.value })} /></F></div>
        {a.representatives.map((r, i) => <fieldset key={i} className="space-y-2 border rounded-md p-3"><legend className="text-sm font-medium px-1">Authorised person {i + 1}</legend>
          {(["name", "organisation", "position", "phone", "email"] as const).map((k) => <Input key={k} aria-label={`${k} of person ${i + 1}`} placeholder={k[0].toUpperCase() + k.slice(1)} className={inputCls} value={r[k]} onChange={(e) => setA({ ...a, representatives: a.representatives.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)) })} />)}
          {a.representatives.length > 1 && <Button type="button" variant="outline" size="sm" onClick={() => setA({ ...a, representatives: a.representatives.filter((_, j) => j !== i) })}><Trash2 className="w-4 h-4 mr-1" />Remove</Button>}</fieldset>)}
        <Button type="button" variant="outline" size="sm" onClick={() => setA({ ...a, representatives: [...a.representatives, { ...EMPTY_REP }] })}><Plus className="w-4 h-4 mr-1" />Add another person</Button>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 h-4 w-4" checked={a.includeTaxNumber} onChange={(e) => setA({ ...a, includeTaxNumber: e.target.checked })} />Also authorise obtaining the tax number from FURS</label>
        <div className="grid sm:grid-cols-2 gap-3"><F id="ap" label="Place"><Input id="ap" className={inputCls} value={a.place} onChange={(e) => setA({ ...a, place: e.target.value })} /></F>
          <F id="ad" label="Date"><Input id="ad" type="date" className={inputCls} value={a.date} onChange={(e) => setA({ ...a, date: e.target.value })} /></F></div>
        <Issues items={aIssues} /><Btn kind="auth" issues={aIssues} />
      </section>}

      {tab === "card" && <section className="space-y-5" aria-label="Card signature sheet">
        <h2 className="text-xl font-semibold">Residence card signature sheet</h2>
        <p className="text-sm text-muted-foreground">A page with a boxed area where the worker signs for the permit card. Check the administrative unit's box size and layout before printing.</p>
        <F id="sn" label="Surname and name, as in the passport"><Input id="sn" className={inputCls} value={s.surnameName} onChange={(e) => setS({ ...s, surnameName: e.target.value })} /></F>
        <div className="grid sm:grid-cols-2 gap-3"><F id="sb" label="Date of birth"><Input id="sb" type="date" className={inputCls} value={s.birthDate} onChange={(e) => setS({ ...s, birthDate: e.target.value })} /></F>
          <F id="sc" label="Citizenship"><Input id="sc" className={inputCls} value={s.citizenshipSl} onChange={(e) => setS({ ...s, citizenshipSl: e.target.value })} /></F></div>
        <Issues items={sIssues} /><Btn kind="card" issues={sIssues} />
      </section>}

      <aside className="border rounded-md p-4 space-y-2 bg-muted/40">
        <h2 className="font-semibold">Need workers from Nepal?</h2>
        <p className="text-sm text-muted-foreground">Recruitly Group sources, screens and trade-tests candidates in Nepal and prepares their files. You keep control of the contract and the permit application. Read the <Link to="/employers/hire-in/slovenia/kit" className="underline">Slovenia employer kit</Link> first.</p>
        <Button asChild><a href={wa} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a></Button>
        <p className="text-xs text-muted-foreground">{SITE.name}. Templates last reviewed 20 December 2026.</p>
      </aside>
    </main>
  );
}
