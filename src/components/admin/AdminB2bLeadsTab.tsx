// Employer / agency enquiries from the Australia and New Zealand pages (table b2b_leads). Read and updated directly under
// admin row-level security, so this works even when the edge functions are down.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Loader2, Mail, MessageCircle, Phone, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface Lead {
  id: string; created_at: string; market: string; contact_type: string; company_name: string; abn: string | null; contact_name: string;
  email: string; phone: string | null; trade: string; workers_needed: string; timeframe: string; pools: string[]; sponsor_status: string | null;
  message: string | null; source_page: string | null; status: string;
}
const STATUSES = ["new", "contacted", "qualified", "closed"];
const STATUS_STYLE: Record<string, string> = {
  new: "bg-blue-500/20 text-blue-300 border-blue-500/30", contacted: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  qualified: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30", closed: "bg-white/10 text-white/50 border-white/20",
};

export default function AdminB2bLeadsTab() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [market, setMarket] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: e } = await supabase.from("b2b_leads" as any).select("*").order("created_at", { ascending: false }).limit(500);
    if (e) setError(e.message); else { setError(null); setRows((data as unknown as Lead[]) ?? []); }
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const setLeadStatus = async (id: string, next: string) => {
    const prev = rows;
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status: next } : x)));
    const { error: e } = await supabase.from("b2b_leads" as any).update({ status: next }).eq("id", id);
    if (e) { setRows(prev); toast({ title: "Could not update", description: e.message, variant: "destructive" }); }
  };

  const shown = useMemo(() => rows.filter((r) => (market === "all" || r.market === market) && (status === "all" || r.status === status)), [rows, market, status]);
  const markets = useMemo(() => Array.from(new Set(rows.map((r) => r.market))), [rows]);

  const exportCsv = () => {
    const head = ["Date", "Market", "Type", "Company", "Contact", "Email", "Phone", "Trade", "Workers", "Timeframe", "Pools", "Status", "Message"];
    const lines = [head, ...shown.map((r) => [new Date(r.created_at).toISOString().slice(0, 10), r.market, r.contact_type, r.company_name, r.contact_name, r.email, r.phone ?? "", r.trade, r.workers_needed, r.timeframe, r.pools.join("/"), r.status, r.message ?? ""])];
    const csv = lines.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `b2b_leads_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="text-white font-semibold">Employer and agency enquiries</h3>
          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">{rows.filter((r) => r.status === "new").length} new</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={market} onValueChange={setMarket}><SelectTrigger className="bg-white/5 border-white/10 text-white w-36"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All markets</SelectItem>{markets.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select>
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="bg-white/5 border-white/10 text-white w-36"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All statuses</SelectItem>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
          <Button variant="outline" size="sm" onClick={load} className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white"><RefreshCw className="w-4 h-4 mr-1" />Refresh</Button>
          <Button variant="outline" size="sm" onClick={exportCsv} className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white"><Download className="w-4 h-4 mr-1" />Export</Button>
        </div>
      </div>

      {loading ? <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[#fbbf24]" /></div>
        : error ? <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">Could not load enquiries: {error}. Check that the b2b_leads migration has been run and that your account has the admin role.</p>
        : shown.length === 0 ? <p className="py-12 text-center text-sm text-white/40">No enquiries yet. If visitors reported a form error, they were sent to your email instead (check the inbox set up for Web3Forms).</p>
        : (
          <div className="space-y-2">
            {shown.map((r) => (
              <div key={r.id} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button className="text-left" onClick={() => setOpen(open === r.id ? null : r.id)}>
                    <p className="text-white font-medium">{r.company_name} <span className="text-white/40 font-normal">· {r.contact_name}</span></p>
                    <p className="text-xs text-white/50">{new Date(r.created_at).toLocaleString()} · {r.market} · {r.contact_type === "licensed_agency" ? "agency" : "employer"} · {r.trade} · {r.workers_needed} workers · {r.timeframe}</p>
                  </button>
                  <div className="flex items-center gap-2">
                    <a href={`mailto:${r.email}`} title={r.email} className="text-white/60 hover:text-white"><Mail className="w-4 h-4" /></a>
                    {r.phone && <a href={`tel:${r.phone}`} title={r.phone} className="text-white/60 hover:text-white"><Phone className="w-4 h-4" /></a>}
                    {r.phone && <a href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300"><MessageCircle className="w-4 h-4" /></a>}
                    <Select value={r.status} onValueChange={(v) => setLeadStatus(r.id, v)}>
                      <SelectTrigger className={`h-7 w-32 text-xs border ${STATUS_STYLE[r.status] ?? ""}`}><SelectValue /></SelectTrigger>
                      <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                {open === r.id && (
                  <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm text-white/70 sm:grid-cols-2">
                    <div><dt className="text-xs text-white/40">Email</dt><dd>{r.email}</dd></div>
                    <div><dt className="text-xs text-white/40">Phone</dt><dd>{r.phone ?? "—"}</dd></div>
                    <div><dt className="text-xs text-white/40">Sourcing pools</dt><dd>{r.pools.join(", ") || "—"}</dd></div>
                    <div><dt className="text-xs text-white/40">Sponsor status / ABN</dt><dd>{r.sponsor_status ?? "—"}{r.abn ? ` · ${r.abn}` : ""}</dd></div>
                    <div className="sm:col-span-2"><dt className="text-xs text-white/40">Message</dt><dd className="whitespace-pre-wrap">{r.message ?? "—"}</dd></div>
                    <div className="sm:col-span-2"><dt className="text-xs text-white/40">Page</dt><dd>{r.source_page ?? "—"}</dd></div>
                  </dl>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
