// Application form for foreign students who need an internship placement in Nepal (/intern-in-nepal).
// Saved to intent_leads through the submit-intent-lead edge function (source "nepal_intern"); staff get an alert.
import { useState } from "react";
import { Loader2, CheckCircle2, Mail } from "lucide-react";
import { submitIntentLead } from "@/lib/hiringSubmit";
import { SITE } from "@/config/site";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const selectCls = "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary/40";
const LEVELS = ["Bachelor (Licence 3 / final year)", "Master 1", "Master 2", "Other"];
const DURATIONS = ["2 months", "3 months", "4 months", "5 months", "6 months", "Longer than 6 months", "Not sure yet"];
const SECTORS = ["No preference", "NGO / INGO / development", "Hotel, tourism and hospitality", "Business development, marketing or sales", "Finance, HR or administration", "IT, design or media", "Education or social work", "Other (tell us below)"];
const AGREEMENT = ["Yes, my university needs a signed agreement", "No / not sure"];

const NepalInternForm = () => {
  const [f, setF] = useState({ name: "", email: "", phone: "", country: "", university: "", field: "", level: LEVELS[2], duration: DURATIONS[1], start: "", sector: SECTORS[0], agreement: AGREEMENT[0], note: "", consent: false });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (f.name.trim().length < 2) return setErr("Please enter your name.");
    if (!EMAIL_RE.test(f.email.trim())) return setErr("Please enter a valid email address.");
    if (!f.university.trim() || !f.field.trim()) return setErr("Please tell us your university and your field of study.");
    if (!f.consent) return setErr("Please tick the box so we can contact you about your internship.");
    setState("sending");
    const { ok, error } = await submitIntentLead({
      source: "nepal_intern", fullName: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), country: f.country.trim(), university: f.university.trim(),
      field: f.field.trim(), level: f.level, duration: f.duration, start: f.start.trim(), sector: f.sector, agreement: f.agreement, note: f.note, consent: true, honeypot: "",
    });
    if (!ok) { setState("idle"); setErr(error || `We could not save your application. Please email ${SITE.email} instead.`); return; }
    setState("done");
  }

  if (state === "done") return (
    <div className="max-w-xl rounded-md border border-border bg-card p-6" role="status">
      <CheckCircle2 className="h-8 w-8 text-success" aria-hidden />
      <h3 className="mt-3 text-xl">Thank you, we have your application</h3>
      <p className="mt-2 text-muted-foreground">We will email you to talk about your programme's requirements, your dates and suitable host organisations. No payment is taken at this stage.</p>
      <a href={`mailto:${SITE.email}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-success"><Mail className="h-4 w-4" aria-hidden /> {SITE.email}</a>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-4 rounded-md border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="ni-name" className="font-semibold">Full name</Label><Input id="ni-name" className="mt-1.5" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><Label htmlFor="ni-email" className="font-semibold">Email</Label><Input id="ni-email" className="mt-1.5" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div><Label htmlFor="ni-phone" className="font-semibold">WhatsApp / phone (optional)</Label><Input id="ni-phone" className="mt-1.5" inputMode="tel" autoComplete="tel" placeholder="+33 ..." value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        <div><Label htmlFor="ni-country" className="font-semibold">Country you study in</Label><Input id="ni-country" className="mt-1.5" placeholder="France" value={f.country} onChange={(e) => set("country", e.target.value)} /></div>
        <div><Label htmlFor="ni-uni" className="font-semibold">University / school</Label><Input id="ni-uni" className="mt-1.5" value={f.university} onChange={(e) => set("university", e.target.value)} /></div>
        <div><Label htmlFor="ni-field" className="font-semibold">Programme / field of study</Label><Input id="ni-field" className="mt-1.5" placeholder="Master in International Business" value={f.field} onChange={(e) => set("field", e.target.value)} /></div>
        <div><Label htmlFor="ni-level" className="font-semibold">Level</Label><select id="ni-level" className={selectCls} value={f.level} onChange={(e) => set("level", e.target.value)}>{LEVELS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><Label htmlFor="ni-dur" className="font-semibold">Internship length required</Label><select id="ni-dur" className={selectCls} value={f.duration} onChange={(e) => set("duration", e.target.value)}>{DURATIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><Label htmlFor="ni-start" className="font-semibold">Preferred start (month and year)</Label><Input id="ni-start" className="mt-1.5" placeholder="April 2027" value={f.start} onChange={(e) => set("start", e.target.value)} /></div>
        <div><Label htmlFor="ni-sector" className="font-semibold">Type of host organisation</Label><select id="ni-sector" className={selectCls} value={f.sector} onChange={(e) => set("sector", e.target.value)}>{SECTORS.map((o) => <option key={o}>{o}</option>)}</select></div>
      </div>
      <div><Label htmlFor="ni-agr" className="font-semibold">Does your university require an internship agreement (convention de stage)?</Label><select id="ni-agr" className={selectCls} value={f.agreement} onChange={(e) => set("agreement", e.target.value)}>{AGREEMENT.map((o) => <option key={o}>{o}</option>)}</select></div>
      <div><Label htmlFor="ni-note" className="font-semibold">Your skills, rules of your programme, or anything else (optional)</Label><Input id="ni-note" className="mt-1.5" maxLength={400} value={f.note} onChange={(e) => set("note", e.target.value)} /></div>
      <label className="flex items-start gap-2 text-sm text-muted-foreground"><input type="checkbox" className="mt-1" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} /> I agree that Recruitly Group may contact me about this internship by email, phone or WhatsApp.</label>
      {err && <p className="text-sm font-semibold text-destructive" role="alert">{err}</p>}
      <button type="submit" disabled={state === "sending"} className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Send application</button>
    </form>
  );
};
export default NepalInternForm;
