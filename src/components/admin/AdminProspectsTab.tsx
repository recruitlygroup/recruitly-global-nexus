/* eslint-disable @typescript-eslint/no-explicit-any */
// Employer outreach tracker: who we contacted, what happened, when to follow up, plus copy-ready first messages per country.
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Copy, Download, Loader2, Plus, RefreshCw } from "lucide-react";

const db = supabase as any;
const OUTLINE = "bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white";
const STATUSES: Record<string, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  contacted: { label: "Contacted", cls: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  replied: { label: "Replied", cls: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  meeting: { label: "Meeting", cls: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
  brief_received: { label: "Brief received", cls: "bg-green-500/20 text-green-400 border-green-500/30" },
  won: { label: "Won", cls: "bg-emerald-500/30 text-emerald-300 border-emerald-500/40" },
  lost: { label: "Lost", cls: "bg-white/10 text-white/50 border-white/10" },
};
const COUNTRIES = ["Germany", "Ireland", "Bulgaria", "Romania", "Slovenia", "Cyprus", "Maldives", "Mauritius", "Other"];
const SOURCES = ["LinkedIn", "Email", "Referral", "Website form", "Phone", "Event", "Other"];

interface P { id: string; company: string; country: string | null; sector: string | null; contact_name: string | null; contact_role: string | null; email: string | null; phone: string | null; source: string | null; status: string; next_follow_up: string | null; notes: string | null; created_at: string }
const EMPTY = { company: "", country: "Germany", sector: "", contact_name: "", contact_role: "", email: "", phone: "", source: "LinkedIn", next_follow_up: "", notes: "" };

const slugOf = (c: string | null) => (c ?? "").toLowerCase();
export const firstMessage = (p: Pick<P, "company" | "country" | "sector" | "contact_name">) => {
  const slug = ["germany", "ireland", "bulgaria", "romania", "slovenia", "cyprus", "turkey", "maldives", "mauritius"].includes(slugOf(p.country)) ? slugOf(p.country) : "";
  const link = `https://www.recruitlygroup.com/employers/${slug ? `hire-in/${slug}` : "hire-in"}`;
  const hi = p.contact_name ? `Dear ${p.contact_name.split(" ")[0]},` : "Dear hiring team,";
  const role = p.sector ? ` in ${p.sector}` : "";
  return `${hi}\n\nI am writing from Recruitly Group, a recruitment agency with offices in Kathmandu and Sofia. We help employers${p.country && p.country !== "Other" ? ` in ${p.country}` : ""} fill roles${role} with screened workers from Nepal and from inside the EU. Each shortlist comes with a complete candidate file and a short video of the candidate's skills, and placement is free for workers.\n\nIf ${p.company} has open roles or expects them, you can send us a short brief here: ${link}\nI am also happy to arrange a short call.\n\nKind regards,\n[Your name]\nRecruitly Group | info@recruitlygroup.com`;
};

export default function AdminProspectsTab() {
  const { toast } = useToast();
  const [rows, setRows] = useState<P[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [edit, setEdit] = useState<(typeof EMPTY & { id?: string }) | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await db.from("employer_prospects").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" }); else setRows((data ?? []) as P[]);
    setLoading(false);
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!edit || !edit.company.trim()) return toast({ title: "Company name is required", variant: "destructive" });
    setSaving(true);
    const { id, ...rest } = edit;
    const payload = { ...rest, company: rest.company.trim(), next_follow_up: rest.next_follow_up || null, updated_at: new Date().toISOString() };
    const { error } = id ? await db.from("employer_prospects").update(payload).eq("id", id) : await db.from("employer_prospects").insert(payload);
    setSaving(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setEdit(null); load();
  };
  const setStatus = async (id: string, status: string) => {
    const { error } = await db.from("employer_prospects").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setRows(r => r.map(x => x.id === id ? { ...x, status } : x));
  };
  const copy = async (p: P) => {
    try { await navigator.clipboard.writeText(firstMessage(p)); toast({ title: "Message copied", description: "Paste it into email or LinkedIn and add your name." }); }
    catch { toast({ title: "Could not copy", variant: "destructive" }); }
  };
  const today = new Date().toISOString().slice(0, 10);
  const shown = useMemo(() => rows.filter(r => filter === "ALL" || (filter === "due" ? !!r.next_follow_up && r.next_follow_up <= today && !["won", "lost"].includes(r.status) : r.status === filter)), [rows, filter, today]);
  const due = rows.filter(r => r.next_follow_up && r.next_follow_up <= today && !["won", "lost"].includes(r.status)).length;

  const exportCSV = () => {
    const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Company", "Country", "Sector", "Contact", "Role", "Email", "Phone", "Source", "Status", "Next follow-up", "Notes"];
    const lines = [head.map(q).join(","), ...shown.map(r => [r.company, r.country, r.sector, r.contact_name, r.contact_role, r.email, r.phone, r.source, STATUSES[r.status]?.label, r.next_follow_up, r.notes].map(q).join(","))];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" })); a.download = `employer_prospects_${today}.csv`; a.click();
  };
  const f = (k: keyof typeof EMPTY, v: string) => setEdit(e => e ? { ...e, [k]: v } : e);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold text-white">Employer outreach</h3>
          {due > 0 && <Badge className="animate-pulse border-red-500/30 bg-red-500/20 text-red-400">{due} follow-up{due > 1 ? "s" : ""} due</Badge>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={filter} onValueChange={setFilter}><SelectTrigger className="h-9 w-40 border-white/10 bg-white/5 text-white"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="ALL">All</SelectItem><SelectItem value="due">Follow-up due</SelectItem>{Object.entries(STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent></Select>
          <Button size="sm" variant="outline" className={OUTLINE} onClick={load}><RefreshCw className="mr-1 h-4 w-4" /> Refresh</Button>
          <Button size="sm" variant="outline" className={OUTLINE} onClick={exportCSV}><Download className="mr-1 h-4 w-4" /> Export</Button>
          <Button size="sm" className="bg-[#fbbf24] text-[#0a192f] hover:bg-[#f59e0b]" onClick={() => setEdit({ ...EMPTY })}><Plus className="mr-1 h-4 w-4" /> Add employer</Button>
        </div>
      </div>
      {loading ? <div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-[#fbbf24]" /></div> : (
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <Table>
            <TableHeader><TableRow className="border-white/10 hover:bg-white/0">{["Company", "Country / sector", "Contact", "Status", "Follow up", ""].map(h => <TableHead key={h} className="text-xs text-white/60">{h}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
              {shown.map(r => (
                <TableRow key={r.id} className="border-white/10 align-top hover:bg-white/5">
                  <TableCell className="text-sm font-medium text-white">{r.company}{r.notes && <details className="text-xs font-normal text-white/50"><summary className="cursor-pointer">Notes</summary>{r.notes}</details>}</TableCell>
                  <TableCell className="text-sm text-white/70">{r.country}<div className="text-xs text-white/50">{r.sector}</div></TableCell>
                  <TableCell className="text-sm text-white/70">{r.contact_name}{r.contact_role && <span className="text-white/40">, {r.contact_role}</span>}
                    {r.email && <a href={`mailto:${r.email}`} className="block text-blue-400 hover:underline">{r.email}</a>}{r.phone && <span className="block text-white/50">{r.phone}</span>}</TableCell>
                  <TableCell>
                    <Select value={r.status} onValueChange={v => setStatus(r.id, v)}>
                      <SelectTrigger className="h-7 w-36 border-white/10 bg-white/5 text-xs text-white"><Badge className={STATUSES[r.status]?.cls}>{STATUSES[r.status]?.label}</Badge></SelectTrigger>
                      <SelectContent>{Object.entries(STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className={`text-xs ${r.next_follow_up && r.next_follow_up <= today && !["won", "lost"].includes(r.status) ? "font-semibold text-red-400" : "text-white/50"}`}>{r.next_follow_up ?? "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Button size="sm" variant="ghost" className="h-7 text-white/70 hover:text-white" onClick={() => copy(r)} title="Copy first message"><Copy className="mr-1 h-3.5 w-3.5" /> Message</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-white/70 hover:text-white" onClick={() => setEdit({ company: r.company, country: r.country ?? "Other", sector: r.sector ?? "", contact_name: r.contact_name ?? "", contact_role: r.contact_role ?? "", email: r.email ?? "", phone: r.phone ?? "", source: r.source ?? "Other", next_follow_up: r.next_follow_up ?? "", notes: r.notes ?? "", id: r.id })}>Edit</Button>
                  </TableCell>
                </TableRow>
              ))}
              {!shown.length && <TableRow><TableCell colSpan={6} className="py-8 text-center text-white/40">No employers yet. Add the first one.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      )}
      <Dialog open={!!edit} onOpenChange={o => !o && setEdit(null)}>
        <DialogContent className="max-w-xl border-white/10 bg-[#0f2240] text-white">
          <DialogHeader><DialogTitle>{edit?.id ? "Edit employer" : "Add employer"}</DialogTitle></DialogHeader>
          {edit && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><Label>Company</Label><Input className="mt-1 border-white/10 bg-white/5" value={edit.company} onChange={e => f("company", e.target.value)} /></div>
              <div><Label>Country</Label><Select value={edit.country} onValueChange={v => f("country", v)}><SelectTrigger className="mt-1 border-white/10 bg-white/5"><SelectValue /></SelectTrigger><SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Sector</Label><Input className="mt-1 border-white/10 bg-white/5" placeholder="care homes, logistics, hotels" value={edit.sector} onChange={e => f("sector", e.target.value)} /></div>
              <div><Label>Contact name</Label><Input className="mt-1 border-white/10 bg-white/5" value={edit.contact_name} onChange={e => f("contact_name", e.target.value)} /></div>
              <div><Label>Contact role</Label><Input className="mt-1 border-white/10 bg-white/5" value={edit.contact_role} onChange={e => f("contact_role", e.target.value)} /></div>
              <div><Label>Email</Label><Input className="mt-1 border-white/10 bg-white/5" value={edit.email} onChange={e => f("email", e.target.value)} /></div>
              <div><Label>Phone</Label><Input className="mt-1 border-white/10 bg-white/5" value={edit.phone} onChange={e => f("phone", e.target.value)} /></div>
              <div><Label>Source</Label><Select value={edit.source} onValueChange={v => f("source", v)}><SelectTrigger className="mt-1 border-white/10 bg-white/5"><SelectValue /></SelectTrigger><SelectContent>{SOURCES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Next follow-up</Label><Input type="date" className="mt-1 border-white/10 bg-white/5" value={edit.next_follow_up} onChange={e => f("next_follow_up", e.target.value)} /></div>
              <div className="sm:col-span-2"><Label>Notes</Label><Textarea className="mt-1 border-white/10 bg-white/5" rows={3} value={edit.notes} onChange={e => f("notes", e.target.value)} /></div>
              <div className="flex justify-end gap-2 sm:col-span-2"><Button variant="outline" className={OUTLINE} onClick={() => setEdit(null)}>Cancel</Button><Button disabled={saving} className="bg-[#fbbf24] text-[#0a192f] hover:bg-[#f59e0b]" onClick={save}>{saving ? "Saving…" : "Save"}</Button></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
