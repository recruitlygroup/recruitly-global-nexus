// /financial-documents — guided financial document preparation for a student visa / residence permit (Nepal → destination country).
// ALL country rules live in src/lib/financialDocs/countries/<code>.json. This page only collects data and shows results.
// PUBLIC, no sign-up. Everything runs in the browser. No analytics on form fields and no network calls with user data:
// nothing is sent to a server and nothing is stored in localStorage. Students can save/restore progress with a file they keep.
import { useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Download, ExternalLink, Info, Languages, Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { SITE } from "@/config/site";
import { useSEO } from "@/hooks/useSEO";
import { calculate } from "@/lib/italyFinance/calc";
import { assess } from "@/lib/italyFinance/assess";
import { listDocuments } from "@/lib/italyFinance/documents";
import { fmt } from "@/lib/italyFinance/money";
import type { Currency, FamilyMember, FinancialApplication, IncomeSource, IncomeType, Relationship } from "@/lib/italyFinance/types";
import { COUNTRIES, DEFAULT_COUNTRY, SHARED, getCountry } from "@/lib/financialDocs/countries";
import { toRuleSet } from "@/lib/financialDocs/rules";
import { requiredFunds, money } from "@/lib/financialDocs/calc";
import { amountsYearBanner, rulesBanner } from "@/lib/financialDocs/freshness";
import { todayISO } from "@/lib/financialDocs/dates";
import { buildChecklist } from "@/lib/financialDocs/checklist";
import { M, pick } from "@/lib/financialDocs/messages";
import { TEMPLATES } from "@/lib/financialDocs/templates";
import type { CountryConfig, Lang } from "@/lib/financialDocs/types";

const uid = () => Math.random().toString(36).slice(2, 10);
const EMPTY: FinancialApplication = {
  student: { fullName: "", passportNo: "", permanentAddress: "", currentAddress: "", university: "", intake: "", course: "",
    visaLocation: "", municipality: "", municipalityType: "Municipality", wardNo: "", district: "", province: "", wardChairperson: "", citizenshipNo: "", gender: "male", birthDate: "", intakeDate: "", monthlyRentEUR: undefined, permitMonths: undefined, insuranceMonthlyEUR: undefined },
  family: [], income: [], fx: { rates: {}, eurNpr: 0, rateDate: "", rateSource: "Nepal Rastra Bank (nrb.org.np/forex)" }, fundSources: [],
};
const STEPS = [["Student", "विद्यार्थी"], ["Family", "परिवार"], ["Income", "आम्दानी"], ["Calculation", "गणना"], ["Documents", "कागजात"], ["Assessment", "मूल्याङ्कन"]];
const REL: [Relationship, string][] = [["father", "बुबा"], ["mother", "आमा"], ["legal_guardian", "कानूनी संरक्षक"], ["brother", "दाजु/भाइ"], ["sister", "दिदी/बहिनी"], ["grandfather", "हजुरबुबा"], ["grandmother", "हजुरआमा"], ["uncle", "काका/मामा"], ["aunt", "काकी/माइजू"], ["self", "आफू"], ["other", "अन्य"]];
const CUR: Currency[] = ["NPR", "USD", "EUR", "INR", "AUD", "GBP", "QAR", "AED"];
const selectCls = "flex h-11 w-full rounded-md border border-input bg-background px-3 text-base sm:text-sm";
const inputCls = "h-11 text-base sm:text-sm";
const num = (v: string) => (v === "" ? 0 : Number(v));
const optNum = (v: string) => (v === "" ? undefined : Number(v));
const download = (blob: Blob, name: string) => { const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url); };
const safe = (s: string) => (s || "student").replace(/[^\p{L}\p{N}]+/gu, "_").slice(0, 40);

