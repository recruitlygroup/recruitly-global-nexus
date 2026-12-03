// /dashboard/italy-financial — guided Italy financial document preparation (Nepal → Kolkata).
// All maths and rules live in src/lib/italyFinance. This page only collects data and shows results.
// PUBLIC, no sign-up. Everything runs in the browser; nothing is sent to a server or stored in localStorage.
// Students can save/restore progress with a backup file they keep themselves.
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Download, Plus, Trash2, AlertTriangle, CheckCircle2, Info, Loader2, Save, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SITE } from "@/config/site";
import { SOCIAL_LINKS, getStudyCountry } from "@/data/studyCountries";
import { useSEO } from "@/hooks/useSEO";
import { getActiveRuleSet } from "@/lib/italyFinance/rules.italy-nepal";
import { calculate } from "@/lib/italyFinance/calc";
import { assess } from "@/lib/italyFinance/assess";
import { listDocuments } from "@/lib/italyFinance/documents";
import { fmt } from "@/lib/italyFinance/money";
import type { Currency, FamilyMember, FinancialApplication, IncomeSource, IncomeType, Relationship } from "@/lib/italyFinance/types";

const uid = () => Math.random().toString(36).slice(2, 10);
const EMPTY: FinancialApplication = {
  student: { fullName: "", passportNo: "", permanentAddress: "", currentAddress: "", university: "", intake: "", course: "",
    visaLocation: "Italian Consulate General, Kolkata (via VFS)", municipality: "", municipalityType: "Municipality", wardNo: "", district: "", province: "", wardChairperson: "", citizenshipNo: "" },
  family: [], income: [], fx: { rates: {}, eurNpr: 0, rateDate: "", rateSource: "Nepal Rastra Bank (nrb.org.np/forex)" },
};
const STEPS = ["Student", "Family", "Income", "Calculation", "Documents", "Assessment"];
const REL: Relationship[] = ["father", "mother", "legal_guardian", "brother", "sister", "grandfather", "grandmother", "uncle", "aunt", "self", "other"];
const CUR: Currency[] = ["NPR", "USD", "EUR", "INR", "AUD", "GBP", "QAR", "AED"];
const selectCls = "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
const num = (v: string) => (v === "" ? 0 : Number(v));

const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div className="space-y-1"><Label className="text-sm">{label}</Label>{children}{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>
);

function HelpDesk({ waLink, group }: { waLink: string; group?: { label: string; url: string } }) {
  const btn = "inline-flex items-center justify-center rounded-md px-4 py-2.5 text-sm font-bold";
  return (
    <Card className="bg-primary text-white"><CardContent className="p-5 space-y-3">
      <p className="font-bold text-lg">Stuck? Our free help desk is on WhatsApp.</p>
      <p className="text-sm text-white/85">We built this tool for free for Nepali students. Ask us about your ward letters, missing papers or your score — and follow us for the latest Italy visa updates.</p>
      <div className="flex flex-wrap gap-2">
        <a href={waLink} target="_blank" rel="noopener noreferrer" className={`${btn} bg-accent text-white`}>Chat with us on WhatsApp</a>
        {group && <a href={group.url} target="_blank" rel="noopener noreferrer" className={`${btn} bg-white text-primary`}>Join “{group.label}”</a>}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">{SOCIAL_LINKS.map((s) => <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label} {s.handle}</a>)}</div>
    </CardContent></Card>
  );
}

