// One working file per student: documents, deadline, visa result. Success rates are counted from these files.
import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { DOCUMENTS, VISA_STATUSES, successRates, type StudentFile } from "@/lib/studentFiles";
import { waNumber } from "@/lib/leads";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const COUNTRIES = ["Italy", "South Korea", "Georgia", "Austria", "Lithuania", "Slovakia", "Slovenia", "India", "Germany"];
const EMPTY: Omit<StudentFile, "id"> = { full_name: "", whatsapp: "", country: "Italy", university: "", intake: "", deadline: null, documents: {}, visa_status: "preparing", decision_date: null, notes: "" };

const AdminStudentFilesTab = () => {
  const { toast } = useToast();
  const [files, setFiles] = useState<StudentFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<(Omit<StudentFile, "id"> & { id?: string }) | null>(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await db.from("student_files").select("*").order("deadline", { ascending: true, nullsFirst: false }).limit(2000);
    if (error) toast({ title: "Could not load student files", description: error.message, variant: "destructive" });
    setFiles(data ?? []);
    setLoading(false);
  }, [toast]);
  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    if (!edit?.full_name.trim() || !edit.country.trim()) { toast({ title: "Name and country are needed", variant: "destructive" }); return; }
    setSaving(true);
    const { id, ...rest } = edit;
    const row = { ...rest, deadline: rest.deadline || null, decision_date: rest.decision_date || null, updated_at: new Date().toISOString() };
    const { error } = id ? await db.from("student_files").update(row).eq("id", id) : await db.from("student_files").insert(row);
    setSaving(false);
    if (error) { toast({ title: "Not saved", description: error.message, variant: "destructive" }); return; }
    setEdit(null);
    void load();
  };

  const set = (patch: Partial<StudentFile>) => setEdit((e) => (e ? { ...e, ...patch } : e));
  const text = (label: string, key: "full_name" | "whatsapp" | "country" | "university" | "intake" | "deadline" | "decision_date", type = "text", list?: string) => (
    <label className="space-y-1 text-sm"><span>{label}</span><Input type={type} list={list} value={edit?.[key] ?? ""} onChange={(e) => set({ [key]: e.target.value })} /></label>
  );

  if (edit) return (
    <Card>
      <CardHeader><CardTitle>{edit.id ? edit.full_name || "Student file" : "New student file"}</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          {text("Full name", "full_name")}
          {text("WhatsApp number", "whatsapp")}
          {text("Country", "country", "text", "student-countries")}
          {text("University", "university")}
          {text("Intake (e.g. September 2027)", "intake")}
          {text("Next deadline", "deadline", "date")}
          <label className="space-y-1 text-sm"><span>Visa status</span>
            <select value={edit.visa_status} onChange={(e) => set({ visa_status: e.target.value as StudentFile["visa_status"] })} className="block h-10 w-full rounded-md border bg-background px-2 capitalize">
              {VISA_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {text("Decision date", "decision_date", "date")}
        </div>
        <datalist id="student-countries">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>
        <fieldset><legend className="mb-2 text-sm font-semibold">Documents received</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {DOCUMENTS.map((d) => <label key={d} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!edit.documents[d]} onChange={(e) => set({ documents: { ...edit.documents, [d]: e.target.checked } })} />{d}</label>)}
          </div>
        </fieldset>
        <label className="block space-y-1 text-sm"><span>Notes (no passport numbers)</span><Textarea value={edit.notes ?? ""} onChange={(e) => set({ notes: e.target.value })} /></label>
        <div className="flex gap-2">
          <Button onClick={() => void save()} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          <Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  );

  const rates = successRates(files);
  const shown = files.filter((f) => `${f.full_name} ${f.country} ${f.university ?? ""}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <CardTitle>Student files ({files.length})</CardTitle>
        <Button size="sm" onClick={() => setEdit({ ...EMPTY })}><Plus className="mr-1 h-4 w-4" />New student</Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {rates.length > 0 && <div className="flex flex-wrap gap-2">{rates.map((r) => <span key={r.country} className="rounded-md border px-3 py-1 text-sm"><b>{r.country}: {r.rate}%</b> ({r.approved} approved, {r.refused} refused)</span>)}</div>}
        <Input placeholder="Search name, country or university" value={search} onChange={(e) => setSearch(e.target.value)} />
        {loading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : shown.length === 0 ? <p className="text-sm text-muted-foreground">No student files yet.</p> : shown.map((f) => {
          const missing = DOCUMENTS.filter((d) => !f.documents?.[d]);
          const wa = waNumber(f.whatsapp ?? "");
          return (
            <div key={f.id} className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <p className="font-semibold">{f.full_name} <span className="text-xs font-normal capitalize text-muted-foreground">{f.country}{f.university ? ` · ${f.university}` : ""} · {f.visa_status}{f.deadline ? ` · due ${f.deadline}` : ""}</span></p>
                <p className="text-sm text-muted-foreground">{missing.length ? `Missing: ${missing.join(", ")}` : "All documents received"}</p>
              </div>
              <div className="flex gap-2">
                {wa && missing.length > 0 && <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${f.full_name.split(" ")[0]}, for your ${f.country} application we still need: ${missing.join(", ")}.`)}`} target="_blank" rel="noopener noreferrer">Ask for documents</a></Button>}
                <Button size="sm" onClick={() => setEdit({ ...f, documents: f.documents ?? {} })}>Open</Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default AdminStudentFilesTab;
