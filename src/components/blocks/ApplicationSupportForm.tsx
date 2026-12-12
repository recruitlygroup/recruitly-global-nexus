// Request form for paid application support (/application-support). Saved via submit-intent-lead (source "application_support").
import { useState } from "react";
import { MessageCircle, Loader2, CheckCircle2 } from "lucide-react";
import { submitIntentLead } from "@/lib/hiringSubmit";
import { SITE } from "@/config/site";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const NEPAL_MOBILE = /^(\+?977)?9[78]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const selectCls = "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary/40";
const SERVICES = ["Profile and shortlist call", "Document check", "Statement of purpose review", "Visa file check", "More than one of these", "Not sure yet"];
const STAGES = ["Just starting", "Shortlisting universities", "Preparing documents", "Applied, waiting", "Admitted, preparing visa"];

const ApplicationSupportForm = () => {
  const [f, setF] = useState({ name: "", phone: "", email: "", service: SERVICES[0], country: "", stage: STAGES[0], score: "", note: "", consent: false });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));
  const wa = `${SITE.whatsappUrl}?text=${encodeURIComponent(`Hi Recruitly Group, I would like application support: ${f.service}.\nName: ${f.name || "-"}`)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (f.name.trim().length < 2) return setErr("Please enter your name.");
    if (!NEPAL_MOBILE.test(f.phone.replace(/[\s-]/g, ""))) return setErr("Please enter a valid mobile number (WhatsApp preferred).");
    if (f.email && !EMAIL_RE.test(f.email)) return setErr("That email address does not look right.");
    if (!f.consent) return setErr("Please tick the box so we can contact you.");
    setState("sending");
    const { ok } = await submitIntentLead({ source: "application_support", fullName: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), service: f.service, country: f.country.trim(), stage: f.stage, score: f.score.trim(), note: f.note, consent: true, honeypot: "" });
    if (!ok) { setState("idle"); setErr("We could not save your request. Please message us on WhatsApp instead."); return; }
    setState("done");
  }

  if (state === "done") return (
    <div className="max-w-xl rounded-md border border-border bg-card p-6" role="status">
      <CheckCircle2 className="h-8 w-8 text-success" aria-hidden />
      <h3 className="mt-3 text-xl">Thank you, we have your request</h3>
      <p className="mt-2 text-muted-foreground">A counsellor will contact you to explain the service and its fee. You decide after that. Nothing is charged through this form.</p>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-success"><MessageCircle className="h-4 w-4" aria-hidden /> Message us on WhatsApp now</a>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4 rounded-md border border-border bg-card p-6">
      <div><Label htmlFor="as-name" className="font-semibold">Full name</Label><Input id="as-name" className="mt-1.5" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="as-phone" className="font-semibold">Mobile / WhatsApp</Label><Input id="as-phone" className="mt-1.5" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        <div><Label htmlFor="as-email" className="font-semibold">Email (optional)</Label><Input id="as-email" className="mt-1.5" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
      </div>
      <div><Label htmlFor="as-service" className="font-semibold">Help I want</Label><select id="as-service" className={selectCls} value={f.service} onChange={(e) => set("service", e.target.value)}>{SERVICES.map((o) => <option key={o}>{o}</option>)}</select></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="as-country" className="font-semibold">Country I am applying to</Label><Input id="as-country" className="mt-1.5" placeholder="Italy" value={f.country} onChange={(e) => set("country", e.target.value)} /></div>
        <div><Label htmlFor="as-stage" className="font-semibold">Where I am now</Label><select id="as-stage" className={selectCls} value={f.stage} onChange={(e) => set("stage", e.target.value)}>{STAGES.map((o) => <option key={o}>{o}</option>)}</select></div>
      </div>
      <div><Label htmlFor="as-score" className="font-semibold">My WiseScore (optional)</Label><Input id="as-score" className="mt-1.5" inputMode="numeric" maxLength={3} value={f.score} onChange={(e) => set("score", e.target.value)} /></div>
      <div><Label htmlFor="as-note" className="font-semibold">Anything we should know (optional)</Label><Input id="as-note" className="mt-1.5" maxLength={300} value={f.note} onChange={(e) => set("note", e.target.value)} /></div>
      <label className="flex items-start gap-2 text-sm text-muted-foreground"><input type="checkbox" className="mt-1" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} /> I agree that Recruitly Group may contact me about this by phone, WhatsApp or email.</label>
      {err && <p className="text-sm font-semibold text-destructive" role="alert">{err}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === "sending"} className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Send request</button>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-success"><MessageCircle className="h-4 w-4" aria-hidden /> or WhatsApp us</a>
      </div>
    </form>
  );
};
export default ApplicationSupportForm;