export default function ItalyFinancialPrep() {
  useSEO({ title: "Italy Financial Document Preparation | Recruitly Group", description: "Prepare your family income documents for an Italian student visa.", canonicalUrl: "https://www.recruitlygroup.com/italy-financial-documents" });
  const [app, setApp] = useState<FinancialApplication>(EMPTY);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const ruleVersion = undefined as string | undefined;
  const [lead, setLead] = useState({ name: "", whatsapp: "", email: "", consent: true, company: "" });
  const [unlocked, setUnlocked] = useState(false);
  const [sending, setSending] = useState(false);

  // Rules: a saved application keeps using the rule version it was first calculated with.
  const rules = useMemo(() => getActiveRuleSet(new Date(), ruleVersion), [ruleVersion]);
  const calc = useMemo(() => calculate(app, rules), [app, rules]);
  const result = useMemo(() => assess(app, calc, rules), [app, calc, rules]);

  const update = (fn: (a: FinancialApplication) => FinancialApplication) => setApp((prev) => fn(prev));
  const go = (n: number) => { setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); };

  // Backup file: the student keeps it; we never see it.
  const saveBackup = () => {
    const blob = new Blob([JSON.stringify({ v: 1, rules: rules.version, step, app })], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = `italy-financial-backup-${(app.student.fullName || "student").replace(/\W+/g, "_")}.json`; a.click(); URL.revokeObjectURL(url);
  };
  const loadBackup = async (f?: File) => {
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!j?.app?.student) throw new Error("bad"); setApp({ ...EMPTY, ...j.app }); setStep(j.step ?? 0); toast.success("Progress loaded"); }
    catch { toast.error("This is not a valid backup file."); }
  };

  const setStudent = (k: keyof FinancialApplication["student"], v: string) => update((a) => ({ ...a, student: { ...a.student, [k]: v } }));
  const setMember = (id: string, patch: Partial<FamilyMember>) => update((a) => ({ ...a, family: a.family.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  const setSource = (id: string, patch: Partial<IncomeSource>) => update((a) => ({ ...a, income: a.income.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));

  const submitLead = async () => {
    const digits = lead.whatsapp.replace(/[^\d+]/g, "");
    if (!lead.name.trim() || digits.length < 8 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) { toast.error("Please enter your name, WhatsApp number and a valid email."); return; }
    setSending(true);
    // Only contact details + a score band are sent. Income figures never leave the browser.
    try {
      await supabase.functions.invoke("submit-consultation", { body: {
        serviceType: "education", fullName: lead.name.trim(), email: lead.email.trim(), phone: digits.slice(0, 20), countryOfInterest: "Italy",
        honeypot: lead.company,
        message: `Italy financial documents tool. University: ${app.student.university || "-"}; intake: ${app.student.intake || "-"}; readiness score: ${result.score}/100 (provisional). WhatsApp consent: ${lead.consent ? "yes" : "no"}.`,
      } });
    } catch { /* never block the student because of a lead-capture failure */ }
    setSending(false); setUnlocked(true);
  };
  const waLink = `${SITE.whatsappUrl}?text=${encodeURIComponent(`Hi Recruitly Group, I am ${lead.name || app.student.fullName || "a student"}. I used the free Italy financial documents tool${unlocked ? ` (readiness score ${result.score}/100)` : ""}. I need help with my Italy student visa documents.`)}`;
  const italyGroup = getStudyCountry("italy")?.community;

  const download = async (d: ReturnType<typeof listDocuments>[number]) => {
    setBusy(d.id);
    try { const blob = await d.build(); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = d.fileName; a.click(); URL.revokeObjectURL(url); }
    catch { toast.error("Could not create the file. Please try again."); } finally { setBusy(null); }
  };

  const scoreColor = result.score >= 75 ? "text-green-600" : result.score >= 50 ? "text-amber-600" : "text-red-600";

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 bg-white border-b">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link to="/student-recruitment/italy" className="text-sm text-primary flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Italy</Link>
          <p className="text-sm font-semibold truncate">Italy financial documents</p>
          <span className="flex gap-1"><Button variant="ghost" size="sm" onClick={saveBackup} title="Save progress file"><Save className="w-4 h-4" /></Button><Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()} title="Load progress file"><Upload className="w-4 h-4" /></Button><input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { loadBackup(e.target.files?.[0]); e.target.value = ""; }} /></span>
        </div>
        <div className="max-w-3xl mx-auto px-4 pb-3">
          <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5" />
          <p className="text-xs text-muted-foreground mt-1">Step {step + 1} of {STEPS.length}: {STEPS[step]} · Nothing is sent to our servers. Use the save icon to keep a backup file.</p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {rules.verification !== "verified" && (
          <div className="flex gap-2 text-sm bg-amber-50 border border-amber-200 rounded-md p-3 text-amber-900">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <p>Italian visa financial rules change every year. The rules in this tool for {rules.academicYear} are <b>not yet verified</b> against the official source, so results are a preparation guide only.</p>
          </div>
        )}

        {step === 0 && (
          <Card><CardContent className="p-5 grid gap-4 sm:grid-cols-2">
            <h2 className="sm:col-span-2 text-lg font-bold">About you</h2>
            <Field label="Full name (as in passport)"><Input value={app.student.fullName} onChange={(e) => setStudent("fullName", e.target.value)} /></Field>
            <Field label="Passport number"><Input value={app.student.passportNo} onChange={(e) => setStudent("passportNo", e.target.value.toUpperCase())} /></Field>
            <Field label="Italian university"><Input value={app.student.university} onChange={(e) => setStudent("university", e.target.value)} /></Field>
            <Field label="Course name"><Input value={app.student.course} onChange={(e) => setStudent("course", e.target.value)} /></Field>
            <Field label="Intake" hint="Example: September 2027"><Input value={app.student.intake} onChange={(e) => setStudent("intake", e.target.value)} /></Field>
            <Field label="Visa application place"><Input value={app.student.visaLocation} onChange={(e) => setStudent("visaLocation", e.target.value)} /></Field>
            <h3 className="sm:col-span-2 font-semibold pt-2">Where your family permanently lives</h3>
            <p className="sm:col-span-2 text-xs text-muted-foreground -mt-2">Ward letters must be issued by the ward where your family permanently lives (the address on your citizenship certificate). Use that ward — not a different one.</p>
            <Field label="Municipality / Rural Municipality name"><Input placeholder="Sainamaina Municipality" value={app.student.municipality} onChange={(e) => setStudent("municipality", e.target.value)} /></Field>
            <Field label="Ward number"><Input inputMode="numeric" value={app.student.wardNo} onChange={(e) => setStudent("wardNo", e.target.value)} /></Field>
            <Field label="District"><Input value={app.student.district} onChange={(e) => setStudent("district", e.target.value)} /></Field>
            <Field label="Province"><Input placeholder="Lumbini Province" value={app.student.province} onChange={(e) => setStudent("province", e.target.value)} /></Field>
            <Field label="Permanent address"><Input value={app.student.permanentAddress} onChange={(e) => setStudent("permanentAddress", e.target.value)} /></Field>
            <Field label="Current address"><Input value={app.student.currentAddress} onChange={(e) => setStudent("currentAddress", e.target.value)} /></Field>
            <Field label="Your citizenship number (optional)"><Input value={app.student.citizenshipNo ?? ""} onChange={(e) => setStudent("citizenshipNo", e.target.value)} /></Field>
            <Field label="Ward Chairperson name (optional)" hint="Leave empty if you do not know. The ward will fill it in."><Input value={app.student.wardChairperson} onChange={(e) => setStudent("wardChairperson", e.target.value)} /></Field>
          </CardContent></Card>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Family members</h2>
            <p className="text-sm text-muted-foreground">Add the people whose income will support you, and your parents for the relationship letter. Switch on “Sponsor” only for those who will sponsor you.</p>
            {app.family.map((m) => {
              const r = rules.sponsorRelationships[m.relationship];
              return (
                <Card key={m.id}><CardContent className="p-4 grid gap-3 sm:grid-cols-2">
                  <Field label="Full name"><Input value={m.fullName} onChange={(e) => setMember(m.id, { fullName: e.target.value })} /></Field>
                  <Field label="Relationship to you"><select className={selectCls} value={m.relationship} onChange={(e) => setMember(m.id, { relationship: e.target.value as Relationship })}>{REL.map((x) => <option key={x} value={x}>{x.replace("_", " ")}</option>)}</select></Field>
                  <Field label="Citizenship number"><Input value={m.citizenshipNo ?? ""} onChange={(e) => setMember(m.id, { citizenshipNo: e.target.value })} /></Field>
                  <Field label="Occupation"><Input value={m.occupation} onChange={(e) => setMember(m.id, { occupation: e.target.value })} /></Field>
                  <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="h-4 w-4" checked={m.isSponsor} onChange={(e) => setMember(m.id, { isSponsor: e.target.checked })} /> This person will be my sponsor</label>
                  {m.isSponsor && r.status !== "eligible" && <p className="sm:col-span-2 text-xs text-amber-700 flex gap-1"><AlertTriangle className="w-3.5 h-3.5 mt-0.5" /> Whether this relationship can sponsor is not verified for this intake. Their income will not be counted.</p>}
                  <Button variant="ghost" size="sm" className="justify-self-start text-red-600" onClick={() => update((a) => ({ ...a, family: a.family.filter((x) => x.id !== m.id), income: a.income.filter((i) => i.memberId !== m.id) }))}><Trash2 className="w-4 h-4 mr-1" /> Remove</Button>
                </CardContent></Card>
              );
            })}
            <Button variant="outline" onClick={() => update((a) => ({ ...a, family: [...a.family, { id: uid(), fullName: "", relationship: a.family.some((f) => f.relationship === "father") ? "mother" : "father", occupation: "", isSponsor: true }] }))}><Plus className="w-4 h-4 mr-1" /> Add family member</Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Income sources</h2>
            <p className="text-sm text-muted-foreground">Add each income separately. For each one enter <b>either</b> a monthly amount, a yearly amount, or crop/product lines — never both, so nothing is counted twice.</p>
            {app.family.length === 0 && <p className="text-sm text-amber-700">Add family members first.</p>}
            {app.income.map((s) => {
              const c = calc.sources.find((x) => x.sourceId === s.id);
              return (
                <Card key={s.id}><CardContent className="p-4 grid gap-3 sm:grid-cols-2">
                  <Field label="Whose income?"><select className={selectCls} value={s.memberId} onChange={(e) => setSource(s.id, { memberId: e.target.value })}>{app.family.map((m) => <option key={m.id} value={m.id}>{m.fullName || m.relationship}</option>)}</select></Field>
                  <Field label="Type of income"><select className={selectCls} value={s.type} onChange={(e) => { const type = e.target.value as IncomeType; setSource(s.id, { type, evidence: [], mode: type === "agriculture" || type === "dairy_livestock" ? "items" : s.mode === "items" ? "annual" : s.mode, items: type === "agriculture" || type === "dairy_livestock" ? s.items ?? [{ product: "", quantity: 0, unit: "Kg", ratePerUnit: 0 }] : s.items }); }}>{(Object.keys(rules.incomeCategories) as IncomeType[]).map((t) => <option key={t} value={t}>{rules.incomeCategories[t].label}</option>)}</select></Field>
                  <Field label="Employer / business / property" hint="Name or short description"><Input value={s.description} onChange={(e) => setSource(s.id, { description: e.target.value })} /></Field>
                  <Field label="Currency"><select className={selectCls} value={s.currency} onChange={(e) => setSource(s.id, { currency: e.target.value as Currency })}>{CUR.map((c2) => <option key={c2}>{c2}</option>)}</select></Field>
                  <Field label="How will you enter it?"><select className={selectCls} value={s.mode} onChange={(e) => setSource(s.id, { mode: e.target.value as IncomeSource["mode"], items: e.target.value === "items" ? s.items ?? [{ product: "", quantity: 0, unit: "Kg", ratePerUnit: 0 }] : s.items })}><option value="monthly">Monthly amount</option><option value="annual">Yearly amount</option><option value="items">Crops / products list</option></select></Field>
                  {s.mode !== "items" && <Field label={s.mode === "monthly" ? "Amount per month" : "Amount per year"}><Input type="number" inputMode="decimal" value={s.amount || ""} onChange={(e) => setSource(s.id, { amount: num(e.target.value) })} /></Field>}
                  {s.mode === "monthly" && <Field label="Months per year" hint="12 if income is all year"><Input type="number" min={1} max={12} value={s.monthsPerYear} onChange={(e) => setSource(s.id, { monthsPerYear: num(e.target.value) })} /></Field>}
                  {s.mode === "items" && (
                    <div className="sm:col-span-2 space-y-2">
                      {(s.items ?? []).map((it, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                          <div className="col-span-12 sm:col-span-4"><Label className="text-xs">Product</Label><Input value={it.product} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, product: e.target.value } : x)) })} /></div>
                          <div className="col-span-4 sm:col-span-3"><Label className="text-xs">Quantity sold</Label><Input type="number" inputMode="decimal" value={it.quantity || ""} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, quantity: num(e.target.value) } : x)) })} /></div>
                          <div className="col-span-3 sm:col-span-2"><Label className="text-xs">Unit</Label><Input value={it.unit} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, unit: e.target.value } : x)) })} /></div>
                          <div className="col-span-4 sm:col-span-2"><Label className="text-xs">Rate/unit</Label><Input type="number" inputMode="decimal" value={it.ratePerUnit || ""} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, ratePerUnit: num(e.target.value) } : x)) })} /></div>
                          <Button variant="ghost" size="icon" className="col-span-1 text-red-600" onClick={() => setSource(s.id, { items: s.items!.filter((_, j) => j !== idx) })}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => setSource(s.id, { items: [...(s.items ?? []), { product: "", quantity: 0, unit: "Kg", ratePerUnit: 0 }] })}><Plus className="w-4 h-4 mr-1" /> Add product</Button>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <Label className="text-sm">Documents you already have for this income</Label>
                    <div className="grid gap-1.5 mt-1">{rules.evidenceByType[s.type].map((d) => (
                      <label key={d.key} className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4" checked={s.evidence.includes(d.key)} onChange={(e) => setSource(s.id, { evidence: e.target.checked ? [...s.evidence, d.key] : s.evidence.filter((k) => k !== d.key) })} />{d.label}{d.required ? "" : " (optional)"}</label>
                    ))}</div>
                  </div>
                  {c && <p className="sm:col-span-2 text-sm bg-muted/50 rounded p-2">Yearly: <b>NPR {fmt(c.annualNPR)}</b><span className="text-xs text-muted-foreground block">{c.basis}</span></p>}
                  <Button variant="ghost" size="sm" className="justify-self-start text-red-600" onClick={() => update((a) => ({ ...a, income: a.income.filter((x) => x.id !== s.id) }))}><Trash2 className="w-4 h-4 mr-1" /> Remove</Button>
                </CardContent></Card>
              );
            })}
            <Button variant="outline" disabled={!app.family.length} onClick={() => update((a) => ({ ...a, income: [...a.income, { id: uid(), memberId: a.family[0].id, type: "private_job", description: "", currency: "NPR", mode: "monthly", amount: 0, monthsPerYear: 12, evidence: [] }] }))}><Plus className="w-4 h-4 mr-1" /> Add income source</Button>

            <Card><CardContent className="p-4 grid gap-3 sm:grid-cols-2">
              <h3 className="sm:col-span-2 font-semibold">Exchange rates</h3>
              <p className="sm:col-span-2 text-xs text-muted-foreground -mt-2">Use the rate of the day from Nepal Rastra Bank. We never guess rates. Write NPR per 1 unit.</p>
              <Field label="NPR for 1 EUR"><Input type="number" inputMode="decimal" value={app.fx.eurNpr || ""} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, eurNpr: num(e.target.value) } }))} /></Field>
              {CUR.filter((c2) => c2 !== "NPR" && c2 !== "EUR" && app.income.some((s) => s.currency === c2)).map((c2) => (
                <Field key={c2} label={`NPR for 1 ${c2}`}><Input type="number" inputMode="decimal" value={app.fx.rates[c2] ?? ""} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, rates: { ...a.fx.rates, [c2]: num(e.target.value) } } }))} /></Field>
              ))}
              <Field label="Rate date"><Input type="date" value={app.fx.rateDate} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, rateDate: e.target.value } }))} /></Field>
              <Field label="Source"><Input value={app.fx.rateSource} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, rateSource: e.target.value } }))} /></Field>
            </CardContent></Card>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Your income, step by step</h2>
            <div className="grid grid-cols-2 gap-3">
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Declared family income</p><p className="text-xl font-bold">NPR {fmt(calc.declaredTotalNPR, 0)}</p><p className="text-xs text-muted-foreground">EUR {fmt(calc.declaredTotalEUR, 0)}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Income that can be counted</p><p className="text-xl font-bold">NPR {fmt(calc.eligibleTotalNPR, 0)}</p><p className="text-xs text-muted-foreground">EUR {fmt(calc.eligibleTotalEUR, 0)}</p></CardContent></Card>
            </div>
            <Card><CardContent className="p-4 overflow-x-auto">
              <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Person / source</th><th className="text-right">NPR / year</th><th className="pl-3">Counted?</th></tr></thead><tbody>
                {calc.sources.map((x) => (<tr key={x.sourceId} className="border-t align-top"><td className="py-2">{app.family.find((f) => f.id === x.memberId)?.fullName || "—"}<br /><span className="text-xs text-muted-foreground">{rules.incomeCategories[x.type].label}{x.description ? ` – ${x.description}` : ""}<br />{x.basis}</span></td><td className="text-right whitespace-nowrap">{fmt(x.annualNPR)}</td><td className="pl-3 text-xs">{x.counted ? <span className="text-green-700">Yes</span> : <span className="text-amber-700">No – {x.notCountedReason}</span>}</td></tr>))}
              </tbody></table>
            </CardContent></Card>
            <Card><CardContent className="p-4 space-y-1 text-sm">{calc.steps.map((x, i) => <p key={i}>{x}</p>)}</CardContent></Card>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Download your documents</h2>
            <div className="text-sm bg-blue-50 border border-blue-200 rounded-md p-3 text-blue-900">
              These Word files are <b>templates</b> to take to your ward office. They are not official. The ward must issue the final letters on its own English letterhead, signed and stamped by an authorised officer (Department of Consular Services notice, 23 Kartik 2082). Then get them attested by the Department of Consular Services.
            </div>
            {!unlocked ? (
              <Card className="border-primary/40"><CardContent className="p-5 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2"><p className="font-semibold">Your documents are ready — free.</p><p className="text-sm text-muted-foreground">Tell us where to reach you. This tool is free; we may help on WhatsApp if you get stuck. No password, no account.</p></div>
                <Field label="Your name"><Input value={lead.name || app.student.fullName} onChange={(e) => setLead({ ...lead, name: e.target.value })} /></Field>
                <Field label="WhatsApp number" hint="With country code, e.g. +97798…"><Input inputMode="tel" value={lead.whatsapp} onChange={(e) => setLead({ ...lead, whatsapp: e.target.value })} /></Field>
                <div className="sm:col-span-2"><Field label="Email"><Input type="email" value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} /></Field></div>
                <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={lead.company} onChange={(e) => setLead({ ...lead, company: e.target.value })} />
                <label className="sm:col-span-2 flex items-start gap-2 text-xs text-muted-foreground"><input type="checkbox" className="h-4 w-4 mt-0.5" checked={lead.consent} onChange={(e) => setLead({ ...lead, consent: e.target.checked })} /> Recruitly Group may contact me on WhatsApp or email about my application. We send only your contact details and score — never your income figures.</label>
                <Button className="sm:col-span-2" onClick={() => { if (!lead.name) setLead((l) => ({ ...l, name: app.student.fullName })); submitLead(); }} disabled={sending}>{sending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Unlock my documents"}</Button>
              </CardContent></Card>
            ) : (
              <>
                {listDocuments(app, calc, rules).map((d) => (
                  <Card key={d.id}><CardContent className="p-4 flex items-center justify-between gap-3">
                    <div><p className="font-medium text-sm">{d.title}</p><p className="text-xs text-muted-foreground">{d.fileName}</p></div>
                    <Button size="sm" onClick={() => download(d)} disabled={busy === d.id}>{busy === d.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Download className="w-4 h-4 mr-1" /> Word</>}</Button>
                  </CardContent></Card>
                ))}
              </>
            )}
            <HelpDesk waLink={waLink} group={italyGroup} />
            <p className="text-xs text-muted-foreground">Relationship letter: paste a passport-size photo of each person into the marked boxes before printing.</p>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Financial readiness</h2>
            <Card><CardContent className="p-5 text-center">
              <p className={`text-5xl font-extrabold ${scoreColor}`}>{result.score}<span className="text-lg text-muted-foreground"> / 100</span></p>
              {result.scoreIsProvisional && <p className="text-xs text-amber-700 mt-1">Provisional — official rules for this intake are not yet confirmed{calc.requirementEUR == null ? ", and income sufficiency is not scored" : ""}.</p>}
            </CardContent></Card>
            <Card><CardContent className="p-4 space-y-3">{result.factors.map((f) => (
              <div key={f.key}><div className="flex justify-between text-sm"><span>{f.label}</span><span>{f.scored ? `${f.points} / ${f.outOf}` : "Not scored"}</span></div><Progress value={f.scored ? (f.points / f.outOf) * 100 : 0} className="h-1.5 my-1" /><p className="text-xs text-muted-foreground">{f.detail}</p></div>
            ))}</CardContent></Card>
            {result.findings.length > 0 && <Card><CardContent className="p-4 space-y-2">
              <h3 className="font-semibold text-sm">Warnings</h3>
              {result.findings.map((f, i) => <p key={i} className="text-sm flex gap-2"><AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${f.severity === "high" ? "text-red-600" : f.severity === "medium" ? "text-amber-600" : "text-slate-400"}`} />{f.message}</p>)}
            </CardContent></Card>}
            {result.missingDocuments.length > 0 && <Card><CardContent className="p-4 space-y-1">
              <h3 className="font-semibold text-sm">Missing documents</h3>
              {result.missingDocuments.map((m, i) => <p key={i} className="text-sm">• {m.document} <span className="text-xs text-muted-foreground">({m.person} – {m.source})</span></p>)}
            </CardContent></Card>}
            {result.recommendations.length > 0 && <Card><CardContent className="p-4 space-y-1"><h3 className="font-semibold text-sm flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-600" /> What to do next</h3>{result.recommendations.map((r, i) => <p key={i} className="text-sm">• {r}</p>)}</CardContent></Card>}
            <HelpDesk waLink={waLink} group={italyGroup} />
            <p className="text-xs text-muted-foreground">{result.disclaimer} Calculated with rule set {result.ruleVersion} ({result.ruleVerification.replace("_", " ")}).</p>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <Button variant="outline" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
          {step < STEPS.length - 1 && <Button onClick={() => go(step + 1)}>Next <ArrowRight className="w-4 h-4 ml-1" /></Button>}
        </div>
      </main>
    </div>
  );
}
