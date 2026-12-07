// /employer/portal/:id — one opportunity as a document. Each section opens in a side drawer; "Submit for review" sends it to staff.
import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Circle, Loader2, Pencil, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { useEmployerAccount } from "@/hooks/useEmployerAccount";
import { SITE } from "@/config/site";
import EmployerCandidates from "@/components/employer/EmployerCandidates";
import { SectionForm, SectionView } from "@/components/employer/OppSections";
import { SECTIONS, STATUS, canSubmit, editable, readiness, type EmployerOpp, type SectionKey } from "@/lib/employerOpp";

const CONTENT_KEYS = ["job_title", "country", "country_code", "category", "opportunity_type", "summary", "description", "responsibilities", "min_experience_years", "skills", "languages",
  "contract_period", "working_hours", "accommodation", "food", "transport", "start_date", "deadline", "vacancies", "gender", "nationality", "salary_min", "salary_max", "salary_currency", "salary_display", "process_steps", "message_to_staff"] as const;

export default function EmployerOpportunity() {
  useSEO({ title: `Opportunity | ${SITE.name}`, description: "Employer opportunity.", canonicalUrl: `${SITE.url}/employer/portal`, noIndex: true });
  const { id } = useParams(); const nav = useNavigate(); const { toast } = useToast();
  const { user, account, loading: authLoading } = useEmployerAccount();
  const [opp, setOpp] = useState<EmployerOpp | null>(null);
  const [missing, setMissing] = useState(false);
  const [open, setOpen] = useState<SectionKey | null>(null);
  const [draft, setDraft] = useState<Partial<EmployerOpp>>({});
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await (supabase as any).from("employer_opportunities").select("*").eq("id", id).maybeSingle();
    if (data) setOpp(data as EmployerOpp); else setMissing(true);
  }, [id]);
  useEffect(() => { if (user) void load(); }, [user, load]);

  if (authLoading) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
  if (!user) return <Navigate to="/employer/portal" replace />;
  if (missing) return <div className="max-w-md mx-auto pt-32 text-center space-y-3"><p>This opportunity was not found.</p><Link className="underline" to="/employer/portal">Back to opportunities</Link></div>;
  if (!opp) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;

  const can = editable(opp.status);
  const checks = readiness(opp);
  const done = (s: SectionKey) => checks.filter((c) => c.section === s).every((c) => c.ok);
  const edit = (s: SectionKey) => { setDraft(opp); setOpen(s); };
  const idx = open ? SECTIONS.findIndex((s) => s.key === open) : -1;

  const save = async (next: boolean) => {
    setSaving(true);
    const patch = Object.fromEntries(CONTENT_KEYS.map((k) => [k, (draft as any)[k] === "" ? null : (draft as any)[k]]));
    const { error } = await (supabase as any).from("employer_opportunities").update(patch).eq("id", opp.id);
    setSaving(false);
    if (error) return toast({ title: "Could not save", description: error.message, variant: "destructive" });
    setOpp({ ...opp, ...(patch as any) });
    if (next && idx < SECTIONS.length - 1) { setDraft({ ...opp, ...(patch as any) }); setOpen(SECTIONS[idx + 1].key); } else setOpen(null);
    toast({ title: "Saved" });
  };
  const submit = async () => {
    setBusy(true);
    const { error } = await (supabase as any).rpc("submit_opportunity", { p_id: opp.id });
    setBusy(false);
    if (error) return toast({ title: "Cannot submit yet", description: error.message, variant: "destructive" });
    toast({ title: "Submitted for review", description: "We will review it and email or message you if anything needs changing." }); await load();
  };
  const archive = async () => {
    if (!window.confirm(opp.status === "live" ? "Close this opportunity? It will disappear from the public site." : "Withdraw this opportunity?")) return;
    setBusy(true); const { error } = await (supabase as any).rpc("archive_opportunity", { p_id: opp.id }); setBusy(false);
    if (error) toast({ title: "Could not archive", description: error.message, variant: "destructive" }); else await load();
  };
  const remove = async () => {
    if (!window.confirm("Delete this draft? This cannot be undone.")) return;
    const { error } = await (supabase as any).from("employer_opportunities").delete().eq("id", opp.id);
    if (error) toast({ title: "Could not delete", description: error.message, variant: "destructive" }); else nav("/employer/portal");
  };

  const requiredLeft = checks.filter((c) => c.required && !c.ok);
  return (
    <div className="max-w-6xl mx-auto px-4 pt-28 pb-20">
      <Link to="/employer/portal" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"><ArrowLeft className="w-4 h-4" />All opportunities</Link>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h1 className="text-3xl font-bold">{opp.job_title || "New opportunity"}</h1>
        <span className={`text-xs font-medium border rounded-full px-2.5 py-1 ${STATUS[opp.status].cls}`}>{STATUS[opp.status].label}</span>
      </div>

      {opp.status === "changes_requested" && opp.review_note && <div className="mb-5 rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900"><p className="font-semibold mb-1">Staff asked for changes</p><p className="whitespace-pre-line">{opp.review_note}</p></div>}
      {opp.status === "rejected" && opp.review_note && <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"><p className="font-semibold mb-1">Not accepted</p><p className="whitespace-pre-line">{opp.review_note}</p></div>}
      {opp.status === "in_review" && <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Our team is reviewing this. You cannot edit it while it is under review.</div>}
      {opp.status === "live" && opp.listing_id && <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">This opportunity is live. Candidates apply through Recruitly Group; shortlisted candidates appear below for your response. To change a live listing, contact us.</div>}

      <div className="grid lg:grid-cols-[1fr_280px] gap-6 items-start">
        <div className="space-y-4">
          {opp.status === "live" && opp.listing_id && <EmployerCandidates oppId={opp.id} />}
          {SECTIONS.map((s) => (
            <section key={s.key} id={s.key} className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between mb-2"><h2 className="font-semibold text-lg">{s.title}</h2>
                {can && <Button variant="ghost" size="sm" onClick={() => edit(s.key)} aria-label={`Edit ${s.title}`}><Pencil className="w-4 h-4 mr-1.5" />Edit</Button>}</div>
              <SectionView section={s.key} o={opp} />
            </section>))}
        </div>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <nav className="rounded-xl border bg-card p-4 space-y-1" aria-label="Sections">
            {SECTIONS.map((s) => <a key={s.key} href={`#${s.key}`} className="flex items-center gap-2 text-sm py-1.5 hover:text-primary">{done(s.key) ? <Check className="w-4 h-4 text-emerald-600" /> : <Circle className="w-4 h-4 text-muted-foreground/50" />}{s.title}</a>)}
          </nav>
          {can && <div className="rounded-xl border bg-card p-4 space-y-3">
            {requiredLeft.length > 0 && <p className="text-xs text-muted-foreground">Still needed: {requiredLeft.map((c) => c.label.toLowerCase()).join(", ")}.</p>}
            {checks.some((c) => !c.required && !c.ok) && <p className="text-xs text-muted-foreground">Recommended: {checks.filter((c) => !c.required && !c.ok).map((c) => c.label.toLowerCase()).join(", ")}. Complete listings get more applicants.</p>}
            {account?.status !== "approved" && <p className="text-xs text-amber-700">Submitting opens once your account is approved.</p>}
            <Button className="w-full" onClick={submit} disabled={busy || !canSubmit(opp) || account?.status !== "approved"}>{busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}Submit for review</Button>
            {opp.status === "draft" && <Button variant="ghost" className="w-full text-red-600 hover:text-red-700" onClick={remove}><Trash2 className="w-4 h-4 mr-2" />Delete draft</Button>}
          </div>}
          {(opp.status === "live" || opp.status === "in_review") && <Button variant="outline" className="w-full" onClick={archive} disabled={busy}>{opp.status === "live" ? "Close this opportunity" : "Withdraw from review"}</Button>}
        </aside>
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader><SheetTitle>{open ? SECTIONS[idx].title : ""}</SheetTitle></SheetHeader>
          <div className="py-5">{open && <SectionForm section={open} o={draft} set={(p) => setDraft((d) => ({ ...d, ...p }))} />}</div>
          <SheetFooter className="gap-2 sm:gap-2">
            <Button variant="outline" disabled={saving} onClick={() => save(false)}>Save</Button>
            {idx < SECTIONS.length - 1 && <Button disabled={saving} onClick={() => save(true)}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Save and next</Button>}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
