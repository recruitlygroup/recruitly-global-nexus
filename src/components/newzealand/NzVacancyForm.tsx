// "Submit a vacancy / request staff": two short steps, under a minute. Posts to the shared `submit-b2b-lead` edge function
// (market "newzealand") so it uses the same validation, rate limit, honeypot, storage and email notification as every B2B form.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SITE } from "@/config/site";
import { notifyTeam } from "@/lib/notifyTeam";
import { track } from "@/lib/track";
import { isNzPhone } from "@/lib/nzPhone";
import { NZ_FACTS } from "@/data/nzFacts";
import { NZ_HIRING_TYPES, NZ_REGIONS, NZ_SECTORS, NZ_URGENCY } from "@/data/nzHubContent";

export interface NzPrefill { sector?: string; role?: string; hiringType?: string; note?: string; nonce?: number }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const field = "mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent";
const label = "text-sm font-medium text-foreground";
const INITIAL = { hiringType: "permanent", sector: "", role: "", staff: "1", region: "", urgency: "", name: "", company: "", email: "", phone: "", accreditation: "", honeypot: "" };

const NzVacancyForm = ({ prefill, onDone }: { prefill?: NzPrefill; onDone?: () => void }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [f, setF] = useState(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof INITIAL, v: string) => setF((s) => ({ ...s, [k]: v }));

  // "Request staff" buttons elsewhere on the page pre-fill sector / role / hiring type, and jump back to step 1.
  useEffect(() => {
    if (!prefill || !prefill.nonce) return;
    setStep(1); setDone(false);
    setF((s) => ({ ...s, sector: prefill.sector ?? s.sector, role: prefill.role ?? s.role, hiringType: prefill.hiringType ?? s.hiringType }));
  }, [prefill]);
  // Move focus to the first invalid field so keyboard and screen-reader users land on the problem.
  useEffect(() => { if (Object.keys(errors).length) requestAnimationFrame(() => document.querySelector<HTMLElement>("#nz-vacancy-form [aria-invalid='true']")?.focus()); }, [errors]);

  const err = (k: string) => errors[k];
  const aria = (k: string) => ({ "aria-invalid": !!err(k), "aria-describedby": err(k) ? `nz-${k}-err` : undefined });
  const msg = (k: string) => (err(k) ? <p id={`nz-${k}-err`} role="alert" className="mt-1 text-xs text-destructive">{err(k)}</p> : null);

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!f.sector) e.sector = "Choose a sector.";
    if (f.role.trim().length < 2) e.role = "Enter the role title.";
    const n = Number(f.staff);
    if (!Number.isInteger(n) || n < 1 || n > 500) e.staff = "Enter a number from 1 to 500.";
    if (!f.region) e.region = "Choose a region.";
    if (!f.urgency) e.urgency = "Choose how urgent this is.";
    setErrors(e); return Object.keys(e).length === 0;
  };
  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = "Enter your name.";
    if (f.company.trim().length < 2) e.company = "Enter your company name.";
    if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid work email.";
    if (f.phone.trim() && !isNzPhone(f.phone)) e.phone = "Enter a New Zealand number, for example 021 123 4567 or +64 9 123 4567.";
    setErrors(e); return Object.keys(e).length === 0;
  };

  const next = () => { if (validateStep1()) { setErrors({}); setStep(2); track("nz_vacancy_step1", { hiring_type: f.hiringType, sector: f.sector }); } };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validateStep2()) return;
    setSubmitting(true); setServerError("");
    const sector = NZ_SECTORS.find((s) => s.id === f.sector)?.name ?? f.sector;
    const hiring = NZ_HIRING_TYPES.find((h) => h.value === f.hiringType)?.label ?? f.hiringType;
    const message = [`Hiring type: ${hiring}`, `Sector: ${sector}`, `Role: ${f.role.trim()}`, `Staff needed: ${f.staff}`, `Region: ${f.region}`, `Urgency: ${f.urgency}`,
      "Pools: any (please recommend)", prefill?.note ? `Request: ${prefill.note}` : ""].filter(Boolean).join(" | ");
    const { data, error } = await supabase.functions.invoke("submit-b2b-lead", {
      body: {
        market: "newzealand", contactType: "direct_employer", companyName: f.company.trim(), contactName: f.name.trim(), email: f.email.trim(),
        phone: f.phone.trim(), trade: `${sector}: ${f.role.trim()}`.slice(0, 100), workersNeeded: f.staff, timeframe: f.urgency,
        pools: ["nepal", "bulgaria", "eu"], sponsorStatus: f.hiringType === "aewv" ? f.accreditation : "", message,
        sourcePage: "/new-zealand#vacancy", honeypot: f.honeypot,
      },
    });
    setSubmitting(false);
    if (error || data?.error) {
      let reason = data?.error ?? "";
      const ctx = (error as { context?: Response } | null)?.context;
      if (ctx && typeof ctx.json === "function") { try { const b = await ctx.clone().json(); reason = b?.error || reason; } catch { /* no body */ } }
      setServerError(reason || "We could not send your request. Please email us or use WhatsApp below.");
      return;
    }
    void notifyTeam("Recruitly New Zealand vacancy", { subject: `New NZ vacancy: ${f.company} (${f.role} x${f.staff})`, name: f.name, email: f.email, phone: f.phone, company: f.company, message });
    track("generate_lead", { market: "newzealand", form: "vacancy", hiring_type: f.hiringType, sector: f.sector, urgency: f.urgency });
    setDone(true); onDone?.();
  };

  if (done) {
    return (
      <div role="status" className="rounded-lg border border-border bg-card p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden />
        <h3 className="mt-3 text-xl">Thanks, we have your vacancy</h3>
        <p className="mt-2 text-sm text-muted-foreground">A coordinator will review the brief and reply to {f.email.trim()} with a sourcing plan and next steps.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3 text-sm">
          <a className="font-semibold text-primary underline" href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
          <Link className="font-semibold text-primary underline" to="/schedule-a-call">Book a call</Link>
        </div>
      </div>
    );
  }

  return (
    <form id="nz-vacancy-form" onSubmit={step === 1 ? (e) => { e.preventDefault(); next(); } : submit} noValidate aria-label="Submit a vacancy" className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground" aria-live="polite">
        <span>Step {step} of 2: {step === 1 ? "The vacancy" : "Your details"}</span>
        <span className="flex gap-1" aria-hidden><i className={`h-1.5 w-8 rounded-full ${step >= 1 ? "bg-primary" : "bg-border"}`} /><i className={`h-1.5 w-8 rounded-full ${step >= 2 ? "bg-primary" : "bg-border"}`} /></span>
      </div>

      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="nz-website">Leave this empty</label>
        <input id="nz-website" tabIndex={-1} autoComplete="off" value={f.honeypot} onChange={(e) => set("honeypot", e.target.value)} />
      </div>

      {step === 1 && (
        <>
          <fieldset>
            <legend className={label}>Hiring type</legend>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {NZ_HIRING_TYPES.map((h) => (
                <label key={h.value} className={`cursor-pointer rounded-md border px-3 py-2 text-sm ${f.hiringType === h.value ? "border-primary bg-primary/10 font-semibold" : "border-input"}`}>
                  <input type="radio" name="nz-hiring" className="sr-only" checked={f.hiringType === h.value} onChange={() => set("hiringType", h.value)} />{h.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div><label htmlFor="nz-sector" className={label}>Industry / sector</label>
            <select id="nz-sector" className={field} value={f.sector} onChange={(e) => set("sector", e.target.value)} {...aria("sector")}>
              <option value="">Select…</option>{NZ_SECTORS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>{msg("sector")}</div>
          <div className="grid grid-cols-[1fr_92px] gap-3">
            <div><label htmlFor="nz-role" className={label}>Role title</label>
              <input id="nz-role" className={field} value={f.role} onChange={(e) => set("role", e.target.value)} placeholder="e.g. Class 5 truck driver" {...aria("role")} />{msg("role")}</div>
            <div><label htmlFor="nz-staff" className={label}>Staff</label>
              <input id="nz-staff" type="number" min={1} max={500} inputMode="numeric" className={field} value={f.staff} onChange={(e) => set("staff", e.target.value)} {...aria("staff")} />{msg("staff")}</div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="nz-region" className={label}>Location in NZ</label>
              <select id="nz-region" className={field} value={f.region} onChange={(e) => set("region", e.target.value)} {...aria("region")}>
                <option value="">Select…</option>{NZ_REGIONS.map((r) => <option key={r}>{r}</option>)}
              </select>{msg("region")}</div>
            <div><label htmlFor="nz-urgency" className={label}>Urgency</label>
              <select id="nz-urgency" className={field} value={f.urgency} onChange={(e) => set("urgency", e.target.value)} {...aria("urgency")}>
                <option value="">Select…</option>{NZ_URGENCY.map((u) => <option key={u}>{u}</option>)}
              </select>{msg("urgency")}</div>
          </div>
          <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90">
            Continue <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="nz-name" className={label}>Your name</label>
              <input id="nz-name" autoComplete="name" className={field} value={f.name} onChange={(e) => set("name", e.target.value)} {...aria("name")} />{msg("name")}</div>
            <div><label htmlFor="nz-company" className={label}>Company</label>
              <input id="nz-company" autoComplete="organization" className={field} value={f.company} onChange={(e) => set("company", e.target.value)} {...aria("company")} />{msg("company")}</div>
          </div>
          <div><label htmlFor="nz-email" className={label}>Work email</label>
            <input id="nz-email" type="email" autoComplete="email" className={field} value={f.email} onChange={(e) => set("email", e.target.value)} {...aria("email")} />{msg("email")}</div>
          <div><label htmlFor="nz-phone" className={label}>NZ phone <span className="font-normal text-muted-foreground">(optional, for faster follow-up)</span></label>
            <input id="nz-phone" type="tel" autoComplete="tel" className={field} value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="021 123 4567" {...aria("phone")} />{msg("phone")}</div>
          {f.hiringType === "aewv" && (
            <div><label htmlFor="nz-accr" className={label}>AEWV accreditation <span className="font-normal text-muted-foreground">(optional)</span></label>
              <select id="nz-accr" className={field} value={f.accreditation} onChange={(e) => set("accreditation", e.target.value)}>
                <option value="">Select…</option><option value="approved">Accredited employer</option><option value="applying">Applying for accreditation</option><option value="not_yet">Not yet started</option><option value="not_sure">Not sure</option>
              </select></div>
          )}
          {serverError && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{serverError}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={() => { setErrors({}); setStep(1); }} className="h-12 rounded-md border border-input px-5 font-semibold">Back</button>
            <button type="submit" disabled={submitting} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…</> : <>Submit vacancy <ArrowRight className="h-4 w-4" aria-hidden /></>}
            </button>
          </div>
        </>
      )}

      <p className="flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-primary" aria-hidden />
        <span>{NZ_FACTS.responseMicrocopy} By submitting you agree to our <Link to="/privacy" className="underline">Privacy Policy</Link>. We do not give immigration advice.</span></p>
    </form>
  );
};
export default NzVacancyForm;
