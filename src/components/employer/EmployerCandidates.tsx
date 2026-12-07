// Candidates for a live opportunity, as the owning employer sees them: counts for every stage, named profiles only once staff shortlist.
import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { STAGES, normalizeStage } from "@/lib/pipeline";

interface Cand { id: string; name: string; age: number | null; nationality: string | null; location: string | null; trade: string | null; stage: string; decision: string | null; note: string | null }
interface Data { counts: Record<string, number>; candidates: Cand[] }
const DECISIONS = [["interested", "Interested"], ["interview", "Interview"], ["pass", "Pass"]] as const;

export default function EmployerCandidates({ oppId }: { oppId: string }) {
  const { toast } = useToast();
  const [data, setData] = useState<Data | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data: d } = await (supabase as any).rpc("employer_portal_pipeline", { p_opp: oppId });
    setData((d as Data) ?? { counts: {}, candidates: [] });
  }, [oppId]);
  useEffect(() => { void load(); }, [load]);

  const decide = async (c: Cand, decision: string) => {
    setBusy(c.id + decision);
    const { data: ok, error } = await (supabase as any).rpc("employer_portal_decide", { p_opp: oppId, p_application: c.id, p_decision: decision, p_note: notes[c.id] ?? null });
    setBusy(null);
    if (error || !ok) toast({ title: "Could not save", description: error?.message, variant: "destructive" });
    else { toast({ title: "Response sent to Recruitly" }); await load(); }
  };

  if (!data) return <div className="py-6 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;
  const counts: Record<string, number> = {};
  Object.entries(data.counts).forEach(([k, v]) => { const n = normalizeStage(k); counts[n] = (counts[n] ?? 0) + v; });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <section className="rounded-xl border bg-card p-5 mb-6">
      <h2 className="font-semibold text-lg mb-1">Candidates</h2>
      <p className="text-sm text-muted-foreground mb-3">{total === 0 ? "No applications yet." : `${total} application${total > 1 ? "s" : ""} so far. We screen everyone and show you the shortlisted candidates below.`}</p>
      {total > 0 && <div className="flex flex-wrap gap-2 mb-4">{STAGES.filter((s) => counts[s.key]).map((s) => <span key={s.key} className="text-xs rounded-full border px-3 py-1">{s.label} <b>{counts[s.key]}</b></span>)}{counts.rejected ? <span className="text-xs rounded-full border px-3 py-1 text-muted-foreground">Not selected <b>{counts.rejected}</b></span> : null}</div>}
      {data.candidates.length > 0 && (
        <ul className="space-y-3">{data.candidates.map((c) => (
          <li key={c.id} className="rounded-lg border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="font-medium">{c.name}</p><p className="text-sm text-muted-foreground">{[c.trade, c.age ? `${c.age} years` : null, c.nationality, c.location].filter(Boolean).join(" · ")}</p></div>
              {c.decision && <span className="text-xs rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1">You said: {DECISIONS.find((d) => d[0] === c.decision)?.[1]}</span>}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Input className="max-w-xs h-9" placeholder="Note (optional)" defaultValue={c.note ?? ""} onChange={(e) => setNotes((n) => ({ ...n, [c.id]: e.target.value }))} />
              {DECISIONS.map(([k, label]) => <Button key={k} size="sm" variant={c.decision === k ? "default" : "outline"} disabled={busy !== null} onClick={() => decide(c, k)}>{busy === c.id + k && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}{label}</Button>)}
            </div>
          </li>))}</ul>)}
    </section>
  );
}
