// "System" tab: shows which Supabase edge functions answer, so problems like "form service could not be reached"
// are visible in one place instead of surfacing as random toasts. Uses OPTIONS requests only (no side effects, no data written).
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const FUNCTIONS: { name: string; used: string }[] = [
  { name: "admin-actions", used: "Admin stats, consultations, partners, WiseScore and visa tables" },
  { name: "blog-admin", used: "Writing and publishing blog posts" },
  { name: "submit-b2b-lead", used: "Australia / New Zealand employer forms" },
  { name: "submit-cee-lead", used: "CEE predictor lead capture and alerts" },
  { name: "submit-consultation", used: "Consultation requests" },
  { name: "submit-wisescore", used: "WiseScore submissions" },
  { name: "send-staff-alerts", used: "Email alerts to staff" },
  { name: "upload-resume", used: "CV uploads" },
  { name: "smart-intent", used: "Homepage assistant" },
];
type State = "checking" | "up" | "down";

export default function AdminSystemTab() {
  const [res, setRes] = useState<Record<string, State>>({});
  const run = useCallback(async () => {
    setRes(Object.fromEntries(FUNCTIONS.map((f) => [f.name, "checking" as State])));
    await Promise.all(FUNCTIONS.map(async (f) => {
      let st: State = "down";
      try {
        const r = await fetch(`${BASE}/functions/v1/${f.name}`, { method: "OPTIONS", headers: { apikey: KEY, "Access-Control-Request-Method": "POST" }, signal: AbortSignal.timeout(8000) });
        st = r.status === 404 ? "down" : "up";
      } catch { st = "down"; }
      setRes((p) => ({ ...p, [f.name]: st }));
    }));
  }, []);
  useEffect(() => { void run(); }, [run]);

  const down = FUNCTIONS.filter((f) => res[f.name] === "down");
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold">Backend functions</h3>
        <Button variant="outline" size="sm" onClick={run} className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white"><RefreshCw className="w-4 h-4 mr-1" />Check again</Button>
      </div>
      {down.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100 space-y-1">
          <p className="font-semibold">{down.length} function{down.length > 1 ? "s" : ""} did not answer: {down.map((d) => d.name).join(", ")}</p>
          <p className="text-amber-100/80">"Did not answer" means the function is not deployed on this Supabase project, or the browser was blocked from reaching it. Deploy with <code>supabase functions deploy {down[0].name}</code> (use <code>--no-verify-jwt</code> for the public forms), then check again. See the Edge Functions logs in Supabase for errors.</p>
        </div>
      )}
      <ul className="divide-y divide-white/10 rounded-lg border border-white/10">
        {FUNCTIONS.map((f) => (
          <li key={f.name} className="flex items-center justify-between gap-3 px-4 py-3">
            <div><p className="text-white text-sm font-mono">{f.name}</p><p className="text-xs text-white/50">{f.used}</p></div>
            {res[f.name] === "checking" || !res[f.name] ? <Loader2 className="w-4 h-4 animate-spin text-white/50" />
              : res[f.name] === "up" ? <span className="flex items-center gap-1 text-emerald-400 text-sm"><CheckCircle2 className="w-4 h-4" />Reachable</span>
              : <span className="flex items-center gap-1 text-red-400 text-sm"><XCircle className="w-4 h-4" />Not reachable</span>}
          </li>
        ))}
      </ul>
      <p className="text-xs text-white/40">This checks that each function answers; it does not run it. A reachable function can still fail on a missing secret, so use the Supabase function logs for errors.</p>
    </div>
  );
}