const Field = ({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) => (
  <div className="space-y-1"><Label htmlFor={id} className="text-sm">{label}</Label>{children}{hint && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>}</div>
);
const Notice = ({ tone, children }: { tone: "amber" | "blue" | "red"; children: React.ReactNode }) => {
  const c = { amber: "bg-yellow-50 border-yellow-300 text-yellow-900", blue: "bg-blue-50 border-blue-200 text-blue-900", red: "bg-red-50 border-red-200 text-red-900" }[tone];
  return <div role={tone === "red" ? "alert" : "note"} className={`flex gap-2 text-sm border rounded-md p-3 ${c}`}><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><div className="space-y-1">{children}</div></div>;
};

export default function FinancialDocuments({ country: countryProp }: { country?: string }) {
  const [params, setParams] = useSearchParams();
  const initial = getCountry(countryProp) ?? getCountry(params.get("country")) ?? getCountry(DEFAULT_COUNTRY)!;
  const [code, setCode] = useState(initial.code);
  const [lang, setLang] = useState<Lang>(params.get("lang") === "ne" ? "ne" : "en");
  const country: CountryConfig = getCountry(code)!;
  const t = (en: string, ne: string) => (lang === "ne" ? ne : en);
  const P = (l?: { en: string; ne?: string }) => pick(l, lang);
  const cname = P(country.name);

  useSEO({
    title: countryProp ? `${cname} Financial Documents for Nepali Students | Recruitly Group` : "Financial Documents for Student Visa | Recruitly Group",
    description: countryProp ? `Free tool for Nepali students: required proof of funds for ${cname}, ward office letters in Nepali and English as sign-ready PDFs, and a document checklist. Runs in your browser.` : "Free tool for Nepali students: prepare ward office letters (Nepali + English PDF) and a proof-of-funds checklist for your student visa. Runs in your browser.",
    canonicalUrl: countryProp ? `https://www.recruitlygroup.com/${country.slug}-financial-documents` : "https://www.recruitlygroup.com/financial-documents",
  });

  const [app, setApp] = useState<FinancialApplication>(EMPTY);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const today = useMemo(() => todayISO(), []);

  const rules = useMemo(() => toRuleSet(country, SHARED), [country]);
  const calc = useMemo(() => calculate({ ...app, destination: code }, rules), [app, rules, code]);
  const result = useMemo(() => assess({ ...app, destination: code }, calc, rules), [app, calc, rules, code]);
  const funds = useMemo(() => requiredFunds(country, {
    birthDate: app.student.birthDate ?? "", intakeDate: app.student.intakeDate ?? "", monthlyRentEUR: app.student.monthlyRentEUR ?? null,
    permitMonths: app.student.permitMonths ?? null, insuranceMonthlyEUR: app.student.insuranceMonthlyEUR ?? null, today,
  }), [country, app.student, today]);
  const checklist = useMemo(() => buildChecklist({ lang, country, app, calc, rules, funds }), [lang, country, app, calc, rules, funds]);
  const banner = rulesBanner(country, today);
  const yearBanner = amountsYearBanner(country, today);

  const update = (fn: (a: FinancialApplication) => FinancialApplication) => setApp((prev) => fn(prev));
  const go = (n: number) => { setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const chooseCountry = (c: string) => { setCode(c); update((a) => ({ ...a, fundSources: [] })); if (!countryProp) { const p = new URLSearchParams(params); p.set("country", c.toLowerCase()); setParams(p, { replace: true }); } };

  // Backup file: the student keeps it; we never see it.
  const saveBackup = () => download(new Blob([JSON.stringify({ v: 2, country: code, lang, step, app })], { type: "application/json" }), `financial-documents-backup-${safe(app.student.fullName)}.json`);
  const loadBackup = async (f?: File) => {
    if (!f) return;
    try {
      const j = JSON.parse(await f.text()); if (!j?.app?.student) throw new Error("bad");
      setApp({ ...EMPTY, ...j.app, student: { ...EMPTY.student, ...j.app.student } });
      setCode(getCountry(j.country ?? j.app.destination)?.code ?? "IT"); setLang(j.lang === "ne" ? "ne" : "en"); setStep(typeof j.step === "number" ? j.step : 0);
      toast.success(t("Progress loaded", "प्रगति लोड भयो"));
    } catch { toast.error(t("This is not a valid backup file.", "यो मान्य ब्याकअप फाइल होइन।")); }
  };

  const setStudent = (k: keyof FinancialApplication["student"], v: string | number | undefined) => update((a) => ({ ...a, student: { ...a.student, [k]: v } }));
  const setMember = (id: string, patch: Partial<FamilyMember>) => update((a) => ({ ...a, family: a.family.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  const setSource = (id: string, patch: Partial<IncomeSource>) => update((a) => ({ ...a, income: a.income.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  const toggleFund = (id: string, on: boolean) => update((a) => ({ ...a, fundSources: on ? [...(a.fundSources ?? []), id] : (a.fundSources ?? []).filter((x) => x !== id) }));

  // WhatsApp link carries no personal data from the form.
  const waLink = `${SITE.whatsappUrl}?text=${encodeURIComponent(`Hi Recruitly Group, I used the free financial documents tool for ${country.name.en}. I need help with my student visa documents.`)}`;

  // ── Ward PDFs ──────────────────────────────────────────────────────────────
  const wardJobs = country.wardDocuments.flatMap((w) => {
    const tpl = TEMPLATES[w.template]; if (!tpl) return [];
    const people: (FamilyMember | null)[] = w.audience === "student" ? [null]
      : w.audience === "each_parent" ? app.family.filter((m) => m.relationship === "father" || m.relationship === "mother")
      : app.family.filter((m) => m.isSponsor);
    return people.map((m) => ({ id: `${w.template}-${m?.id ?? "student"}`, tpl, member: m, optional: !!w.optional, audience: w.audience }));
  });
  const makePdf = async (job: (typeof wardJobs)[number]) => {
    setBusy(job.id);
    try {
      const [{ buildWardPdf }, { loadFonts }, { buildVars }] = await Promise.all([import("@/lib/financialDocs/pdf/build"), import("@/lib/financialDocs/pdf/fonts.browser"), import("@/lib/financialDocs/pdf/vars")]);
      const mk = (l: Lang) => buildVars({ lang: l, country, app, calc, rules, member: job.member, funds });
      const bytes = await buildWardPdf({
        template: job.tpl, vars: { en: mk("en"), ne: mk("ne") }, footer: { en: M.notOfficial.en, ne: M.notOfficial.ne! },
        labels: { en: { ref: "Ref. No.", date: "Date", to: "To,", name: "Name", photo: "Photo", stamp: "Office stamp", page: "Page" }, ne: { ref: "चलानी नं.", date: "मिति", to: "प्रति,", name: "नाम", photo: "फोटो", stamp: "कार्यालयको छाप", page: "पृष्ठ" } },
      }, await loadFonts());
      download(new Blob([bytes as BlobPart], { type: "application/pdf" }), `${country.slug}-${job.tpl.id}-${safe(job.member?.fullName || app.student.fullName)}.pdf`);
    } catch { toast.error(t("Could not create the file. Please try again.", "फाइल बनाउन सकिएन। फेरि प्रयास गर्नुहोस्।")); } finally { setBusy(null); }
  };
  const makeWord = async (d: ReturnType<typeof listDocuments>[number]) => {
    setBusy(d.id);
    try { download(await d.build(), d.fileName); } catch { toast.error(t("Could not create the file. Please try again.", "फाइल बनाउन सकिएन।")); } finally { setBusy(null); }
  };

  const scoreColor = result.score >= 75 ? "text-green-600" : result.score >= 50 ? "text-amber-600" : "text-red-600";
  const stepName = (i: number) => STEPS[i][lang === "ne" ? 1 : 0];
  const unverifiedFlags = country.unverifiedItems;

  return (
    <div className="min-h-screen bg-background" lang={lang}>
      <header className="sticky top-0 z-20 bg-white border-b">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
          <Link to="/student-recruitment" className="text-sm text-primary flex items-center gap-1 min-h-[44px]"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> {t("Study abroad", "विदेशमा अध्ययन")}</Link>
          <h1 className="text-sm font-semibold truncate">{t("Financial documents", "आर्थिक कागजात")} · {cname}</h1>
          <span className="flex gap-1 items-center">
            <Button variant="outline" size="sm" className="min-h-[44px]" aria-pressed={lang === "ne"} onClick={() => setLang(lang === "ne" ? "en" : "ne")}><Languages className="w-4 h-4 mr-1" aria-hidden="true" />{lang === "ne" ? "English" : "नेपाली"}</Button>
            <Button variant="ghost" size="sm" className="min-h-[44px]" onClick={saveBackup} aria-label={t("Save progress file", "प्रगति फाइल सेभ गर्नुहोस्")}><Save className="w-4 h-4" aria-hidden="true" /></Button>
            <Button variant="ghost" size="sm" className="min-h-[44px]" onClick={() => fileRef.current?.click()} aria-label={t("Load progress file", "प्रगति फाइल लोड गर्नुहोस्")}><Upload className="w-4 h-4" aria-hidden="true" /></Button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" aria-hidden="true" tabIndex={-1} onChange={(e) => { loadBackup(e.target.files?.[0]); e.target.value = ""; }} />
          </span>
        </div>
        <div className="max-w-3xl mx-auto px-3 sm:px-4 pb-3">
          <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5" aria-label={t("Progress", "प्रगति")} />
          <p className="text-xs text-muted-foreground mt-1">{t(`Step ${step + 1} of ${STEPS.length}: ${stepName(step)}`, `चरण ${step + 1} / ${STEPS.length}: ${stepName(step)}`)} · {t("Runs in your browser. Nothing is sent to our servers. Use the save icon to keep a backup file.", "तपाईंको ब्राउजरमै चल्छ। केही पनि हाम्रो सर्भरमा पठाइँदैन। ब्याकअप फाइल राख्न सेभ आइकन प्रयोग गर्नुहोस्।")}</p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-4 py-5 space-y-5">
        {banner.show && <Notice tone="amber"><p className="font-semibold">{M.unverifiedBanner(cname, lang)}</p></Notice>}
        {yearBanner && <Notice tone="amber"><p className="font-semibold">{M.amountsYearBanner(yearBanner, lang)}</p><p>{t(`The ${country.monthlyAmountRules.amountsYear} amounts shown here may have changed. Check the official sources before you rely on any figure.`, `यहाँ देखाइएका ${country.monthlyAmountRules.amountsYear} का रकमहरू परिवर्तन भएको हुन सक्छ। कुनै पनि रकममा भर पर्नुअघि आधिकारिक स्रोत हेर्नुहोस्।`)}</p></Notice>}
        {unverifiedFlags.length > 0 && (
          <Notice tone="amber">
            <p className="font-semibold">{t("Open points", "खुला बुँदाहरू")}</p>
            <ul className="list-disc pl-5 space-y-0.5">{unverifiedFlags.map((u) => <li key={u.id}>{P(u.text)}</li>)}</ul>
          </Notice>
        )}
        <Notice tone="blue"><p>{P(M.genuineFunds)}</p></Notice>

        {step === 0 && (
          <Card><CardContent className="p-4 sm:p-5 grid gap-4 sm:grid-cols-2">
            <h2 className="sm:col-span-2 text-lg font-bold">{t("About you", "तपाईंको बारेमा")}</h2>
            <div className="sm:col-span-2"><Field id="dest" label={t("Destination country", "गन्तव्य देश")}>
              <select id="dest" className={selectCls} value={code} onChange={(e) => chooseCountry(e.target.value)}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{P(c.name)}</option>)}</select>
            </Field><p className="text-xs text-muted-foreground mt-1">{P(country.permit)}</p></div>
            <Field id="fullName" label={t("Full name (as in passport)", "पूरा नाम (राहदानी अनुसार)")}><Input id="fullName" className={inputCls} value={app.student.fullName} onChange={(e) => setStudent("fullName", e.target.value)} /></Field>
            <Field id="gender" label={t("Gender (for the Nepali letters)", "लिङ्ग (नेपाली पत्रका लागि)")}><select id="gender" className={selectCls} value={app.student.gender ?? "male"} onChange={(e) => setStudent("gender", e.target.value)}><option value="male">{t("Male", "पुरुष")}</option><option value="female">{t("Female", "महिला")}</option></select></Field>
            <Field id="passport" label={t("Passport number", "राहदानी नम्बर")}><Input id="passport" className={inputCls} value={app.student.passportNo} onChange={(e) => setStudent("passportNo", e.target.value.toUpperCase())} /></Field>
            <Field id="citizenship" label={t("Your citizenship number (optional)", "तपाईंको नागरिकता नम्बर (ऐच्छिक)")}><Input id="citizenship" className={inputCls} value={app.student.citizenshipNo ?? ""} onChange={(e) => setStudent("citizenshipNo", e.target.value)} /></Field>
            <Field id="dob" label={t("Date of birth", "जन्म मिति")} hint={t("Used to find your age band. Stays in your browser.", "उमेर समूह पत्ता लगाउन प्रयोग हुन्छ। तपाईंको ब्राउजरमै रहन्छ।")}><Input id="dob" type="date" className={inputCls} value={app.student.birthDate ?? ""} onChange={(e) => setStudent("birthDate", e.target.value)} /></Field>
            <Field id="intakeDate" label={t("Intake start / planned arrival date", "भर्ना सुरु / आगमन मिति")}><Input id="intakeDate" type="date" className={inputCls} value={app.student.intakeDate ?? ""} onChange={(e) => setStudent("intakeDate", e.target.value)} /></Field>
            <Field id="university" label={t("University", "विश्वविद्यालय")}><Input id="university" className={inputCls} value={app.student.university} onChange={(e) => setStudent("university", e.target.value)} /></Field>
            <Field id="course" label={t("Course name", "कोर्सको नाम")}><Input id="course" className={inputCls} value={app.student.course} onChange={(e) => setStudent("course", e.target.value)} /></Field>
            <Field id="intake" label={t("Intake (text)", "भर्ना (लेख)")} hint={t("Example: October 2027", "उदाहरण: October 2027")}><Input id="intake" className={inputCls} value={app.student.intake} onChange={(e) => setStudent("intake", e.target.value)} /></Field>
            <Field id="rent" label={t("Monthly rent in EUR (if known)", "मासिक भाडा (EUR, थाहा भए)")} hint={t("Leave empty if you do not have a rental contract yet.", "भाडा सम्झौता छैन भने खाली छोड्नुहोस्।")}><Input id="rent" type="number" inputMode="decimal" min={0} className={inputCls} value={app.student.monthlyRentEUR ?? ""} onChange={(e) => setStudent("monthlyRentEUR", optNum(e.target.value))} /></Field>
            <Field id="permitMonths" label={t("Months of the permit you apply for", "आवेदन गर्ने अनुमतिको अवधि (महिना)")} hint={country.monthsRequired.max ? t(`Funds are counted for at most ${country.monthsRequired.max} months.`, `रकम बढीमा ${country.monthsRequired.max} महिनाका लागि गणना हुन्छ।`) : undefined}><Input id="permitMonths" type="number" inputMode="numeric" min={1} max={60} className={inputCls} placeholder={String(country.monthsRequired.default)} value={app.student.permitMonths ?? ""} onChange={(e) => setStudent("permitMonths", optNum(e.target.value))} /></Field>
            {country.extraCosts.some((c) => c.kind === "monthly_fixed" && c.overridable) && (
              <Field id="ins" label={t("Monthly health insurance in EUR (optional)", "मासिक स्वास्थ्य बीमा (EUR, ऐच्छिक)")} hint={t("Leave empty to use the official figure.", "आधिकारिक रकम प्रयोग गर्न खाली छोड्नुहोस्।")}><Input id="ins" type="number" inputMode="decimal" min={0} className={inputCls} value={app.student.insuranceMonthlyEUR ?? ""} onChange={(e) => setStudent("insuranceMonthlyEUR", optNum(e.target.value))} /></Field>
            )}
            <Field id="visaLoc" label={t("Where you will apply", "आवेदन दिने ठाउँ")} hint={country.applicationLocation.value ? undefined : t("Not verified for this country. Confirm with the embassy.", "यस देशका लागि प्रमाणित छैन। दूतावाससँग निश्चित गर्नुहोस्।")}><Input id="visaLoc" className={inputCls} placeholder={country.applicationLocation.value ?? ""} value={app.student.visaLocation} onChange={(e) => setStudent("visaLocation", e.target.value)} /></Field>
            <h3 className="sm:col-span-2 font-semibold pt-2">{t("Where your family permanently lives", "तपाईंको परिवार स्थायी रूपमा बस्ने ठाउँ")}</h3>
            <p className="sm:col-span-2 text-xs text-muted-foreground -mt-2">{t("Ward letters must be issued by the ward where your family permanently lives (the address on your citizenship certificate).", "वडा पत्र तपाईंको परिवार स्थायी रूपमा बस्ने वडाले (नागरिकता प्रमाणपत्रको ठेगाना) जारी गर्नुपर्छ।")}</p>
            <Field id="muni" label={t("Municipality / Rural Municipality name", "नगरपालिका / गाउँपालिकाको नाम")}><Input id="muni" className={inputCls} placeholder="Sainamaina" value={app.student.municipality} onChange={(e) => setStudent("municipality", e.target.value)} /></Field>
            <Field id="muniType" label={t("Type", "प्रकार")}><select id="muniType" className={selectCls} value={app.student.municipalityType} onChange={(e) => setStudent("municipalityType", e.target.value)}>{[["Municipality", "नगरपालिका"], ["Rural Municipality", "गाउँपालिका"], ["Sub-Metropolitan City", "उपमहानगरपालिका"], ["Metropolitan City", "महानगरपालिका"]].map(([v, n]) => <option key={v} value={v}>{lang === "ne" ? n : v}</option>)}</select></Field>
            <Field id="ward" label={t("Ward number", "वडा नम्बर")}><Input id="ward" inputMode="numeric" className={inputCls} value={app.student.wardNo} onChange={(e) => setStudent("wardNo", e.target.value)} /></Field>
            <Field id="district" label={t("District", "जिल्ला")}><Input id="district" className={inputCls} value={app.student.district} onChange={(e) => setStudent("district", e.target.value)} /></Field>
            <Field id="province" label={t("Province", "प्रदेश")}><Input id="province" className={inputCls} placeholder="Lumbini Province" value={app.student.province} onChange={(e) => setStudent("province", e.target.value)} /></Field>
            <Field id="permAddr" label={t("Permanent address", "स्थायी ठेगाना")}><Input id="permAddr" className={inputCls} value={app.student.permanentAddress} onChange={(e) => setStudent("permanentAddress", e.target.value)} /></Field>
            <Field id="curAddr" label={t("Current address", "हालको ठेगाना")}><Input id="curAddr" className={inputCls} value={app.student.currentAddress} onChange={(e) => setStudent("currentAddress", e.target.value)} /></Field>
            <Field id="chair" label={t("Ward Chairperson name (optional)", "वडा अध्यक्षको नाम (ऐच्छिक)")} hint={t("Leave empty if you do not know. The ward will fill it in.", "थाहा छैन भने खाली छोड्नुहोस्। वडाले भर्नेछ।")}><Input id="chair" className={inputCls} value={app.student.wardChairperson} onChange={(e) => setStudent("wardChairperson", e.target.value)} /></Field>
          </CardContent></Card>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">{t("Family members", "परिवारका सदस्य")}</h2>
            <p className="text-sm text-muted-foreground">{t("Add your parents (for the relationship letter) and everyone whose income or funds will support you. Switch on “sponsor” only for people who will sponsor you.", "आमाबुबा (नाता प्रमाणित का लागि) र तपाईंलाई सहयोग गर्ने सबैलाई थप्नुहोस्। प्रायोजक हुने व्यक्तिलाई मात्र “प्रायोजक” छान्नुहोस्।")}</p>
            {app.family.map((m) => {
              const r = rules.sponsorRelationships[m.relationship];
              return (
                <Card key={m.id}><CardContent className="p-4 grid gap-3 sm:grid-cols-2">
                  <Field id={`n-${m.id}`} label={t("Full name", "पूरा नाम")}><Input id={`n-${m.id}`} className={inputCls} value={m.fullName} onChange={(e) => setMember(m.id, { fullName: e.target.value })} /></Field>
                  <Field id={`r-${m.id}`} label={t("Relationship to you", "तपाईंसँगको नाता")}><select id={`r-${m.id}`} className={selectCls} value={m.relationship} onChange={(e) => setMember(m.id, { relationship: e.target.value as Relationship })}>{REL.map(([x, ne]) => <option key={x} value={x}>{lang === "ne" ? ne : x.replace("_", " ")}</option>)}</select></Field>
                  <Field id={`c-${m.id}`} label={t("Citizenship number", "नागरिकता नम्बर")}><Input id={`c-${m.id}`} className={inputCls} value={m.citizenshipNo ?? ""} onChange={(e) => setMember(m.id, { citizenshipNo: e.target.value })} /></Field>
                  <Field id={`o-${m.id}`} label={t("Occupation", "पेशा")}><Input id={`o-${m.id}`} className={inputCls} value={m.occupation} onChange={(e) => setMember(m.id, { occupation: e.target.value })} /></Field>
                  <label className="flex items-center gap-2 text-sm sm:col-span-2 min-h-[44px]"><input type="checkbox" className="h-5 w-5" checked={m.isSponsor} onChange={(e) => setMember(m.id, { isSponsor: e.target.checked })} /> {t("This person will be my sponsor", "यो व्यक्ति मेरो प्रायोजक हुनुहुन्छ")}</label>
                  {m.isSponsor && r.status !== "eligible" && <p className="sm:col-span-2 text-xs text-amber-700 flex gap-1"><AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" /> {t(`Whether this relationship can sponsor is not verified for ${cname}. Confirm with the official source.`, `यो नाताको व्यक्तिले ${cname} का लागि प्रायोजन गर्न मिल्छ कि मिल्दैन प्रमाणित छैन। आधिकारिक स्रोतमा निश्चित गर्नुहोस्।`)}</p>}
                  <Button variant="ghost" size="sm" className="justify-self-start text-red-600 min-h-[44px]" onClick={() => update((a) => ({ ...a, family: a.family.filter((x) => x.id !== m.id), income: a.income.filter((i) => i.memberId !== m.id) }))}><Trash2 className="w-4 h-4 mr-1" aria-hidden="true" /> {t("Remove", "हटाउनुहोस्")}</Button>
                </CardContent></Card>
              );
            })}
            <Button variant="outline" className="min-h-[44px]" onClick={() => update((a) => ({ ...a, family: [...a.family, { id: uid(), fullName: "", relationship: a.family.some((f) => f.relationship === "father") ? "mother" : "father", occupation: "", isSponsor: true }] }))}><Plus className="w-4 h-4 mr-1" aria-hidden="true" /> {t("Add family member", "सदस्य थप्नुहोस्")}</Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">{t("Income sources", "आम्दानीका स्रोत")}</h2>
            <p className="text-sm text-muted-foreground">{t("Add each income separately. For each one enter either a monthly amount, a yearly amount, or crop/product lines, never both, so nothing is counted twice. Only enter real income that you can document.", "प्रत्येक आम्दानी छुट्टाछुट्टै थप्नुहोस्। मासिक, वार्षिक वा बाली/उत्पादन सूची मध्ये एउटा मात्र भर्नुहोस्। प्रमाण देखाउन सकिने वास्तविक आम्दानी मात्र लेख्नुहोस्।")}</p>
            {app.family.length === 0 && <p className="text-sm text-amber-700">{t("Add family members first.", "पहिले परिवारका सदस्य थप्नुहोस्।")}</p>}
            {app.income.map((s) => {
              const c = calc.sources.find((x) => x.sourceId === s.id);
              return (
                <Card key={s.id}><CardContent className="p-4 grid gap-3 sm:grid-cols-2">
                  <Field id={`w-${s.id}`} label={t("Whose income?", "कसको आम्दानी?")}><select id={`w-${s.id}`} className={selectCls} value={s.memberId} onChange={(e) => setSource(s.id, { memberId: e.target.value })}>{app.family.map((m) => <option key={m.id} value={m.id}>{m.fullName || m.relationship}</option>)}</select></Field>
                  <Field id={`t-${s.id}`} label={t("Type of income", "आम्दानीको प्रकार")}><select id={`t-${s.id}`} className={selectCls} value={s.type} onChange={(e) => { const type = e.target.value as IncomeType; setSource(s.id, { type, evidence: [], mode: type === "agriculture" || type === "dairy_livestock" ? "items" : s.mode === "items" ? "annual" : s.mode, items: type === "agriculture" || type === "dairy_livestock" ? s.items ?? [{ product: "", quantity: 0, unit: "Kg", ratePerUnit: 0 }] : s.items }); }}>{(Object.keys(rules.incomeCategories) as IncomeType[]).map((k) => <option key={k} value={k}>{rules.incomeCategories[k].label}</option>)}</select></Field>
                  <Field id={`d-${s.id}`} label={t("Employer / business / property", "रोजगारदाता / व्यवसाय / सम्पत्ति")}><Input id={`d-${s.id}`} className={inputCls} value={s.description} onChange={(e) => setSource(s.id, { description: e.target.value })} /></Field>
                  <Field id={`cu-${s.id}`} label={t("Currency", "मुद्रा")}><select id={`cu-${s.id}`} className={selectCls} value={s.currency} onChange={(e) => setSource(s.id, { currency: e.target.value as Currency })}>{CUR.map((c2) => <option key={c2}>{c2}</option>)}</select></Field>
                  <Field id={`m-${s.id}`} label={t("How will you enter it?", "कसरी भर्ने?")}><select id={`m-${s.id}`} className={selectCls} value={s.mode} onChange={(e) => setSource(s.id, { mode: e.target.value as IncomeSource["mode"], items: e.target.value === "items" ? s.items ?? [{ product: "", quantity: 0, unit: "Kg", ratePerUnit: 0 }] : s.items })}><option value="monthly">{t("Monthly amount", "मासिक रकम")}</option><option value="annual">{t("Yearly amount", "वार्षिक रकम")}</option><option value="items">{t("Crops / products list", "बाली / उत्पादन सूची")}</option></select></Field>
                  {s.mode !== "items" && <Field id={`a-${s.id}`} label={s.mode === "monthly" ? t("Amount per month", "प्रति महिना रकम") : t("Amount per year", "प्रति वर्ष रकम")}><Input id={`a-${s.id}`} type="number" inputMode="decimal" className={inputCls} value={s.amount || ""} onChange={(e) => setSource(s.id, { amount: num(e.target.value) })} /></Field>}
                  {s.mode === "monthly" && <Field id={`mp-${s.id}`} label={t("Months per year", "वर्षमा महिना")} hint={t("12 if income is all year", "वर्षभरि आम्दानी हुन्छ भने १२")}><Input id={`mp-${s.id}`} type="number" min={1} max={12} className={inputCls} value={s.monthsPerYear} onChange={(e) => setSource(s.id, { monthsPerYear: num(e.target.value) })} /></Field>}
                  {s.mode === "items" && (
                    <div className="sm:col-span-2 space-y-2">
                      {(s.items ?? []).map((it, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                          <div className="col-span-12 sm:col-span-4"><Label className="text-xs">{t("Product", "उत्पादन")}</Label><Input className={inputCls} value={it.product} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, product: e.target.value } : x)) })} /></div>
                          <div className="col-span-4 sm:col-span-3"><Label className="text-xs">{t("Quantity sold", "बिक्री परिमाण")}</Label><Input type="number" inputMode="decimal" className={inputCls} value={it.quantity || ""} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, quantity: num(e.target.value) } : x)) })} /></div>
                          <div className="col-span-3 sm:col-span-2"><Label className="text-xs">{t("Unit", "एकाइ")}</Label><Input className={inputCls} value={it.unit} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, unit: e.target.value } : x)) })} /></div>
                          <div className="col-span-4 sm:col-span-2"><Label className="text-xs">{t("Rate/unit", "दर/एकाइ")}</Label><Input type="number" inputMode="decimal" className={inputCls} value={it.ratePerUnit || ""} onChange={(e) => setSource(s.id, { items: s.items!.map((x, j) => (j === idx ? { ...x, ratePerUnit: num(e.target.value) } : x)) })} /></div>
                          <Button variant="ghost" size="icon" className="col-span-1 text-red-600 min-h-[44px]" aria-label={t("Remove product", "उत्पादन हटाउनुहोस्")} onClick={() => setSource(s.id, { items: s.items!.filter((_, j) => j !== idx) })}><Trash2 className="w-4 h-4" aria-hidden="true" /></Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" className="min-h-[44px]" onClick={() => setSource(s.id, { items: [...(s.items ?? []), { product: "", quantity: 0, unit: "Kg", ratePerUnit: 0 }] })}><Plus className="w-4 h-4 mr-1" aria-hidden="true" /> {t("Add product", "उत्पादन थप्नुहोस्")}</Button>
                    </div>
                  )}
                  <fieldset className="sm:col-span-2">
                    <legend className="text-sm font-medium">{t("Documents you already have for this income", "यो आम्दानीका लागि तपाईंसँग भएका कागजात")}</legend>
                    <div className="grid gap-1 mt-1">{rules.evidenceByType[s.type].map((d) => (
                      <label key={d.key} className="flex items-center gap-2 text-sm min-h-[36px]"><input type="checkbox" className="h-5 w-5" checked={s.evidence.includes(d.key)} onChange={(e) => setSource(s.id, { evidence: e.target.checked ? [...s.evidence, d.key] : s.evidence.filter((k) => k !== d.key) })} />{d.label}{d.required ? "" : t(" (optional)", " (ऐच्छिक)")}</label>
                    ))}</div>
                  </fieldset>
                  {c && <p className="sm:col-span-2 text-sm bg-muted/50 rounded p-2">{t("Yearly", "वार्षिक")}: <b>NPR {fmt(c.annualNPR)}</b><span className="text-xs text-muted-foreground block">{c.basis}</span></p>}
                  <Button variant="ghost" size="sm" className="justify-self-start text-red-600 min-h-[44px]" onClick={() => update((a) => ({ ...a, income: a.income.filter((x) => x.id !== s.id) }))}><Trash2 className="w-4 h-4 mr-1" aria-hidden="true" /> {t("Remove", "हटाउनुहोस्")}</Button>
                </CardContent></Card>
              );
            })}
            <Button variant="outline" className="min-h-[44px]" disabled={!app.family.length} onClick={() => update((a) => ({ ...a, income: [...a.income, { id: uid(), memberId: a.family[0].id, type: "private_job", description: "", currency: "NPR", mode: "monthly", amount: 0, monthsPerYear: 12, evidence: [] }] }))}><Plus className="w-4 h-4 mr-1" aria-hidden="true" /> {t("Add income source", "आम्दानीको स्रोत थप्नुहोस्")}</Button>
            <Card><CardContent className="p-4 grid gap-3 sm:grid-cols-2">
              <h3 className="sm:col-span-2 font-semibold">{t("Exchange rates", "विनिमय दर")}</h3>
              <p className="sm:col-span-2 text-xs text-muted-foreground -mt-2">{t("Use the rate of the day from Nepal Rastra Bank. We never guess rates. Write NPR per 1 unit.", "नेपाल राष्ट्र बैंकको सो दिनको दर प्रयोग गर्नुहोस्। हामी दर अनुमान गर्दैनौं। १ इकाईको NPR लेख्नुहोस्।")}</p>
              <Field id="eur" label={t("NPR for 1 EUR", "१ EUR बराबर NPR")}><Input id="eur" type="number" inputMode="decimal" className={inputCls} value={app.fx.eurNpr || ""} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, eurNpr: num(e.target.value) } }))} /></Field>
              {CUR.filter((c2) => c2 !== "NPR" && c2 !== "EUR" && app.income.some((s) => s.currency === c2)).map((c2) => (
                <Field key={c2} id={`fx-${c2}`} label={t(`NPR for 1 ${c2}`, `१ ${c2} बराबर NPR`)}><Input id={`fx-${c2}`} type="number" inputMode="decimal" className={inputCls} value={app.fx.rates[c2] ?? ""} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, rates: { ...a.fx.rates, [c2]: num(e.target.value) } } }))} /></Field>
              ))}
              <Field id="fxd" label={t("Rate date", "दर मिति")}><Input id="fxd" type="date" className={inputCls} value={app.fx.rateDate} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, rateDate: e.target.value } }))} /></Field>
              <Field id="fxs" label={t("Source", "स्रोत")}><Input id="fxs" className={inputCls} value={app.fx.rateSource} onChange={(e) => update((a) => ({ ...a, fx: { ...a.fx, rateSource: e.target.value } }))} /></Field>
            </CardContent></Card>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">{t("Required funds", "आवश्यक रकम")}</h2>
            <Card><CardContent className="p-4 space-y-2">
              {funds.status === "ok" ? (
                <>
                  <p className="text-xs text-muted-foreground">{t("Required amount", "आवश्यक रकम")}</p>
                  <p className="text-3xl font-extrabold">EUR {money(funds.total!)}</p>
                  <p className="text-sm break-words"><b>{t("Formula", "सूत्र")}:</b> {funds.formula}</p>
                  <ul className="text-sm space-y-0.5">{funds.lines.map((l) => <li key={l.id}>{P(l.label)}: EUR {money(l.monthly)} <span className="text-xs text-muted-foreground">({l.formula})</span></li>)}</ul>
                  {funds.totalIfWholeRent != null && <p className="text-sm">{t("If the authority counts the whole rent instead:", "निकायले पूरै भाडा गणना गरेमा:")} <b>EUR {money(funds.totalIfWholeRent)}</b></p>}
                  <p className="text-xs text-muted-foreground">{t(`Age at intake: ${funds.ageAtIntake}. Amounts apply to ${funds.amountsYear}.`, `भर्नाको दिन उमेर: ${funds.ageAtIntake}। रकम ${funds.amountsYear} का लागि हुन्।`)}</p>
                  {country.monthlyAmountRules.ageNote && <Notice tone="amber"><p>{P(country.monthlyAmountRules.ageNote)}</p></Notice>}
                  {funds.bandChangesBeforeIntake && <Notice tone="amber"><p>{t("Your age band changes between today and the intake date. Confirm with the embassy which age counts.", "आज र भर्ना मितिबीच तपाईंको उमेर समूह बदलिन्छ। कुन उमेर गणना हुन्छ दूतावाससँग निश्चित गर्नुहोस्।")}</p></Notice>}
                  {funds.amountsYearMismatch && <Notice tone="amber"><p>{t(`These are ${funds.amountsYear} amounts. Amounts for your intake year are not yet confirmed.`, `यी ${funds.amountsYear} का रकम हुन्। तपाईंको भर्ना वर्षका रकम अझै पुष्टि भएका छैनन्।`)}</p></Notice>}
                  {funds.notes.map((n, i) => <p key={i} className="text-xs text-muted-foreground">{P(n)}</p>)}
                </>
              ) : funds.status === "invalid_input" ? (
                <p className="text-sm text-amber-800">{t("Enter your date of birth and intake date (step 1) to calculate the required amount.", "आवश्यक रकम गणना गर्न चरण १ मा जन्म मिति र भर्ना मिति भर्नुहोस्।")}</p>
              ) : (
                <p className="text-sm text-amber-800"><b>{t("Not verified.", "प्रमाणित छैन।")}</b> {t(`The required amount for ${cname} is not verified, so this tool does not show one. Check the official sources below.`, `${cname} को आवश्यक रकम प्रमाणित नभएकाले यो टुलले रकम देखाउँदैन। तलका आधिकारिक स्रोत हेर्नुहोस्।`)}</p>
              )}
            </CardContent></Card>

            {country.acceptedFundSources.length > 0 && (
              <Card><CardContent className="p-4">
                <fieldset>
                  <legend className="font-semibold">{t("How will you show the funds?", "रकम कसरी देखाउनुहुन्छ?")}</legend>
                  <p className="text-xs text-muted-foreground mb-2">{country.mixedSourcesAllowed ? t("You can choose more than one source.", "एकभन्दा बढी स्रोत छान्न सकिन्छ।") : t("Choose the source you will use.", "प्रयोग गर्ने स्रोत छान्नुहोस्।")}</p>
                  {country.acceptedFundSources.map((s) => (
                    <label key={s.id} className="flex items-start gap-2 text-sm min-h-[44px] py-1"><input type="checkbox" className="h-5 w-5 mt-0.5" checked={(app.fundSources ?? []).includes(s.id)} onChange={(e) => toggleFund(s.id, e.target.checked)} />{P(s.label)}</label>
                  ))}
                </fieldset>
              </CardContent></Card>
            )}

            <h2 className="text-lg font-bold pt-2">{t("Your declared income", "तपाईंको घोषित आम्दानी")}</h2>
            <div className="grid grid-cols-2 gap-3">
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{t("Declared family income", "घोषित पारिवारिक आम्दानी")}</p><p className="text-xl font-bold">NPR {fmt(calc.declaredTotalNPR, 0)}</p><p className="text-xs text-muted-foreground">EUR {fmt(calc.declaredTotalEUR, 0)}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{t("Income that can be counted", "गणना गर्न मिल्ने आम्दानी")}</p><p className="text-xl font-bold">NPR {fmt(calc.eligibleTotalNPR, 0)}</p><p className="text-xs text-muted-foreground">EUR {fmt(calc.eligibleTotalEUR, 0)}</p></CardContent></Card>
            </div>
            <Card><CardContent className="p-4 overflow-x-auto">
              <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t("Person / source", "व्यक्ति / स्रोत")}</th><th className="text-right">NPR / {t("year", "वर्ष")}</th><th className="pl-3">{t("Counted?", "गणना?")}</th></tr></thead><tbody>
                {calc.sources.map((x) => (<tr key={x.sourceId} className="border-t align-top"><td className="py-2">{app.family.find((f) => f.id === x.memberId)?.fullName || "—"}<br /><span className="text-xs text-muted-foreground">{rules.incomeCategories[x.type].label}{x.description ? ` – ${x.description}` : ""}<br />{x.basis}</span></td><td className="text-right whitespace-nowrap">{fmt(x.annualNPR)}</td><td className="pl-3 text-xs">{x.counted ? <span className="text-green-700">{t("Yes", "हो")}</span> : <span className="text-amber-700">{t("No", "होइन")} – {x.notCountedReason}</span>}</td></tr>))}
              </tbody></table>
            </CardContent></Card>
            <Card><CardContent className="p-4 space-y-1 text-sm">{calc.steps.map((x, i) => <p key={i}>{x}</p>)}</CardContent></Card>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold">{t("Your documents", "तपाईंका कागजात")}</h2>

            <section aria-labelledby="h-ward" className="space-y-3">
              <h3 id="h-ward" className="font-semibold">A. {t("Ward office documents", "वडा कार्यालयका कागजात")}</h3>
              <Notice tone="blue"><p>{P(M.notOfficial)}</p><p>{t(`Addressed to: ${P(country.addressee)}.`, `सम्बोधन: ${P(country.addressee)}।`)}</p></Notice>
              {wardJobs.length === 0 && <p className="text-sm text-amber-700">{t("Add your parents or a sponsor in the Family step to create the letters.", "पत्र बनाउन परिवार चरणमा आमाबुबा वा प्रायोजक थप्नुहोस्।")}</p>}
              {wardJobs.map((j) => (
                <Card key={j.id}><CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0"><p className="font-medium text-sm">{P(j.tpl.title)}{j.optional ? t(" (optional)", " (ऐच्छिक)") : ""}</p><p className="text-xs text-muted-foreground truncate">{j.member ? `${j.member.fullName || j.member.relationship}` : app.student.fullName || t("Student", "विद्यार्थी")} · {t("Nepali + English, sign-ready PDF", "नेपाली + अंग्रेजी, हस्ताक्षरका लागि तयार PDF")}</p></div>
                  <Button size="sm" className="min-h-[44px] shrink-0" onClick={() => makePdf(j)} disabled={busy === j.id}>{busy === j.id ? <Loader2 className="w-4 h-4 animate-spin" aria-label={t("Working", "बन्दै")} /> : <><Download className="w-4 h-4 mr-1" aria-hidden="true" /> PDF</>}</Button>
                </CardContent></Card>
              ))}
              {country.wordTemplateSet && listDocuments(app, calc, rules).map((d) => (
                <Card key={d.id}><CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0"><p className="font-medium text-sm">{d.title}</p><p className="text-xs text-muted-foreground truncate">{d.fileName}</p></div>
                  <Button size="sm" variant="outline" className="min-h-[44px] shrink-0" onClick={() => makeWord(d)} disabled={busy === d.id}>{busy === d.id ? <Loader2 className="w-4 h-4 animate-spin" aria-label={t("Working", "बन्दै")} /> : <><Download className="w-4 h-4 mr-1" aria-hidden="true" /> Word</>}</Button>
                </CardContent></Card>
              ))}
              <p className="text-xs text-muted-foreground">{t("Relationship letter: paste a passport-size photo of each person into the marked boxes before printing. Whether the embassy accepts ward-office letters is not verified for this country.", "नाता प्रमाणित: छाप्नुअघि चिह्नित बाकसमा प्रत्येक व्यक्तिको पासपोर्ट साइजको फोटो टाँस्नुहोस्। दूतावासले वडा कार्यालयका पत्र स्वीकार गर्छ कि गर्दैन यस देशका लागि प्रमाणित छैन।")}</p>
            </section>

            <section aria-labelledby="h-funds" className="space-y-3">
              <h3 id="h-funds" className="font-semibold">B. {t("Proof of funds checklist", "रकमको प्रमाण सूची")}</h3>
              {checklist.sections.map((s) => (
                <Card key={s.id} className={s.warn ? "border-yellow-300" : ""}><CardContent className="p-4 space-y-1.5">
                  <h4 className="font-semibold text-sm">{s.heading}</h4>
                  <ul className="space-y-1.5">{s.items.map((it, i) => <li key={i} className="text-sm flex gap-2"><CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" /><span className="break-words">{it.text}{it.note ? <span className="block text-xs text-muted-foreground">{it.note}</span> : null}</span></li>)}</ul>
                </CardContent></Card>
              ))}
            </section>

            <section aria-labelledby="h-src" className="space-y-3">
              <h3 id="h-src" className="font-semibold">C. {t("Confirm on official sources", "आधिकारिक स्रोतमा निश्चित गर्नुहोस्")}</h3>
              <Card><CardContent className="p-4 space-y-2">
                <p className="text-sm text-muted-foreground">{t(`Rules last checked: ${country.lastVerified ?? "never"}. Always confirm the current rules and amounts here before you submit.`, `नियम पछिल्लो पटक जाँच गरिएको: ${country.lastVerified ?? "कहिल्यै होइन"}। बुझाउनुअघि हालका नियम र रकम यहाँ निश्चित गर्नुहोस्।`)}</p>
                <ul className="space-y-1">{country.officialSources.map((s) => <li key={s.url}><a className="text-sm text-primary underline inline-flex items-center gap-1 min-h-[36px] break-all" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}<ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /></a></li>)}</ul>
                {unverifiedFlags.length > 0 && <div className="text-sm"><p className="font-semibold">{t("Open points", "खुला बुँदाहरू")}</p><ul className="list-disc pl-5">{unverifiedFlags.map((u) => <li key={u.id}>{P(u.text)}</li>)}</ul></div>}
              </CardContent></Card>
            </section>

            <Card className="bg-primary text-white"><CardContent className="p-5 space-y-3">
              <p className="font-bold text-lg">{t("Stuck? Our free help desk is on WhatsApp.", "अड्कनुभयो? हाम्रो निःशुल्क हेल्प डेस्क WhatsApp मा छ।")}</p>
              <p className="text-sm text-white/85">{t("Ask about your ward letters or missing papers. The link below sends no information from this form.", "वडा पत्र वा अपुग कागजातबारे सोध्नुहोस्। तलको लिङ्कले यो फारमबाट कुनै जानकारी पठाउँदैन।")}</p>
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-md px-4 py-3 text-sm font-bold bg-accent text-white min-h-[44px]">{t("Chat with us on WhatsApp", "WhatsApp मा कुरा गर्नुहोस्")}</a>
            </CardContent></Card>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">{t("Financial readiness", "आर्थिक तयारी")}</h2>
            <Card><CardContent className="p-5 text-center">
              <p className={`text-5xl font-extrabold ${scoreColor}`}>{result.score}<span className="text-lg text-muted-foreground"> / 100</span></p>
              {result.scoreIsProvisional && <p className="text-xs text-amber-700 mt-1">{t("Provisional. Official rules are not verified for this country, so this score is only a rough guide.", "अस्थायी। यस देशका आधिकारिक नियम प्रमाणित नभएकाले यो अङ्क अनुमानित मार्गदर्शन मात्र हो।")}</p>}
            </CardContent></Card>
            <Card><CardContent className="p-4 space-y-3">{result.factors.map((f) => (
              <div key={f.key}><div className="flex justify-between text-sm"><span>{f.label}</span><span>{f.scored ? `${f.points} / ${f.outOf}` : t("Not scored", "अङ्क दिइएन")}</span></div><Progress value={f.scored ? (f.points / f.outOf) * 100 : 0} className="h-1.5 my-1" aria-label={f.label} /><p className="text-xs text-muted-foreground">{f.detail}</p></div>
            ))}</CardContent></Card>
            {result.findings.length > 0 && <Card><CardContent className="p-4 space-y-2">
              <h3 className="font-semibold text-sm">{t("Warnings", "चेतावनी")}</h3>
              {result.findings.map((f, i) => <p key={i} className="text-sm flex gap-2"><AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${f.severity === "high" ? "text-red-600" : f.severity === "medium" ? "text-amber-600" : "text-slate-400"}`} aria-hidden="true" />{f.message}</p>)}
            </CardContent></Card>}
            {result.missingDocuments.length > 0 && <Card><CardContent className="p-4 space-y-1">
              <h3 className="font-semibold text-sm">{t("Missing documents", "अपुग कागजात")}</h3>
              {result.missingDocuments.map((m, i) => <p key={i} className="text-sm">• {m.document} <span className="text-xs text-muted-foreground">({m.person} – {m.source})</span></p>)}
            </CardContent></Card>}
            {result.recommendations.length > 0 && <Card><CardContent className="p-4 space-y-1"><h3 className="font-semibold text-sm flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-600" aria-hidden="true" /> {t("What to do next", "अब के गर्ने")}</h3>{result.recommendations.map((r, i) => <p key={i} className="text-sm">• {r}</p>)}</CardContent></Card>}
            <p className="text-xs text-muted-foreground">{result.disclaimer} {t("Calculated with rule set", "नियम सेट")} {result.ruleVersion} ({result.ruleVerification.replace("_", " ")}).</p>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <Button variant="outline" className="min-h-[44px]" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft className="w-4 h-4 mr-1" aria-hidden="true" /> {t("Back", "पछाडि")}</Button>
          {step < STEPS.length - 1 && <Button className="min-h-[44px]" onClick={() => go(step + 1)}>{t("Next", "अर्को")} <ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" /></Button>}
        </div>
      </main>
    </div>
  );
}
