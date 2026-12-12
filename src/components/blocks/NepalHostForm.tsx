// Form for organisations in Nepal that want to host a foreign intern. Saved via submit-intent-lead (source "nepal_intern_host").
import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { submitIntentLead } from "@/lib/hiringSubmit";
import { SITE } from "@/config/site";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const selectCls = "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary/40";
const TYPES = ["NGO", "INGO", "Hotel / resort", "Travel and tourism company", "Private company", "School or training institute", "Other non-government organisation"];
const COUNTS = ["1", "2", "3", "4 or more"];
const DURATIONS = ["2 months", "3 months", "4 to 6 months", "Flexible"];
const LANGS = ["English only", "English and French", "English and other (tell us below)"];
const SUPPORT = ["Workspace and supervision only", "Also a small stipend or meals", "Also accommodation", "Not sure yet"];

const NepalHostForm = () => {
  const [f, setF] = useState({ org: "", orgType: TYPES[0], city: "", contact: "", email: "", phone: "", role: "", count: COUNTS[0], duration: DURATIONS[2], language: LANGS[0], support: SUPPORT[0], note: "", consent: false });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (f.org.trim().length < 2) return setErr("Please enter your organisation name.");
    if (f.contact.trim().length < 2) return setErr("Please enter a contact person.");
    if (!EMAIL_RE.test(f.email.trim())) return setErr("Please enter a valid email address.");
    if (!f.role.trim()) return setErr("Please tell us what an intern would do.");
    if (!f.consent) return setErr("Please tick the box so we can contact you.");
    setState("sending");
    const { ok, error } = await submitIntentLead({ source: "nepal_intern_host", org: f.org.trim(), orgType: f.orgType, city: f.city.trim(), contact: f.contact.trim(), email: f.email.trim(), phone: f.phone.trim(), role: f.role.trim(), count: f.count, duration: f.duration, language: f.language, support: f.support, note: f.note, consent: true, honeypot: "" });
    if (!ok) { setState("idle"); setErr(error || `We could not save your details. Please email ${SITE.email} instead.`); return; }
    setState("done");
  }

  if (state === "done") return (
    <div className="max-w-xl rounded-md border border-border bg-card p-6" role="status">
      <CheckCircle2 className="h-8 w-8 text-success" aria-hidden />
      <h3 className="mt-3 text-xl">Thank you, we have your details</h3>
      <p className="mt-2 text-muted-foreground">Our team will contact you to talk about the tasks, dates and the kind of student you need.</p>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-4 rounded-md border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="nh-org" className="font-semibold">Organisation name</Label><Input id="nh-org" className="mt-1.5" value={f.org} onChange={(e) => set("org", e.target.value)} /></div>
        <div><Label htmlFor="nh-type" className="font-semibold">Type</Label><select id="nh-type" className={selectCls} value={f.orgType} onChange={(e) => set("orgType", e.target.value)}>{TYPES.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><Label htmlFor="nh-city" className="font-semibold">City / location</Label><Input id="nh-city" className="mt-1.5" placeholder="Kathmandu" value={f.city} onChange={(e) => set("city", e.target.value)} /></div>
        <div><Label htmlFor="nh-contact" className="font-semibold">Contact person</Label><Input id="nh-contact" className="mt-1.5" autoComplete="name" value={f.contact} onChange={(e) => set("contact", e.target.value)} /></div>
        <div><Label htmlFor="nh-email" className="font-semibold">Email</Label><Input id="nh-email" className="mt-1.5" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div><Label htmlFor="nh-phone" className="font-semibold">Phone / WhatsApp (optional)</Label><Input id="nh-phone" className="mt-1.5" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        <div><Label htmlFor="nh-count" className="font-semibold">Number of interns</Label><select id="nh-count" className={selectCls} value={f.count} onChange={(e) => set("count", e.target.value)}>{COUNTS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><Label htmlFor="nh-dur" className="font-semibold">Length</Label><select id="nh-dur" className={selectCls} value={f.duration} onChange={(e) => set("duration", e.target.value)}>{DURATIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><Label htmlFor="nh-lang" className="font-semibold">Working language</Label><select id="nh-lang" className={selectCls} value={f.language} onChange={(e) => set("language", e.target.value)}>{LANGS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div><Label htmlFor="nh-sup" className="font-semibold">What you can offer</Label><select id="nh-sup" className={selectCls} value={f.support} onChange={(e) => set("support", e.target.value)}>{SUPPORT.map((o) => <option key={o}>{o}</option>)}</select></div>
      </div>
      <div><Label htmlFor="nh-role" className="font-semibold">What would the intern do?</Label><Input id="nh-role" className="mt-1.5" maxLength={200} placeholder="Marketing for tourism projects, field data collection, reports..." value={f.role} onChange={(e) => set("role", e.target.value)} /></div>
      <div><Label htmlFor="nh-note" className="font-semibold">Anything else (optional)</Label><Input id="nh-note" className="mt-1.5" maxLength={400} value={f.note} onChange={(e) => set("note", e.target.value)} /></div>
      <label className="flex items-start gap-2 text-sm text-muted-foreground"><input type="checkbox" className="mt-1" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} /> I agree that Recruitly Group may contact me about hosting an intern.</label>
      {err && <p className="text-sm font-semibold text-destructive" role="alert">{err}</p>}
      <button type="submit" disabled={state === "sending"} className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Send</button>
    </form>
  );
};
export default NepalHostForm;
