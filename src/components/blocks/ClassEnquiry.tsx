// Class enquiry form for the /learn pages. Saves to intent_leads (route B2C_Student) and offers a WhatsApp hand-off.
import { useState } from "react";
import { MessageCircle, Loader2, CheckCircle2 } from "lucide-react";
import { submitIntentLead } from "@/lib/hiringSubmit";
import { SITE } from "@/config/site";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const NEPAL_MOBILE = /^(\+?977)?9[78]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const selectCls = "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary/40";

const ClassEnquiry = ({ course, options, levelLabel, levels }: { course: string; options: string[]; levelLabel?: string; levels?: string[] }) => {
  const [f, setF] = useState({ name: "", phone: "", email: "", interest: options[0] ?? "", level: levels?.[0] ?? "", mode: "Either", note: "", consent: false });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  const wa = `${SITE.whatsappUrl}?text=${encodeURIComponent(`Hi Recruitly Group, I'm interested in: ${f.interest || course}.\nName: ${f.name || "-"}\nPreferred mode: ${f.mode}`)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (f.name.trim().length < 2) return setErr("Please enter your name.");
    if (!NEPAL_MOBILE.test(f.phone.replace(/[\s-]/g, ""))) return setErr("Please enter a valid mobile number (WhatsApp preferred).");
    if (f.email && !EMAIL_RE.test(f.email)) return setErr("That email address does not look right.");
    if (!f.consent) return setErr("Please tick the box so we can contact you about this course.");
    setState("sending");
    const { ok } = await submitIntentLead({ source: "class_enquiry", fullName: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), course, interest: f.interest, level: f.level, mode: f.mode, note: f.note, consent: true, honeypot: "" });
    if (!ok) { setState("error"); setErr("We could not save your enquiry. Please message us on WhatsApp instead."); return; }
    setState("done");
  }

  if (state === "done") return (
    <div className="max-w-xl rounded-md border border-border bg-card p-6" role="status">
      <CheckCircle2 className="h-8 w-8 text-success" aria-hidden />
      <h3 className="mt-3 text-xl">Thank you, we have your enquiry</h3>
      <p className="mt-2 text-muted-foreground">Our team will contact you to arrange your free level check or demo class and to share current batch dates and fees.</p>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-success"><MessageCircle className="h-4 w-4" aria-hidden /> Message us on WhatsApp now</a>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4 rounded-md border border-border bg-card p-6">
      <div><Label htmlFor="ce-name" className="font-semibold">Full name</Label><Input id="ce-name" className="mt-1.5" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="ce-phone" className="font-semibold">Mobile / WhatsApp</Label><Input id="ce-phone" className="mt-1.5" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        <div><Label htmlFor="ce-email" className="font-semibold">Email (optional)</Label><Input id="ce-email" className="mt-1.5" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
      </div>
      <div><Label htmlFor="ce-interest" className="font-semibold">I am interested in</Label>
        <select id="ce-interest" className={selectCls} value={f.interest} onChange={(e) => set("interest", e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></div>
      {levels && <div><Label htmlFor="ce-level" className="font-semibold">{levelLabel ?? "My current level"}</Label>
        <select id="ce-level" className={selectCls} value={f.level} onChange={(e) => set("level", e.target.value)}>{levels.map((o) => <option key={o}>{o}</option>)}</select></div>}
      <div><Label htmlFor="ce-mode" className="font-semibold">Preferred way to learn</Label>
        <select id="ce-mode" className={selectCls} value={f.mode} onChange={(e) => set("mode", e.target.value)}>{["Either", "In class (Nepal)", "Online"].map((o) => <option key={o}>{o}</option>)}</select></div>
      <div><Label htmlFor="ce-note" className="font-semibold">Anything we should know (optional)</Label><Input id="ce-note" className="mt-1.5" maxLength={300} value={f.note} onChange={(e) => set("note", e.target.value)} /></div>
      <label className="flex items-start gap-2 text-sm text-muted-foreground"><input type="checkbox" className="mt-1" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} /> I agree that Recruitly Group may contact me about this course by phone, WhatsApp or email.</label>
      {err && <p className="text-sm font-semibold text-destructive" role="alert">{err}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === "sending"} className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Send enquiry</button>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-success"><MessageCircle className="h-4 w-4" aria-hidden /> or WhatsApp us</a>
      </div>
    </form>
  );
};
export default ClassEnquiry;
