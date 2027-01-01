// Every enquiry nobody has followed up yet, across all lead tables, with a ready WhatsApp message.
import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { Loader2, MessageCircle, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { groupByPerson, message, waNumber, type Lead, type Person, type Source } from "@/lib/leads";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const LABEL: Record<Source, string> = { wisescore: "Eligibility check", intent: "Website lead", consultation: "Consultation", b2b: "Employer", hiring: "Hiring request" };
const SOURCES: { source: Source; table: string; map: (r: Record<string, any>) => Omit<Lead, "source" | "id" | "at"> | null }[] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
  { source: "wisescore", table: "wise_score_leads", map: (r) => ({ name: r.full_name, phone: r.phone, email: r.email, topic: r.destination_country }) },
  { source: "intent", table: "intent_leads", map: (r) => (r.status ?? "new") !== "new" ? null : { name: r.full_name, phone: r.phone, email: r.email, topic: String(r.metadata?.program ?? "") } },
  { source: "consultation", table: "consultation_requests", map: (r) => (r.lead_status ?? "new") !== "new" ? null : { name: r.full_name, phone: r.phone, email: r.email, topic: r.country_of_interest } },
  { source: "b2b", table: "b2b_leads", map: (r) => (r.status ?? "new") !== "new" ? null : { name: r.contact_name, phone: r.phone, email: r.email, topic: r.trade } },
  { source: "hiring", table: "employer_hiring_requests", map: (r) => (r.status ?? "new") !== "new" ? null : { name: r.contact_name || r.company_name, phone: r.phone, email: r.email, topic: r.role } },
];

const AdminFollowUpsTab = () => {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState<string[]>([]);
  const [lang, setLang] = useState<"en" | "ne">("ne");
  const [filter, setFilter] = useState<Source | "all">("all");
  const [limit, setLimit] = useState(30);

  const load = useCallback(async () => {
    setLoading(true);
    const done = await db.from("lead_followups").select("source, lead_id").limit(10000);
    if (done.error) { toast({ title: "Could not load follow-ups", description: done.error.message, variant: "destructive" }); setLoading(false); return; }
    const skip = new Set((done.data ?? []).map((d: { source: string; lead_id: string }) => `${d.source}:${d.lead_id}`));
    const bad: string[] = [];
    const lists = await Promise.all(SOURCES.map(async ({ source, table, map }) => {
      const { data, error } = await db.from(table).select("*").order("created_at", { ascending: false }).limit(1000);
      if (error) { bad.push(LABEL[source]); return []; }
      return (data ?? []).flatMap((r: Record<string, any>) => { // eslint-disable-line @typescript-eslint/no-explicit-any
        const m = skip.has(`${source}:${r.id}`) ? null : map(r);
        return m ? [{ source, id: r.id, at: r.created_at, name: m.name ?? "", phone: m.phone ?? "", email: m.email ?? "", topic: m.topic ?? "" }] : [];
      });
    }));
    setFailed(bad);
    setLeads(lists.flat().sort((a: Lead, b: Lead) => b.at.localeCompare(a.at)));
    setLoading(false);
  }, [toast]);
  useEffect(() => { void load(); }, [load]);

  // Acts on every entry from the same person, so repeats do not come back.
  const finish = async (p: Person, outcome: "contacted" | "not_needed") => {
    const { error } = await db.from("lead_followups").upsert(p.entries.map((l) => ({ source: l.source, lead_id: l.id, outcome })));
    if (error) { toast({ title: "Not saved", description: error.message, variant: "destructive" }); return; }
    // Keeps the CEE Leads tab in step.
    const intent = p.entries.filter((l) => l.source === "intent").map((l) => l.id);
    if (intent.length && outcome === "contacted") await db.from("intent_leads").update({ status: "contacted" }).in("id", intent);
    const done = new Set(p.entries.map((l) => `${l.source}:${l.id}`));
    setLeads((all) => all.filter((x) => !done.has(`${x.source}:${x.id}`)));
  };

  const startFile = async (l: Lead) => {
    const { error } = await db.from("student_files").insert({ full_name: l.name.trim() || "Unnamed student", whatsapp: l.phone || null, country: l.topic || "Not decided" });
    toast(error ? { title: "Not saved", description: error.message, variant: "destructive" } : { title: "Student file created", description: "Open Student Files to fill it in." });
  };

  const shown = groupByPerson(leads).filter((p) => filter === "all" || p.entries.some((e) => e.source === filter));

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <CardTitle>Follow up ({shown.length})</CardTitle>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Type of enquiry" value={filter} onChange={(e) => { setFilter(e.target.value as Source | "all"); setLimit(30); }} className="h-9 rounded-md border bg-background px-2 text-sm">
            <option value="all">All types</option>
            {SOURCES.map((s) => <option key={s.source} value={s.source}>{LABEL[s.source]}</option>)}
          </select>
          <select aria-label="Message language" value={lang} onChange={(e) => setLang(e.target.value as "en" | "ne")} className="h-9 rounded-md border bg-background px-2 text-sm">
            <option value="ne">नेपाली message</option>
            <option value="en">English message</option>
          </select>
          <Button variant="outline" size="sm" onClick={() => void load()}><RefreshCw className="mr-1 h-4 w-4" />Refresh</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {failed.length > 0 && <p role="alert" className="text-sm text-destructive">Could not load: {failed.join(", ")}. The list is incomplete.</p>}
        {loading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : shown.length === 0 ? <p className="text-sm text-muted-foreground">Nothing waiting.</p> : shown.slice(0, limit).map((l) => {
          const wa = waNumber(l.phone);
          return (
            <div key={`${l.source}:${l.id}`} className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <p className="font-semibold">{l.name || "No name"} <span className="text-xs font-normal text-muted-foreground">{LABEL[l.source]}{l.topic ? ` · ${l.topic}` : ""} · {format(new Date(l.at), "d MMM yyyy")}{l.entries.length > 1 ? ` · ${l.entries.length} entries` : ""}</span></p>
                <p className="truncate text-sm text-muted-foreground">{l.phone || "No phone"}{l.email ? ` · ${l.email}` : ""}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {wa && <Button asChild size="sm"><a href={`https://wa.me/${wa}?text=${encodeURIComponent(message(l, lang))}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-1 h-4 w-4" />WhatsApp</a></Button>}
                <Button size="sm" variant="outline" onClick={() => void finish(l, "contacted")}>Mark contacted</Button>
                {l.source !== "b2b" && l.source !== "hiring" && <Button size="sm" variant="ghost" onClick={() => void startFile(l)}>Start student file</Button>}
                <Button size="sm" variant="ghost" onClick={() => void finish(l, "not_needed")}>Not needed</Button>
              </div>
            </div>
          );
        })}
        {!loading && shown.length > limit && <Button variant="outline" onClick={() => setLimit(limit + 30)}>Show more</Button>}
      </CardContent>
    </Card>
  );
};

export default AdminFollowUpsTab;
