// "Get deadline alerts" signup: gives students a reason to come back. Stored in intent_leads (anonymous insert is allowed by RLS).
import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/track";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DeadlineAlerts = ({ placement }: { placement: string }) => {
  const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [levels, setLevels] = useState<string[]>(["bachelor"]);
  const [consent, setConsent] = useState(false); const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [done, setDone] = useState(false);
  const toggle = (l: string) => setLevels((s) => (s.includes(l) ? s.filter((x) => x !== l) : [...s, l]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (!EMAIL_RE.test(email.trim())) return setErr("Enter a valid email address.");
    if (phone.trim() && !/^\+?\d[\d\s-]{6,16}$/.test(phone.trim())) return setErr("Enter a valid WhatsApp number or leave it blank.");
    if (!levels.length) return setErr("Choose bachelor's, master's or both.");
    if (!consent) return setErr("Please tick the box so we may send you alerts.");
    if (hp) { setDone(true); return; }
    setBusy(true);
    const { error } = await supabase.from("intent_leads").insert([{
      full_name: "Italy alerts subscriber", email: email.trim(), phone: phone.trim() || null, route: "B2C_Student", confidence_score: 1,
      intent_query: `Italy deadline alerts: ${levels.join(" + ")}`, detected_keywords: ["italy", "deadline-alerts", ...levels],
      metadata: { source: "italy-deadline-alerts", placement, levels, consent_to_contact: true, consent_at: new Date().toISOString() },
    }]);
    setBusy(false);
    if (error) return setErr("We could not save your signup. Please try again in a moment.");
    track("generate_lead", { market: "italy_alerts", placement, levels: levels.join(",") });
    setDone(true);
  };

  if (done) return (
    <div role="status" className="rounded-lg border border-green-600/40 bg-green-50 p-5 text-green-900">
      <CheckCircle2 className="mb-2 h-6 w-6" aria-hidden /><p className="font-bold">You are on the list.</p>
      <p className="text-sm">We will contact you when a new call opens, a date is announced, or a deadline gets close.</p>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate aria-label="Get Italy deadline alerts" className="relative rounded-lg border border-border bg-card p-5">
      <p className="flex items-center gap-2 text-lg font-bold text-primary"><Bell className="h-5 w-5" aria-hidden /> Get Italy deadline alerts</p>
      <p className="mt-1 text-sm text-muted-foreground">New calls, announced dates and closing-soon reminders. Free.</p>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label htmlFor={`it-hp-${placement}`}>Leave empty</label><input id={`it-hp-${placement}`} tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div><label htmlFor={`it-em-${placement}`} className="text-sm font-medium">Email</label>
          <input id={`it-em-${placement}`} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
        <div><label htmlFor={`it-ph-${placement}`} className="text-sm font-medium">WhatsApp <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id={`it-ph-${placement}`} type="tel" autoComplete="tel" placeholder="+977 98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
      </div>
      <fieldset className="mt-3 flex flex-wrap gap-4 text-sm"><legend className="sr-only">Levels</legend>
        {[["bachelor", "Bachelor's"], ["master", "Master's"]].map(([v, l]) => (<label key={v} className="flex items-center gap-2"><input type="checkbox" checked={levels.includes(v)} onChange={() => toggle(v)} className="h-4 w-4" />{l}</label>))}
      </fieldset>
      <label className="mt-3 flex items-start gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4" />
        <span>I agree that Recruitly Group may email me (and WhatsApp me, if I gave a number) about Italy deadlines and study options. See the <Link to="/privacy" className="underline">Privacy Policy</Link>.</span></label>
      {err && <p role="alert" className="mt-3 text-sm text-destructive">{err}</p>}
      <button type="submit" disabled={busy} className="mt-4 inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Send me alerts</button>
    </form>
  );
};
export default DeadlineAlerts;
