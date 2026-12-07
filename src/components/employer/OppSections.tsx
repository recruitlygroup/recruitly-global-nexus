// Section forms and the read-only document view for an employer opportunity. Used by the employer portal and the admin review dialog.
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { lines, type LanguageReq } from "@/lib/opportunity";
import { CATEGORIES, DEST_COUNTRIES, SECTIONS, codeFor, type EmployerOpp, type SectionKey } from "@/lib/employerOpp";

type Patch = (p: Partial<EmployerOpp>) => void;
const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div className="space-y-1.5"><Label className="text-sm">{label}</Label>{children}{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>
);
const num = (v: string) => (v === "" ? null : Number(v));

export function SectionForm({ section, o, set }: { section: SectionKey; o: Partial<EmployerOpp>; set: Patch }) {
  const langs: LanguageReq[] = o.languages ?? [];
  switch (section) {
    case "basics": return (
      <div className="space-y-4">
        <Field label="Job title *"><Input value={o.job_title ?? ""} onChange={(e) => set({ job_title: e.target.value })} placeholder="e.g. Rebar fixer" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Type"><Select value={o.opportunity_type || "worker"} onValueChange={(v) => set({ opportunity_type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="worker">Worker</SelectItem><SelectItem value="intern">Internship</SelectItem></SelectContent></Select></Field>
          <Field label="Category *"><Select value={o.category ?? ""} onValueChange={(v) => set({ category: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></Field>
        </div>
        <Field label="Summary *" hint="One or two sentences shown on listing cards."><Textarea rows={2} maxLength={240} value={o.summary ?? ""} onChange={(e) => set({ summary: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Number of openings *"><Input type="number" min={1} value={o.vacancies ?? ""} onChange={(e) => set({ vacancies: num(e.target.value) })} /></Field>
          <Field label="Contract period"><Input value={o.contract_period ?? ""} onChange={(e) => set({ contract_period: e.target.value })} placeholder="e.g. 2 years, renewable" /></Field>
          <Field label="Start date"><Input type="date" value={o.start_date ?? ""} onChange={(e) => set({ start_date: e.target.value || null })} /></Field>
          <Field label="Application deadline"><Input type="date" value={o.deadline ?? ""} onChange={(e) => set({ deadline: e.target.value || null })} /></Field>
        </div>
      </div>);
    case "location": return (
      <Field label="Country of work *"><Select value={o.country ?? ""} onValueChange={(v) => set({ country: v, country_code: codeFor(v) })}><SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger><SelectContent>{DEST_COUNTRIES.map((c) => <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>)}</SelectContent></Select></Field>);
    case "role": return (
      <div className="space-y-4">
        <Field label="Role description *" hint="What the job is and what a typical day looks like. At least 40 characters."><Textarea rows={5} value={o.description ?? ""} onChange={(e) => set({ description: e.target.value })} /></Field>
        <Field label="Main responsibilities" hint="One per line, at least 3."><Textarea rows={5} value={o.responsibilities ?? ""} onChange={(e) => set({ responsibilities: e.target.value })} /></Field>
        <Field label="Working hours"><Input value={o.working_hours ?? ""} onChange={(e) => set({ working_hours: e.target.value })} placeholder="e.g. Mon-Fri 8:00-17:00, 40 h/week" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Minimum experience (years)"><Input type="number" min={0} value={o.min_experience_years ?? ""} onChange={(e) => set({ min_experience_years: num(e.target.value) })} /></Field>
          <Field label="Skills"><Input value={o.skills ?? ""} onChange={(e) => set({ skills: e.target.value })} placeholder="e.g. reading drawings, MIG welding" /></Field>
        </div>
      </div>);
    case "eligibility": return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Gender"><Select value={o.gender || "Any"} onValueChange={(v) => set({ gender: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["Any", "Male", "Female"].map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent></Select></Field>
          <Field label="Nationality"><Input value={o.nationality ?? ""} onChange={(e) => set({ nationality: e.target.value })} placeholder="e.g. Nepali" /></Field>
        </div>
        <div className="space-y-2">
          <Label className="text-sm">Languages</Label>
          {langs.map((l, i) => (
            <div key={i} className="flex gap-2">
              <Input value={l.name} placeholder="e.g. English" onChange={(e) => set({ languages: langs.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
              <Select value={l.level} onValueChange={(v) => set({ languages: langs.map((x, j) => (j === i ? { ...x, level: v as LanguageReq["level"] } : x)) })}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="required">Required</SelectItem><SelectItem value="preferred">Preferred</SelectItem></SelectContent></Select>
              <Button type="button" variant="ghost" size="icon" aria-label="Remove language" onClick={() => set({ languages: langs.filter((_, j) => j !== i) })}><X className="w-4 h-4" /></Button>
            </div>))}
          <Button type="button" variant="outline" size="sm" onClick={() => set({ languages: [...langs, { name: "", level: "required" }] })}><Plus className="w-4 h-4 mr-1" />Add language</Button>
        </div>
      </div>);
    case "pay": return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <Field label="Salary from (per month)"><Input type="number" min={0} value={o.salary_min ?? ""} onChange={(e) => set({ salary_min: num(e.target.value) })} /></Field>
          <Field label="Salary to"><Input type="number" min={0} value={o.salary_max ?? ""} onChange={(e) => set({ salary_max: num(e.target.value) })} /></Field>
          <Field label="Currency"><Select value={o.salary_currency || "EUR"} onValueChange={(v) => set({ salary_currency: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["EUR", "USD", "AUD", "NZD", "GBP", "PLN", "RON", "BGN"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></Field>
        </div>
        <Field label="Salary text (optional)" hint="Shown to candidates instead of the numbers, e.g. 'EUR 900-1,100 plus overtime'."><Input value={o.salary_display ?? ""} onChange={(e) => set({ salary_display: e.target.value })} /></Field>
        <Field label="Accommodation" hint="Write 'Not provided' if none."><Input value={o.accommodation ?? ""} onChange={(e) => set({ accommodation: e.target.value })} placeholder="e.g. Shared rooms provided, free" /></Field>
        <Field label="Food"><Input value={o.food ?? ""} onChange={(e) => set({ food: e.target.value })} placeholder="e.g. Lunch provided on site" /></Field>
        <Field label="Transport"><Input value={o.transport ?? ""} onChange={(e) => set({ transport: e.target.value })} placeholder="e.g. Company bus to site" /></Field>
      </div>);
    case "process": return (
      <div className="space-y-4">
        <Field label="Selection steps" hint="One per line, in order, e.g. CV screening / Video interview / Trade test / Offer letter."><Textarea rows={6} value={o.process_steps ?? ""} onChange={(e) => set({ process_steps: e.target.value })} /></Field>
        <Field label="Message to Recruitly staff (private)" hint="Anything staff should know when reviewing. Not shown to candidates."><Textarea rows={3} value={o.message_to_staff ?? ""} onChange={(e) => set({ message_to_staff: e.target.value })} /></Field>
      </div>);
  }
}

const Row = ({ k, v }: { k: string; v?: React.ReactNode }) => (
  <div className="grid grid-cols-3 gap-4 py-2.5 border-b last:border-0 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="col-span-2 whitespace-pre-line">{v || <span className="text-muted-foreground/70">Not filled</span>}</dd></div>
);
const date = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null);

export function SectionView({ section, o }: { section: SectionKey; o: Partial<EmployerOpp> }) {
  const sal = o.salary_display || (o.salary_min || o.salary_max ? `${o.salary_currency ?? "EUR"} ${[o.salary_min, o.salary_max].filter(Boolean).join(" - ")} per month` : null);
  const steps = lines(o.process_steps);
  switch (section) {
    case "basics": return <dl><Row k="Title" v={o.job_title} /><Row k="Type" v={o.opportunity_type === "intern" ? "Internship" : "Worker"} /><Row k="Category" v={o.category} /><Row k="Summary" v={o.summary} /><Row k="Openings" v={o.vacancies} /><Row k="Contract" v={o.contract_period} /><Row k="Start date" v={date(o.start_date ?? null)} /><Row k="Application deadline" v={date(o.deadline ?? null)} /></dl>;
    case "location": return <dl><Row k="Country" v={o.country} /></dl>;
    case "role": return <dl><Row k="Description" v={o.description} /><Row k="Responsibilities" v={lines(o.responsibilities).length ? <ul className="list-disc pl-4 space-y-1">{lines(o.responsibilities).map((l, i) => <li key={i}>{l}</li>)}</ul> : null} /><Row k="Working hours" v={o.working_hours} /><Row k="Experience" v={o.min_experience_years != null ? `${o.min_experience_years}+ years` : null} /><Row k="Skills" v={o.skills} /></dl>;
    case "eligibility": return <dl><Row k="Gender" v={o.gender} /><Row k="Nationality" v={o.nationality} /><Row k="Languages" v={(o.languages ?? []).length ? (o.languages ?? []).map((l) => `${l.name} (${l.level})`).join(", ") : null} /></dl>;
    case "pay": return <dl><Row k="Salary" v={sal} /><Row k="Accommodation" v={o.accommodation} /><Row k="Food" v={o.food} /><Row k="Transport" v={o.transport} /></dl>;
    case "process": return <dl><Row k="Steps" v={steps.length ? <ol className="list-decimal pl-4 space-y-1">{steps.map((l, i) => <li key={i}>{l}</li>)}</ol> : null} />{o.message_to_staff && <Row k="Note to staff" v={o.message_to_staff} />}</dl>;
  }
}
export const sectionTitle = (k: SectionKey) => SECTIONS.find((s) => s.key === k)!.title;
