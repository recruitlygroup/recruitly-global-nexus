// /track — candidates check their application stage with the tracking code and the last 4 digits of their phone number.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { STAGES, TERMINALS, isTerminal, normalizeStage, stageIndex } from "@/lib/pipeline";
import { track } from "@/lib/track";

interface Result { position: string; country: string | null; stage: string; applied_at: string; updated_at: string; history: { stage: string; at: string }[] }
const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function TrackApplication() {
  useSEO({ title: `Track your application | ${SITE.name}`, description: "Check the status of your job application with your tracking code.", canonicalUrl: `${SITE.url}/track`, noIndex: true });
  const [code, setCode] = useState("");
  const [last4, setLast4] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const [miss, setMiss] = useState(false);
  const [locked, setLocked] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMiss(false); setLocked(false); setRes(null);
    const { data, error } = await supabase.rpc("track_application" as any, { p_code: code.trim(), p_last4: last4.trim() });
    setBusy(false);
    track("application_track", { found: !!data });
    if ((data as any)?.locked) setLocked(true);
    else if (error || !data) setMiss(true);
    else setRes(data as unknown as Result);
  };

  const stage = res ? normalizeStage(res.stage) : "";
  const idx = res ? stageIndex(res.stage) : -1;
  const when = (key: string) => res?.history.filter((h) => normalizeStage(h.stage) === key).pop()?.at;

  return (
    <div className="max-w-xl mx-auto px-4 pt-28 pb-20">
      <h1 className="text-3xl font-bold mb-2">Track your application</h1>
      <p className="text-muted-foreground mb-6">Enter the code shown after you applied and the last 4 digits of the WhatsApp or Telegram number on your application.</p>
      <form onSubmit={submit} className="grid sm:grid-cols-[1fr_8rem_auto] gap-3 items-end mb-6">
        <div><Label htmlFor="tc">Tracking code</Label><Input id="tc" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={8} placeholder="e.g. K7M2QX9P" className="font-mono" required /></div>
        <div><Label htmlFor="l4">Phone, last 4</Label><Input id="l4" inputMode="numeric" value={last4} onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))} maxLength={4} placeholder="1234" required /></div>
        <Button type="submit" disabled={busy || code.length < 8 || last4.length < 4}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check"}</Button>
      </form>

      {locked && <p className="rounded-lg border border-destructive/40 p-3 text-sm">Too many attempts. Please wait 15 minutes and try again, or <a className="underline" href={SITE.whatsappUrl}>message us on WhatsApp</a>.</p>}

      {miss && <p className="rounded-lg border border-destructive/40 p-3 text-sm">We could not find an application with those details. Check the code and the last 4 digits, or <a className="underline" href={SITE.whatsappUrl}>message us on WhatsApp</a>.</p>}

      {res && (
        <div className="rounded-xl border p-5">
          <p className="text-sm text-muted-foreground">Applied {day(res.applied_at)}</p>
          <h2 className="text-xl font-semibold">{res.position}{res.country ? ` · ${res.country}` : ""}</h2>
          {isTerminal(stage) ? (
            <p className="mt-4 flex items-center gap-2"><XCircle className="w-5 h-5 text-muted-foreground" />{TERMINALS.find((t) => t.key === stage)?.label}. <Link className="underline" to="/jobs">See other jobs</Link></p>
          ) : (
            <ol className="mt-4 space-y-3">
              {STAGES.map((s, i) => (
                <li key={s.key} className="flex gap-3">
                  <span className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${i < idx ? "bg-green-600 text-white" : i === idx ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i < idx ? <Check className="w-4 h-4" /> : i + 1}</span>
                  <span className={i > idx ? "text-muted-foreground" : ""}>
                    <strong>{s.label}</strong>{when(s.key) ? <span className="text-xs text-muted-foreground"> · {day(when(s.key)!)}</span> : null}
                    {i === idx && <span className="block text-sm text-muted-foreground">{s.hint}</span>}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-5 text-xs text-muted-foreground">Recruitly Group never charges workers a placement fee. Permit decisions are made by the authorities.</p>
        </div>
      )}
    </div>
  );
}
