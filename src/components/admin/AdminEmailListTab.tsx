// Admin view of everyone who ticked "Email me updates" (CEE predictor or WiseScore): confirmed / waiting / unsubscribed / converted.
// "Mark converted" stops their marketing emails (the hourly Brevo sync removes them from the list).
import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Contact = Database["public"]["Tables"]["email_contacts"]["Row"];
type State = "converted" | "unsubscribed" | "active" | "waiting";
const stateOf = (c: Contact): State => c.converted_at ? "converted" : c.unsubscribed_at ? "unsubscribed" : c.confirmed_at ? "active" : "waiting";
const LABEL: Record<State, string> = { active: "Receiving emails", waiting: "Waiting to confirm", unsubscribed: "Unsubscribed", converted: "Converted (stopped)" };
const COLOR: Record<State, string> = { active: "text-green-400", waiting: "text-yellow-300", unsubscribed: "text-white/50", converted: "text-sky-300" };

const AdminEmailListTab = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | State>("all");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("email_contacts").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) toast({ title: "Could not load the email list", description: error.message, variant: "destructive" });
    setRows(data ?? []); setLoading(false);
  }, [toast]);
  useEffect(() => { void load(); }, [load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length, active: 0, waiting: 0, unsubscribed: 0, converted: 0 };
    rows.forEach((r) => { c[stateOf(r)]++; });
    return c;
  }, [rows]);
  const shown = rows.filter((r) => filter === "all" || stateOf(r) === filter);

  const setConverted = async (c: Contact, converted: boolean) => {
    const { error } = await supabase.from("email_contacts").update({ converted_at: converted ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", c.id);
    if (error) { toast({ title: "Could not update", description: error.message, variant: "destructive" }); return; }
    toast({ title: converted ? "Marked converted. Their emails will stop within the hour." : "Back on the email list." });
    await load();
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[#fbbf24]" /></div>;

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-lg">
      <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
        <CardTitle className="text-white flex items-center gap-2">Email list <span className="text-sm font-normal text-white/50">({counts.all})</span></CardTitle>
        <Button onClick={load} variant="outline" size="sm" className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white"><RefreshCw className="w-4 h-4 mr-2" /> Refresh</Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(["all", "active", "waiting", "converted", "unsubscribed"] as const).map((k) => (
            <button key={k} onClick={() => setFilter(k)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${filter === k ? "bg-[#fbbf24] text-[#0a192f] border-[#fbbf24]" : "text-white/70 border-white/20 hover:bg-white/10"}`}>
              {k === "all" ? "All" : LABEL[k]} ({counts[k]})
            </button>
          ))}
        </div>
        {shown.length === 0 ? <p className="text-white/60 text-center py-10">Nobody here yet. People appear when they tick "Email me updates".</p> : (
          <div className="space-y-2">
            {shown.map((c) => {
              const st = stateOf(c);
              return (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 p-3 text-white">
                  <div>
                    <p className="font-semibold">{c.full_name || c.email}</p>
                    <p className="text-xs text-white/50">{c.email} · {c.list_name} · joined {format(new Date(c.created_at), "MMM d, yyyy")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold ${COLOR[st]}`}>{LABEL[st]}</span>
                    {st === "converted"
                      ? <Button size="sm" variant="outline" onClick={() => setConverted(c, false)} className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white">Undo</Button>
                      : <Button size="sm" onClick={() => setConverted(c, true)} className="bg-[#fbbf24] text-[#0a192f] hover:bg-[#f59e0b]">Mark converted</Button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminEmailListTab;
