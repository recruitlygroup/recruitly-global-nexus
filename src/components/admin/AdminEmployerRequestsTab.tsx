// Staff review queue for employer / agency opportunities, plus approval of employer accounts.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { SectionForm } from "@/components/employer/OppSections";
import { SECTIONS, STATUS, readiness, type EmployerAccount, type EmployerOpp } from "@/lib/employerOpp";

const db = supabase as any;
const CONTENT_KEYS = ["job_title", "country", "country_code", "category", "opportunity_type", "summary", "description", "responsibilities", "min_experience_years", "skills", "languages",
  "contract_period", "working_hours", "accommodation", "food", "transport", "start_date", "deadline", "vacancies", "gender", "nationality", "salary_min", "salary_max", "salary_currency", "salary_display", "process_steps", "message_to_staff"];
const OUTLINE = "bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white";
const day = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—");

export default function AdminEmployerRequestsTab() {
  const { toast } = useToast();
  const [view, setView] = useState<"opps" | "accounts">("opps");
  const [filter, setFilter] = useState("in_review");
  const [opps, setOpps] = useState<EmployerOpp[]>([]);
  const [accounts, setAccounts] = useState<EmployerAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<EmployerOpp | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [o, a] = await Promise.all([
      db.from("employer_opportunities").select("*").order("submitted_at", { ascending: false, nullsFirst: false }).order("updated_at", { ascending: false }).limit(500),
      db.from("employer_accounts").select("*").order("created_at", { ascending: false }).limit(500),
    ]);
    if (o.error || a.error) toast({ title: "Could not load", description: (o.error ?? a.error).message + " — has migration 20261208000001 been run?", variant: "destructive" });
    setOpps((o.data ?? []) as EmployerOpp[]); setAccounts((a.data ?? []) as EmployerAccount[]); setLoading(false);
  }, [toast]);
  useEffect(() => { void load(); }, [load]);

  const acct = useMemo(() => Object.fromEntries(accounts.map((a) => [a.user_id, a])), [accounts]);
  const counts = useMemo(() => opps.reduce<Record<string, number>>((m, o) => ({ ...m, [o.status]: (m[o.status] ?? 0) + 1 }), {}), [opps]);
  const shown = filter === "all" ? opps : opps.filter((o) => o.status === filter);
  const pendingAccounts = accounts.filter((a) => a.status === "pending").length;

  const setAccount = async (a: EmployerAccount, status: EmployerAccount["status"]) => {
    const { error } = await db.from("employer_accounts").update({ status }).eq("user_id", a.user_id);
    if (error) toast({ title: "Could not update", description: error.message, variant: "destructive" }); else { toast({ title: `${a.company_name}: ${status}` }); void load(); }
  };

  const tab = (v: "opps" | "accounts", label: string, n?: number) => (
    <button type="button" onClick={() => setView(v)} className={`rounded-lg px-3 py-1.5 text-sm ${view === v ? "bg-[#fbbf24] text-[#0a192f] font-semibold" : "text-white/70 hover:bg-white/10"}`}>{label}{!!n && <span className="ml-1.5 rounded-full bg-red-500 text-white text-[10px] px-1.5 py-0.5">{n}</span>}</button>);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">{tab("opps", "Opportunities", counts.in_review)}{tab("accounts", "Accounts", pendingAccounts)}</div>
        <Button variant="outline" size="sm" onClick={load} className={OUTLINE}><RefreshCw className="w-4 h-4 mr-1" />Refresh</Button>
      </div>

      {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#fbbf24]" /></div> : view === "accounts" ? (
        <div className="rounded-lg border border-white/10 divide-y divide-white/10">
          {accounts.length === 0 && <p className="p-8 text-center text-white/40 text-sm">No employer accounts yet. Share /employer/portal with employers and agencies.</p>}
          {accounts.map((a) => (
            <div key={a.user_id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0"><p className="text-white font-medium">{a.company_name} <span className="text-xs text-white/40 ml-1">{a.account_type}</span></p>
                <p className="text-xs text-white/50">{[a.contact_name, a.phone, a.country, a.website].filter(Boolean).join(" · ")} · joined {day(a.created_at)}</p></div>
              <div className="flex items-center gap-2">
                <span className={`text-xs rounded-full px-2 py-0.5 ${a.status === "approved" ? "bg-emerald-500/20 text-emerald-300" : a.status === "pending" ? "bg-amber-500/20 text-amber-300" : "bg-red-500/20 text-red-300"}`}>{a.status}</span>
                {a.status !== "approved" && <Button size="sm" onClick={() => setAccount(a, "approved")} className="bg-[#fbbf24] text-[#0a192f] hover:bg-[#f59e0b]">Approve</Button>}
                {a.status === "approved" && <Button size="sm" variant="outline" className={OUTLINE} onClick={() => setAccount(a, "suspended")}>Suspend</Button>}
              </div>
            </div>))}
        </div>
      ) : (<>
        <div className="flex flex-wrap gap-2">
          {[["in_review", "Needs review"], ["changes_requested", "Changes requested"], ["live", "Live"], ["draft", "Drafts"], ["rejected", "Rejected"], ["archived", "Archived"], ["all", "All"]].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={`rounded-full px-3 py-1.5 text-xs border ${filter === k ? "bg-[#fbbf24] text-[#0a192f] border-[#fbbf24] font-semibold" : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10"}`}>{l}{k !== "all" && <span className="ml-1.5 opacity-60">{counts[k] ?? 0}</span>}</button>))}
        </div>
        <div className="rounded-lg border border-white/10 divide-y divide-white/10">
          {shown.length === 0 && <p className="p-8 text-center text-white/40 text-sm">Nothing here.</p>}
          {shown.map((o) => (
            <button key={o.id} type="button" onClick={() => setSel(o)} className="w-full text-left flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-white/5">
              <div className="min-w-0"><p className="text-white font-medium truncate">{o.job_title || "Untitled"} <span className="text-white/40 font-normal">· {o.country ?? "no country"}</span></p>
                <p className="text-xs text-white/50">{acct[o.owner_id]?.company_name ?? "Unknown employer"} · {o.vacancies ?? "?"} openings · submitted {day(o.submitted_at)}</p></div>
              <span className={`text-xs font-medium border rounded-full px-2.5 py-1 ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
            </button>))}
        </div>
      </>)}

      {sel && <ReviewDialog opp={sel} account={acct[sel.owner_id]} onClose={() => setSel(null)} onChanged={() => { setSel(null); void load(); }} />}
    </div>
  );
}

function ReviewDialog({ opp, account, onClose, onChanged }: { opp: EmployerOpp; account?: EmployerAccount; onClose: () => void; onChanged: () => void }) {
  const { toast } = useToast();
  const [o, setO] = useState<Partial<EmployerOpp>>(opp);
  const [note, setNote] = useState(opp.review_note ?? "");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [slug, setSlug] = useState<string | null>(null);
  const [published, setPublished] = useState(false);
  const checks = readiness(o);

  const saveEdits = async () => {
    const patch = Object.fromEntries(CONTENT_KEYS.map((k) => [k, (o as any)[k] === "" ? null : (o as any)[k]]));
    const { error } = await db.from("employer_opportunities").update(patch).eq("id", opp.id);
    if (error) throw error;
  };
  const run = async (label: string, fn: () => Promise<void>, close = true) => {
    setBusy(true);
    try { await saveEdits(); await fn(); toast({ title: label }); if (close) onChanged(); }
    catch (e: any) { toast({ title: "Could not complete", description: e?.message ?? String(e), variant: "destructive" }); }
    finally { setBusy(false); }
  };
  const decide = (d: "changes_requested" | "rejected") => run(d === "rejected" ? "Rejected" : "Sent back to employer", async () => {
    const { error } = await db.rpc("admin_review_opportunity", { p_id: opp.id, p_decision: d, p_note: note }); if (error) throw error; });
  const approve = (demandRef = ref) => run(demandRef ? "Approved and published" : "Live listing updated", async () => {
    const { data, error } = await db.rpc("admin_approve_opportunity", { p_id: opp.id, p_demand_ref: demandRef }); if (error) throw error;
    const { data: l } = await db.from("job_listings").select("slug").eq("id", data).maybeSingle(); setSlug(l?.slug ?? null); setPublished(true); }, false);

  const canDecide = opp.status === "in_review" || opp.status === "changes_requested";
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto bg-white text-slate-900">
        <DialogHeader><DialogTitle>{opp.job_title || "Untitled"} <span className="text-sm font-normal text-slate-500">· {account?.company_name ?? "Unknown employer"} ({account?.account_type}) · {STATUS[opp.status].label}</span></DialogTitle></DialogHeader>
        {account && <p className="text-xs text-slate-500">Contact: {[account.contact_name, account.phone, account.country, account.website].filter(Boolean).join(" · ") || "none given"}</p>}
        {opp.message_to_staff && <div className="rounded-md bg-slate-100 p-3 text-sm"><span className="font-medium">Employer's note: </span>{opp.message_to_staff}</div>}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">{checks.map((c) => <span key={c.key} className={c.ok ? "text-emerald-700" : c.required ? "text-red-600" : "text-amber-600"}>{c.ok ? <Check className="inline w-3 h-3 mr-0.5" /> : "• "}{c.label}</span>)}</div>

        {published ? (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-2"><p className="font-semibold">Published.</p>{slug && <a className="underline" href={`/jobs/${slug}`} target="_blank" rel="noreferrer">Open the public page</a>}<div><Button size="sm" onClick={onChanged}>Done</Button></div></div>
        ) : (<>
          <div className="space-y-6">{SECTIONS.map((s) => <div key={s.key} className="space-y-3"><h3 className="font-semibold border-b pb-1">{s.title}</h3><SectionForm section={s.key} o={o} set={(p) => setO((x) => ({ ...x, ...p }))} /></div>)}</div>
          <div className="space-y-4 border-t pt-4">
            <div className="space-y-1.5"><Label>Note to employer (required to request changes or reject)</Label><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Please state accommodation and the monthly salary." /></div>
            {canDecide && <div className="space-y-1.5"><Label>Demand letter / authorisation reference (required to approve)</Label><Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. DL-2026-0142" /><p className="text-xs text-slate-500">Approving records the compliance sign-off and publishes the listing on the public site.</p></div>}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy} onClick={() => run("Edits saved", async () => {}, false)}>Save edits</Button>
              {canDecide && <>
                <Button disabled={busy || !ref.trim()} onClick={() => approve()} className="bg-emerald-600 hover:bg-emerald-700 text-white">{busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Approve and publish</Button>
                <Button variant="outline" disabled={busy || !note.trim()} onClick={() => decide("changes_requested")}>Request changes</Button>
                <Button variant="outline" disabled={busy || !note.trim()} onClick={() => decide("rejected")} className="text-red-600">Reject</Button></>}
              {opp.status === "live" && <Button disabled={busy} onClick={() => approve("")} variant="outline">Save and update live listing</Button>}
            </div>
          </div>
        </>)}
      </DialogContent>
    </Dialog>
  );
}
