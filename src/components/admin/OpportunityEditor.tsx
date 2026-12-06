// Staff editor for the structured parts of a job listing (role, eligibility, logistics, compliance)
// with a publish checklist. Opened from AdminJobsTab. Existing quick-edit form is unchanged.
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Check, Circle, Loader2, Plus, X } from "lucide-react";
import { type InternalFields, type LanguageReq, type OpportunityFields, makeSlug, publishChecklist } from "@/lib/opportunity";

const EMPTY_INTERNAL: InternalFields = { demand_letter_ref: "", compliance_confirmed: false, employer_contact: "", internal_notes: "" };
const FIELD = "bg-white/5 border-white/10 text-white";
const LBL = "text-white/70 text-xs";

interface Props { jobId: string | null; onClose: () => void; onSaved: () => void }

export default function OpportunityEditor({ jobId, onClose, onSaved }: Props) {
  const { toast } = useToast();
  const [job, setJob] = useState<OpportunityFields | null>(null);
  const [internal, setInternal] = useState<InternalFields>(EMPTY_INTERNAL);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!jobId) return;
    setLoading(true);
    Promise.all([
      supabase.from("job_listings").select("*").eq("id", jobId).single(),
      supabase.from("job_listing_internal" as any).select("*").eq("job_listing_id", jobId).maybeSingle(),
    ]).then(([j, i]) => {
      if (j.error) toast({ title: "Could not load job", description: j.error.message, variant: "destructive" });
      else setJob({ ...(j.data as any), languages: ((j.data as any).languages as LanguageReq[]) ?? [] });
      const row = (i.data as any) ?? null;
      setInternal(row ? { demand_letter_ref: row.demand_letter_ref ?? "", compliance_confirmed: !!row.compliance_confirmed, employer_contact: row.employer_contact ?? "", internal_notes: row.internal_notes ?? "" } : EMPTY_INTERNAL);
      setLoading(false);
    });
  }, [jobId, toast]);

  const checklist = useMemo(() => (job ? publishChecklist(job, internal) : []), [job, internal]);
  const ready = checklist.length > 0 && checklist.every((c) => c.ok);
  const isPublished = job?.publish_state === "published";

  const set = <K extends keyof OpportunityFields>(k: K, v: OpportunityFields[K]) => setJob((p) => (p ? { ...p, [k]: v } : p));
  const setText = (k: keyof OpportunityFields) => (e: { target: { value: string } }) => set(k, (e.target.value || null) as any);

  const save = async (nextState?: "draft" | "published") => {
    if (!job || !jobId) return;
    setSaving(true);
    const staff = (await supabase.auth.getUser()).data.user?.id ?? null;

    // Compliance record first: the DB refuses to publish without it.
    const { error: ie } = await supabase.from("job_listing_internal" as any).upsert({
      job_listing_id: jobId,
      demand_letter_ref: internal.demand_letter_ref || null,
      compliance_confirmed: internal.compliance_confirmed,
      confirmed_by: internal.compliance_confirmed ? staff : null,
      confirmed_at: internal.compliance_confirmed ? new Date().toISOString() : null,
      employer_contact: internal.employer_contact || null,
      internal_notes: internal.internal_notes || null,
      updated_at: new Date().toISOString(),
    });
    if (ie) { setSaving(false); toast({ title: "Could not save compliance record", description: ie.message, variant: "destructive" }); return; }

    const { id: _id, created_at: _c, ...rest } = job as any;
    const payload = {
      ...rest,
      slug: job.slug || makeSlug(job.job_title, job.country, job.id),
      languages: (job.languages ?? []).filter((l) => l.name.trim()),
      publish_state: nextState ?? job.publish_state ?? "draft",
    };
    const { error } = await supabase.from("job_listings").update(payload).eq("id", jobId);
    setSaving(false);
    if (error) { toast({ title: "Could not save", description: error.message, variant: "destructive" }); return; }
    toast({ title: nextState === "published" ? "Published" : nextState === "draft" ? "Moved to draft" : "Saved" });
    onSaved();
    if (nextState) onClose();
  };

  const langs = job?.languages ?? [];
  const setLang = (i: number, patch: Partial<LanguageReq>) => set("languages", langs.map((l, n) => (n === i ? { ...l, ...patch } : l)));

  return (
    <Dialog open={!!jobId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-[#0d2137] border-white/10 text-white max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">
            {job ? `${job.job_title} — ${job.country ?? ""}` : "Opportunity"}{" "}
            <span className={`ml-2 text-xs rounded px-2 py-0.5 ${isPublished ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-300"}`}>{job?.publish_state ?? "draft"}</span>
          </DialogTitle>
        </DialogHeader>

        {loading || !job ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[#fbbf24]" /></div>
        ) : (
          <div className="space-y-6 py-2">
            <Section title="1. Employer">
              <div className="space-y-1"><Label className={LBL}>Employer name (public) *</Label><Input className={FIELD} value={job.employer_name ?? ""} onChange={setText("employer_name")} /></div>
              <div className="space-y-1"><Label className={LBL}>Employer country</Label><Input className={FIELD} value={job.employer_country ?? ""} onChange={setText("employer_country")} /></div>
              <div className="space-y-1">
                <Label className={LBL}>Type</Label>
                <Select value={job.opportunity_type ?? "worker"} onValueChange={(v) => set("opportunity_type", v)}>
                  <SelectTrigger className={FIELD}><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="worker">Worker (manpower)</SelectItem><SelectItem value="intern">Intern / trainee</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label className={LBL}>Sourcing country</Label><Input className={FIELD} value={job.source_country ?? ""} onChange={setText("source_country")} /></div>
            </Section>

            <Section title="2. Role">
              <div className="col-span-2 space-y-1"><Label className={LBL}>Summary (1–2 sentences, shown in the list) *</Label><Input className={FIELD} value={job.summary ?? ""} onChange={setText("summary")} /></div>
              <div className="col-span-2 space-y-1"><Label className={LBL}>Description *</Label><Textarea rows={4} className={FIELD} value={job.description ?? ""} onChange={setText("description")} /></div>
              <div className="col-span-2 space-y-1"><Label className={LBL}>Responsibilities (one per line, at least 3) *</Label><Textarea rows={5} className={FIELD} value={job.responsibilities ?? ""} onChange={setText("responsibilities")} /></div>
              <div className="space-y-1"><Label className={LBL}>Working hours</Label><Input className={FIELD} value={job.working_hours ?? ""} onChange={setText("working_hours")} placeholder="e.g. 8h/day, 5–6 days a week" /></div>
              <div className="space-y-1"><Label className={LBL}>Contract period</Label><Input className={FIELD} value={job.contract_period ?? ""} onChange={setText("contract_period")} placeholder="e.g. 12 months, renewable" /></div>
            </Section>

            <Section title="3. Eligibility">
              <div className="space-y-1"><Label className={LBL}>Minimum experience (years)</Label><Input type="number" className={FIELD} value={job.min_experience_years ?? ""} onChange={(e) => set("min_experience_years", e.target.value ? parseInt(e.target.value) : null)} /></div>
              <div className="space-y-1"><Label className={LBL}>Skills (comma separated)</Label><Input className={FIELD} value={job.skills ?? ""} onChange={setText("skills")} /></div>
              <div className="col-span-2 space-y-2">
                <Label className={LBL}>Languages</Label>
                {langs.map((l, i) => (
                  <div key={i} className="flex gap-2">
                    <Input className={FIELD} placeholder="e.g. English" value={l.name} onChange={(e) => setLang(i, { name: e.target.value })} />
                    <Select value={l.level} onValueChange={(v) => setLang(i, { level: v as LanguageReq["level"] })}>
                      <SelectTrigger className={`${FIELD} w-36`}><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="required">Required</SelectItem><SelectItem value="preferred">Preferred</SelectItem></SelectContent>
                    </Select>
                    <Button type="button" variant="ghost" size="icon" onClick={() => set("languages", langs.filter((_, n) => n !== i))}><X className="w-4 h-4" /></Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white" onClick={() => set("languages", [...langs, { name: "", level: "required" }])}><Plus className="w-4 h-4 mr-1" />Add language</Button>
              </div>
            </Section>

            <Section title="4. Logistics (write “Not provided” if none)">
              <div className="space-y-1"><Label className={LBL}>Accommodation *</Label><Input className={FIELD} value={job.accommodation ?? ""} onChange={setText("accommodation")} /></div>
              <div className="space-y-1"><Label className={LBL}>Food *</Label><Input className={FIELD} value={job.food ?? ""} onChange={setText("food")} /></div>
              <div className="space-y-1"><Label className={LBL}>Transport *</Label><Input className={FIELD} value={job.transport ?? ""} onChange={setText("transport")} /></div>
              <div className="space-y-1"><Label className={LBL}>Salary shown to users</Label><Input className={FIELD} value={job.salary_display ?? ""} onChange={setText("salary_display")} placeholder="Edit min/max in the main form" /></div>
              <div className="space-y-1"><Label className={LBL}>Start date</Label><Input type="date" className={FIELD} value={job.start_date ?? ""} onChange={setText("start_date")} /></div>
              <div className="space-y-1"><Label className={LBL}>Application deadline</Label><Input type="date" className={FIELD} value={job.deadline ?? ""} onChange={setText("deadline")} /></div>
            </Section>

            <Section title="5. Compliance (staff only, never public)">
              <div className="space-y-1"><Label className={LBL}>Demand letter / authorisation reference *</Label><Input className={FIELD} value={internal.demand_letter_ref} onChange={(e) => setInternal({ ...internal, demand_letter_ref: e.target.value })} /></div>
              <div className="space-y-1"><Label className={LBL}>Employer contact</Label><Input className={FIELD} value={internal.employer_contact} onChange={(e) => setInternal({ ...internal, employer_contact: e.target.value })} /></div>
              <div className="col-span-2 space-y-1"><Label className={LBL}>Internal notes</Label><Textarea rows={2} className={FIELD} value={internal.internal_notes} onChange={(e) => setInternal({ ...internal, internal_notes: e.target.value })} /></div>
              <label className="col-span-2 flex items-start gap-2 text-sm text-white/80">
                <input type="checkbox" className="mt-1" checked={internal.compliance_confirmed} onChange={(e) => setInternal({ ...internal, compliance_confirmed: e.target.checked })} />
                I confirm this vacancy is authorised, no fee is charged to workers, and the details match the employer's demand.
              </label>
            </Section>

            <div className="rounded-lg border border-white/10 p-3">
              <p className="text-xs uppercase tracking-wide text-white/50 mb-2">Publish checklist</p>
              <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
                {checklist.map((c) => (
                  <li key={c.key} className={`flex items-start gap-2 text-sm ${c.ok ? "text-green-400" : "text-white/60"}`}>
                    {c.ok ? <Check className="w-4 h-4 mt-0.5 shrink-0" /> : <Circle className="w-4 h-4 mt-0.5 shrink-0" />}{c.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white" onClick={onClose}>Close</Button>
          <Button variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white" disabled={saving || !job} onClick={() => save()}>Save</Button>
          {isPublished ? (
            <Button variant="outline" className="bg-transparent border-red-400/40 text-red-300 hover:bg-red-500/10" disabled={saving} onClick={() => save("draft")}>Unpublish</Button>
          ) : (
            <Button className="bg-[#fbbf24] text-[#0a192f] hover:bg-[#f59e0b]" disabled={saving || !ready} onClick={() => save("published")}>
              {saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}Publish
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold text-[#fbbf24] mb-2">{title}</p>
      <div className="grid sm:grid-cols-2 gap-3">{children}</div>
    </div>
  );
}
