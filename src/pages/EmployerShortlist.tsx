// /employer/shortlist/:token — employer reviews shortlisted candidates for one vacancy and responds. No login.
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Check, Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { track } from "@/lib/track";

interface Cand { id: string; name: string; age: number | null; nationality: string | null; location: string | null; trade: string | null; position: string; stage: string; decision: string | null; note: string | null }
interface Data { job: { title: string; country: string | null; employer: string | null; openings: number | null }; candidates: Cand[] }
const DECISIONS = [["interested", "Interested"], ["interview", "Request interview"], ["pass", "Not suitable"]] as const;

export default function EmployerShortlist() {
  const { token } = useParams();
  useSEO({ title: `Candidate shortlist | ${SITE.name}`, description: "Private candidate shortlist.", canonicalUrl: `${SITE.url}/employer/shortlist`, noIndex: true });
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "invalid">("loading");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => { // keep the secret link out of Referer headers
    const m = document.createElement("meta"); m.name = "referrer"; m.content = "no-referrer"; document.head.appendChild(m);
    return () => { m.remove(); };
  }, []);

  const load = useCallback(async () => {
    const { data: d } = await supabase.rpc("employer_shortlist" as any, { p_token: token ?? "" });
    if (!d) setState("invalid"); else { setData(d as unknown as Data); setState("ok"); }
  }, [token]);
  useEffect(() => { load(); }, [load]);

  const decide = async (c: Cand, decision: string) => {
    setBusy(c.id + decision);
    const { data: ok } = await supabase.rpc("employer_decide" as any, { p_token: token ?? "", p_application: c.id, p_decision: decision, p_note: notes[c.id] ?? c.note ?? null });
    setBusy(null);
    if (ok) { track("employer_decision", { decision }); await load(); }
  };

  if (state === "loading") return <div className="pt-32 flex justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (state === "invalid" || !data) return <div className="max-w-md mx-auto pt-32 px-4 text-center"><h1 className="text-2xl font-bold mb-2">Link not available</h1><p className="text-muted-foreground">This link has expired or was withdrawn. Please contact your Recruitly Group account manager for a new one.</p></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 pt-28 pb-20">
      <p className="text-sm text-muted-foreground">{data.job.employer ?? "Employer"} · private shortlist</p>
      <h1 className="text-3xl font-bold">{data.job.title}{data.job.country ? ` — ${data.job.country}` : ""}</h1>
      <p className="text-muted-foreground mt-1 mb-6">{data.candidates.length} candidate{data.candidates.length === 1 ? "" : "s"} shortlisted{data.job.openings ? ` for ${data.job.openings} opening${data.job.openings === 1 ? "" : "s"}` : ""}. Tell us who you want to take forward; our team handles the rest.</p>

      {data.candidates.length === 0 && <p className="rounded-lg border p-4 text-muted-foreground">No candidates are shortlisted yet. We will update this page as soon as there are.</p>}
      <div className="space-y-4">
        {data.candidates.map((c) => (
          <div key={c.id} className="rounded-xl border p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">{c.name}</h2>
              {c.decision && <span className="text-sm text-green-700 flex items-center gap-1"><Check className="w-4 h-4" />{DECISIONS.find((d) => d[0] === c.decision)?.[1]}</span>}
            </div>
            <p className="text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 mt-1">
              {c.age ? <span>{c.age} years</span> : null}{c.nationality ? <span>{c.nationality}</span> : null}{c.trade ? <span>Trade: {c.trade}</span> : null}
              {c.location ? <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{c.location}</span> : null}
            </p>
            <Textarea className="mt-3" rows={2} maxLength={500} placeholder="Optional note for our team" defaultValue={c.note ?? ""} onChange={(e) => setNotes({ ...notes, [c.id]: e.target.value })} />
            <div className="flex flex-wrap gap-2 mt-3">
              {DECISIONS.map(([k, label]) => (
                <Button key={k} size="sm" variant={c.decision === k ? "default" : "outline"} disabled={busy !== null} onClick={() => decide(c, k)}>{busy === c.id + k ? <Loader2 className="w-3 h-3 animate-spin" /> : label}</Button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-xs text-muted-foreground">Personal contact details and documents are shared with you only after you confirm interest. Recruitly Group does not charge workers a placement fee.</p>
    </div>
  );
}
