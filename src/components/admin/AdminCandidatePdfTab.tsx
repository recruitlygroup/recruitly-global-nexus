// Pick candidates from the published video showcase and download one profile PDF to send an employer.
import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Download, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { TRADES } from "@/data/candidateVideos";
import { yearsLabel, type CandidateVideo } from "@/lib/candidateVideos";

const db = supabase as unknown as SupabaseClient;
const tradeName = (slug: string) => TRADES.find((t) => t.slug === slug)?.singular ?? slug;

const AdminCandidatePdfTab = () => {
  const { toast } = useToast();
  const [videos, setVideos] = useState<CandidateVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [trade, setTrade] = useState("all");
  const [picked, setPicked] = useState<string[]>([]);
  const [company, setCompany] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data, error } = await db.from("candidate_videos").select("*").eq("published", true).not("consent_recorded_at", "is", null).order("trade").order("created_at", { ascending: false }).limit(1000);
      if (error) toast({ title: "Could not load candidates", description: error.message, variant: "destructive" });
      setVideos((data ?? []) as CandidateVideo[]);
      setLoading(false);
    })();
  }, [toast]);

  const shown = videos.filter((v) => trade === "all" || v.trade === trade);

  const download = async () => {
    setBusy(true);
    try {
      const { candidateProfilePdf } = await import("@/lib/candidateProfilePdf");
      const bytes = await candidateProfilePdf(videos.filter((v) => picked.includes(v.id)), company);
      const href = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = href; a.download = "Recruitly candidate profiles.pdf"; a.click();
      setTimeout(() => URL.revokeObjectURL(href), 10000);
    } catch (e) {
      toast({ title: "Could not make the PDF", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally { setBusy(false); }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Candidate PDF</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">Tick candidates, then download. The PDF has first name, trade, experience, skills and video link only.</p>
        <div className="flex flex-col gap-2 md:flex-row">
          <select aria-label="Trade" value={trade} onChange={(e) => setTrade(e.target.value)} className="h-10 rounded-md border bg-background px-2 text-sm">
            <option value="all">All trades</option>
            {[...new Set(videos.map((v) => v.trade))].map((t) => <option key={t} value={t}>{tradeName(t)}</option>)}
          </select>
          <Input placeholder="Employer name (optional)" value={company} onChange={(e) => setCompany(e.target.value)} />
          <Button onClick={() => void download()} disabled={!picked.length || busy}><Download className="mr-1 h-4 w-4" />{busy ? "Making…" : `Download PDF (${picked.length})`}</Button>
        </div>
        {loading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : shown.length === 0 ? <p className="text-sm text-muted-foreground">No published candidate videos.</p> : shown.map((v) => (
          <label key={v.id} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
            <input type="checkbox" checked={picked.includes(v.id)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, v.id] : p.filter((x) => x !== v.id)))} />
            <span><b>{v.first_name}</b> <span className="text-sm text-muted-foreground">{tradeName(v.trade)} · {v.candidate_code}{v.experience_years != null ? ` · ${yearsLabel(v.experience_years)}` : ""} · {v.availability}</span></span>
          </label>
        ))}
      </CardContent>
    </Card>
  );
};

export default AdminCandidatePdfTab;
