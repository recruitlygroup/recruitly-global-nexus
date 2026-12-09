import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSEO } from "@/hooks/useSEO";

// Staff landing page for the "waiting for your decision" links in the alert email. Opening the link only shows the
// opportunity; a decision needs a button press, so email scanners that pre-open links cannot approve anything.
interface Opp { status: string; job_title: string | null; country: string | null; category: string | null; summary: string | null; description: string | null; vacancies: number | null; salary_display: string | null; contract_period: string | null; deadline: string | null; message_to_staff: string | null }
interface Employer { company_name: string; country: string | null; contact_name: string | null }
type Decision = "approve" | "changes_requested" | "rejected";

const ReviewOpportunity = () => {
  useSEO({ title: "Review opportunity | Recruitly Group", description: "Staff review of an employer opportunity.", canonicalUrl: "https://www.recruitlygroup.com/review-opportunity", noIndex: true });
  const token = useSearchParams()[0].get("t") ?? "";
  const [state, setState] = useState<"loading" | "ready" | "invalid" | "done">("loading");
  const [opp, setOpp] = useState<Opp | null>(null);
  const [emp, setEmp] = useState<Employer | null>(null);
  const [ref, setRef] = useState(""); const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [done, setDone] = useState<Decision | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("opportunity-review", { body: { action: "preview", token } });
        if (error || !data?.opportunity) return setState("invalid");
        setOpp(data.opportunity); setEmp(data.employer ?? null); setState("ready");
      } catch { setState("invalid"); }
    })();
  }, [token]);

  const decide = async (decision: Decision) => {
    setBusy(true); setErr("");
    try {
      const { data, error } = await supabase.functions.invoke("opportunity-review", { body: { action: "decide", token, decision, ref, note } });
      if (error || !data?.ok) {
        let msg = "Could not save the decision.";
        try { const b = await (error as { context?: Response })?.context?.json(); if (b?.error) msg = b.error; } catch { /* keep default */ }
        if (data?.error) msg = data.error;
        setErr(msg);
      } else { setDone(decision); setState("done"); }
    } catch { setErr("Could not save the decision."); }
    setBusy(false);
  };

  if (state === "loading") return <main className="mx-auto max-w-2xl px-4 py-20 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" aria-label="Loading" /></main>;
  if (state === "invalid" || token.length < 20) return (
    <main className="mx-auto max-w-lg px-4 py-20 text-center">
      <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-amber-500" aria-hidden="true" />
      <h1 className="mb-2 text-2xl font-bold">This link is not valid</h1>
      <p className="mb-6 text-muted-foreground">It may have expired. Open the admin to review the opportunity.</p>
      <Link to="/admin-recruitly-secure" className="font-semibold text-primary underline">Open the admin</Link>
    </main>
  );
  if (state === "done") return (
    <main className="mx-auto max-w-lg px-4 py-20 text-center">
      <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-600" aria-hidden="true" />
      <h1 className="mb-2 text-2xl font-bold">{done === "approve" ? "Approved and published" : done === "rejected" ? "Rejected" : "Changes requested"}</h1>
      <p className="mb-6 text-muted-foreground">The employer has been emailed. This link no longer works.</p>
      <Link to="/admin-recruitly-secure" className="font-semibold text-primary underline">Open the admin</Link>
    </main>
  );

  const waiting = opp?.status === "in_review";
  const row = (k: string, v: string | number | null) => v ? <div className="grid grid-cols-3 gap-2 border-b py-2 text-sm"><dt className="font-semibold">{k}</dt><dd className="col-span-2 whitespace-pre-line">{v}</dd></div> : null;
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-1 text-2xl font-bold">{opp?.job_title ?? "Untitled opportunity"}</h1>
      <p className="mb-4 text-muted-foreground">{emp?.company_name ?? "Employer"}{emp?.contact_name ? ` · ${emp.contact_name}` : ""}</p>
      <dl className="mb-6">
        {row("Country", opp?.country ?? null)}{row("Category", opp?.category ?? null)}{row("Openings", opp?.vacancies ?? null)}
        {row("Salary", opp?.salary_display ?? null)}{row("Contract", opp?.contract_period ?? null)}{row("Deadline", opp?.deadline ?? null)}
        {row("Summary", opp?.summary ?? null)}{row("Description", opp?.description ?? null)}{row("Message to staff", opp?.message_to_staff ?? null)}
      </dl>
      {!waiting ? <p className="rounded-md bg-muted p-4">This opportunity is no longer waiting for review (status: {opp?.status}).</p> : (
        <div className="space-y-4">
          <div>
            <label htmlFor="ref" className="mb-1 block text-sm font-semibold">Demand letter / authorisation reference (required to approve)</label>
            <input id="ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. DL-2026-0142" className="w-full rounded-md border px-3 py-2" />
            <p className="mt-1 text-xs text-muted-foreground">Approving records the compliance sign-off and publishes the listing on the public site.</p>
          </div>
          <div>
            <label htmlFor="note" className="mb-1 block text-sm font-semibold">Note to the employer (required to ask for changes or reject)</label>
            <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="w-full rounded-md border px-3 py-2" />
          </div>
          {err && <p role="alert" className="text-sm font-semibold text-red-600">{err}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={busy || !ref.trim()} onClick={() => decide("approve")} className="rounded-md bg-emerald-600 px-5 py-2.5 font-bold text-white disabled:opacity-50">Approve and publish</button>
            <button type="button" disabled={busy || !note.trim()} onClick={() => decide("changes_requested")} className="rounded-md border px-5 py-2.5 font-bold disabled:opacity-50">Request changes</button>
            <button type="button" disabled={busy || !note.trim()} onClick={() => decide("rejected")} className="rounded-md border border-red-300 px-5 py-2.5 font-bold text-red-700 disabled:opacity-50">Reject</button>
          </div>
        </div>
      )}
    </main>
  );
};
export default ReviewOpportunity;
