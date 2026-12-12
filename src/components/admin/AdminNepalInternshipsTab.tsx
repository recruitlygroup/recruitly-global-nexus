/* eslint-disable @typescript-eslint/no-explicit-any */
// Nepal internship pipeline: student applications (/intern-in-nepal) and host organisations (/intern-in-nepal/host).
// Both arrive in intent_leads (metadata.source). Admins can read and update status (new → contacted → converted = placed → archived).
import { useCallback, useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Download, Loader2, Mail, Phone, RefreshCw } from "lucide-react";

const db = supabase as unknown as SupabaseClient;
const outline = "bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white";
const STATUS: Record<string, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  contacted: { label: "Contacted", cls: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  converted: { label: "Placed / matched", cls: "bg-green-500/20 text-green-400 border-green-500/30" },
  archived: { label: "Archived", cls: "bg-white/10 text-white/50 border-white/10" },
};
interface Lead { id: string; full_name: string | null; email: string | null; phone: string | null; intent_query: string | null; status: string; created_at: string; metadata: Record<string, any> }

function Panel({ source, kind }: { source: string; kind: "student" | "host" | "support" }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await db.from("intent_leads").select("id,full_name,email,phone,intent_query,status,created_at,metadata")
      .eq("metadata->>source", source).order("created_at", { ascending: false }).limit(500);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" }); else setRows((data ?? []) as Lead[]);
    setLoading(false);
  }, [source, toast]);
  useEffect(() => { load(); }, [load]);

  const setStatus = async (id: string, status: string) => {
    const { error } = await db.from("intent_leads").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setRows(r => r.map(x => x.id === id ? { ...x, status } : x));
  };

  const shown = useMemo(() => rows.filter(r => filter === "ALL" || r.status === filter), [rows, filter]);
  const m = (r: Lead, k: string) => r.metadata?.[k] ?? "";
  const cols = kind === "support"
    ? ["Student", "Service", "Country / stage", "WiseScore", "Contact", "Status", "Date"]
    : kind === "student"
    ? ["Student", "University / programme", "Level", "Length / start", "Host type", "Agreement", "Contact", "Status", "Date"]
    : ["Organisation", "Type / city", "Interns", "Tasks", "Offer", "Contact", "Status", "Date"];

  const exportCSV = () => {
    const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [cols.concat(["Email", "Phone", "Note"]).map(q).join(",")];
    shown.forEach(r => lines.push((kind === "support"
      ? [r.full_name, m(r, "service"), `${m(r, "country")} / ${m(r, "stage")}`, m(r, "score"), r.email, STATUS[r.status]?.label, new Date(r.created_at).toLocaleDateString(), r.email, r.phone, m(r, "note")]
      : kind === "student"
      ? [r.full_name, `${m(r, "university")} / ${m(r, "field")}`, m(r, "level"), `${m(r, "duration")} / ${m(r, "start")}`, m(r, "sector"), m(r, "agreement"), r.email, STATUS[r.status]?.label, new Date(r.created_at).toLocaleDateString(), r.email, r.phone, m(r, "note")]
      : [m(r, "org"), `${m(r, "orgType")} / ${m(r, "city")}`, `${m(r, "count")} (${m(r, "duration")})`, m(r, "role"), m(r, "support"), m(r, "contact"), STATUS[r.status]?.label, new Date(r.created_at).toLocaleDateString(), r.email, r.phone, m(r, "note")]).map(q).join(",")));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = `nepal_internship_${kind}s_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-white/50">{shown.length} {kind === "student" ? "student applications" : kind === "support" ? "support requests" : "host organisations"}{rows.filter(r => r.status === "new").length ? ` · ${rows.filter(r => r.status === "new").length} new` : ""}</p>
        <div className="flex gap-2">
          <Select value={filter} onValueChange={setFilter}><SelectTrigger className="h-9 w-40 border-white/10 bg-white/5 text-white"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="ALL">All statuses</SelectItem>{Object.entries(STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent></Select>
          <Button size="sm" variant="outline" className={outline} onClick={load}><RefreshCw className="mr-1 h-4 w-4" /> Refresh</Button>
          <Button size="sm" variant="outline" className={outline} onClick={exportCSV}><Download className="mr-1 h-4 w-4" /> Export</Button>
        </div>
      </div>
      {loading ? <div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-[#fbbf24]" /></div> : (
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <Table>
            <TableHeader><TableRow className="border-white/10 hover:bg-white/0">{cols.map(h => <TableHead key={h} className="text-xs text-white/60">{h}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
              {shown.map(r => (
                <TableRow key={r.id} className="border-white/10 align-top hover:bg-white/5">
                  {kind === "support" ? (<>
                    <TableCell className="text-sm font-medium text-white">{r.full_name}{m(r, "note") && <details className="text-xs font-normal text-white/50"><summary className="cursor-pointer">Note</summary>{m(r, "note")}</details>}</TableCell>
                    <TableCell className="text-sm text-white/70">{m(r, "service")}</TableCell>
                    <TableCell className="text-sm text-white/70">{m(r, "country")}<div className="text-xs text-white/50">{m(r, "stage")}</div></TableCell>
                    <TableCell className="text-sm text-white/70">{m(r, "score")}</TableCell>
                  </>) : kind === "student" ? (<>
                    <TableCell className="text-sm font-medium text-white">{r.full_name}<div className="text-xs font-normal text-white/50">{m(r, "country")}</div></TableCell>
                    <TableCell className="max-w-[240px] text-sm text-white/70">{m(r, "university")}<div className="text-xs text-white/50">{m(r, "field")}</div>{m(r, "note") && <details className="text-xs text-white/50"><summary className="cursor-pointer">Note</summary>{m(r, "note")}</details>}</TableCell>
                    <TableCell className="text-sm text-white/70">{m(r, "level")}</TableCell>
                    <TableCell className="text-sm text-white/70">{m(r, "duration")}<div className="text-xs text-white/50">{m(r, "start")}</div></TableCell>
                    <TableCell className="max-w-[160px] text-sm text-white/70">{m(r, "sector")}</TableCell>
                    <TableCell className="max-w-[140px] text-xs text-white/60">{m(r, "agreement")}</TableCell>
                  </>) : (<>
                    <TableCell className="text-sm font-medium text-white">{m(r, "org")}</TableCell>
                    <TableCell className="text-sm text-white/70">{m(r, "orgType")}<div className="text-xs text-white/50">{m(r, "city")}</div></TableCell>
                    <TableCell className="text-sm text-white/70">{m(r, "count")}<div className="text-xs text-white/50">{m(r, "duration")} · {m(r, "language")}</div></TableCell>
                    <TableCell className="max-w-[260px] text-sm text-white/70">{m(r, "role")}{m(r, "note") && <div className="text-xs text-white/50">{m(r, "note")}</div>}</TableCell>
                    <TableCell className="max-w-[160px] text-xs text-white/60">{m(r, "support")}</TableCell>
                  </>)}
                  <TableCell className="text-sm">
                    {kind === "host" && <div className="text-white/70">{m(r, "contact")}</div>}
                    {r.email && <a href={`mailto:${r.email}`} className="flex items-center gap-1 text-blue-400 hover:underline"><Mail className="h-3 w-3" />{r.email}</a>}
                    {r.phone && <a href={`tel:${r.phone}`} className="flex items-center gap-1 text-white/60"><Phone className="h-3 w-3" />{r.phone}</a>}
                  </TableCell>
                  <TableCell>
                    <Select value={r.status} onValueChange={v => setStatus(r.id, v)}>
                      <SelectTrigger className="h-7 w-36 border-white/10 bg-white/5 text-xs text-white"><Badge className={STATUS[r.status]?.cls ?? ""}>{STATUS[r.status]?.label ?? r.status}</Badge></SelectTrigger>
                      <SelectContent>{Object.entries(STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-xs text-white/50">{new Date(r.created_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
              {!shown.length && <TableRow><TableCell colSpan={cols.length} className="py-8 text-center text-white/40">Nothing here yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function AdminNepalInternshipsTab() {
  return (
    <Tabs defaultValue="students" className="space-y-4">
      <TabsList className="border border-white/10 bg-white/5">
        <TabsTrigger value="students" className="data-[state=active]:bg-[#fbbf24] data-[state=active]:text-[#0a192f]">Students</TabsTrigger>
        <TabsTrigger value="support" className="data-[state=active]:bg-[#fbbf24] data-[state=active]:text-[#0a192f]">Application support</TabsTrigger>
        <TabsTrigger value="hosts" className="data-[state=active]:bg-[#fbbf24] data-[state=active]:text-[#0a192f]">Host organisations</TabsTrigger>
      </TabsList>
      <TabsContent value="students"><Panel source="intern-in-nepal" kind="student" /></TabsContent>
      <TabsContent value="support"><Panel source="application-support" kind="support" /></TabsContent>
      <TabsContent value="hosts"><Panel source="intern-host-nepal" kind="host" /></TabsContent>
    </Tabs>
  );
}
