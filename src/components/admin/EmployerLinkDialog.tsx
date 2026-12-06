// Create / list / revoke tokenised employer shortlist links for one vacancy.
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Copy, Loader2 } from "lucide-react";
import { SITE } from "@/config/site";

interface LinkRow { id: string; label: string | null; created_at: string; expires_at: string; revoked_at: string | null; last_used_at: string | null }

export default function EmployerLinkDialog({ listing, onClose }: { listing: { id: string; title: string } | null; onClose: () => void }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<LinkRow[]>([]);
  const [label, setLabel] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!listing) return;
    const { data } = await supabase.from("employer_access_links" as any).select("id,label,created_at,expires_at,revoked_at,last_used_at").eq("job_listing_id", listing.id).order("created_at", { ascending: false });
    setRows((data as any) ?? []);
  }, [listing]);
  useEffect(() => { setFresh(null); setLabel(""); load(); }, [load]);

  const create = async () => {
    if (!listing) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("create_employer_link" as any, { p_listing: listing.id, p_label: label || null, p_days: 60 });
    setBusy(false);
    if (error || !data) { toast({ title: "Could not create link", description: error?.message, variant: "destructive" }); return; }
    setFresh(`${SITE.url}/employer/shortlist/${data}`);
    setLabel(""); load();
  };
  const revoke = async (id: string) => {
    await supabase.from("employer_access_links" as any).update({ revoked_at: new Date().toISOString() }).eq("id", id);
    load();
  };
  const copy = (t: string) => { navigator.clipboard.writeText(t); toast({ title: "Link copied" }); };
  const state = (r: LinkRow) => (r.revoked_at ? "revoked" : new Date(r.expires_at) < new Date() ? "expired" : "active");

  return (
    <Dialog open={!!listing} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Employer shortlist link — {listing?.title}</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">The employer sees only shortlisted candidates for this vacancy (name, age, trade, location). No phone, passport or documents. The link works for 60 days and can be revoked.</p>
        <div className="flex gap-2">
          <Input placeholder="Label, e.g. Trans BG – HR manager" value={label} onChange={(e) => setLabel(e.target.value)} />
          <Button onClick={create} disabled={busy}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create link"}</Button>
        </div>
        {fresh && (
          <div className="rounded-lg border border-green-500/40 p-3 text-sm space-y-2">
            <p className="font-medium">Copy it now: it is shown only once.</p>
            <div className="flex gap-2"><Input readOnly value={fresh} className="font-mono text-xs" /><Button variant="outline" size="icon" onClick={() => copy(fresh)}><Copy className="w-4 h-4" /></Button></div>
          </div>
        )}
        <ul className="space-y-2 text-sm max-h-48 overflow-y-auto">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 border-b pb-2">
              <span>{r.label || "Link"} <span className="text-muted-foreground">· {state(r)} · expires {new Date(r.expires_at).toLocaleDateString()}{r.last_used_at ? ` · last opened ${new Date(r.last_used_at).toLocaleDateString()}` : ""}</span></span>
              {state(r) === "active" && <Button size="sm" variant="ghost" onClick={() => revoke(r.id)}>Revoke</Button>}
            </li>
          ))}
          {rows.length === 0 && <li className="text-muted-foreground">No links yet</li>}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
