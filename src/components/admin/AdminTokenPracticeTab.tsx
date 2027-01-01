// Students who practised the Korea token form, and those who told us they were selected.
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
type Row = { id: string; kind: "practice" | "selected"; full_name: string; email: string; phone: string | null; mistakes: string[]; emailed_at: string | null; created_at: string };

const SUBJECT = "Your Korean Embassy verification appointment: what to prepare";
const BODY = `Hello,\n\nCongratulations on being selected. Please check the date and instructions in the Embassy's own email first.\n\nBring: original passport and a scan, academic documents and copies attested by MoFA Nepal (NEB and CTEVT copies stamped by the Ministry of Education first), the attestation application form, your letter of purpose and proof of your appointment. Go in person.\n\nReply to this email if you want us to check your file.\n\nRecruitly Group\n+977 974 320 8282`;

const AdminTokenPracticeTab = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [kind, setKind] = useState<Row["kind"]>("selected");

  const load = useCallback(async () => {
    const { data, error } = await db.from("token_practice").select("*").order("created_at", { ascending: false }).limit(2000);
    if (error) toast({ title: "Could not load entries", description: error.message, variant: "destructive" });
    setRows(data ?? []);
  }, [toast]);
  useEffect(() => { void load(); }, [load]);

  const shown = rows.filter((r) => r.kind === kind);
  const waiting = [...new Set(shown.filter((r) => !r.emailed_at).map((r) => r.email.toLowerCase()))];
  const copy = async () => {
    await navigator.clipboard.writeText(waiting.join(", "));
    toast({ title: `${waiting.length} addresses copied`, description: "Put them in BCC." });
  };
  const mark = async (id: string) => {
    const { error } = await db.from("token_practice").update({ emailed_at: new Date().toISOString() }).eq("id", id);
    if (error) toast({ title: "Not saved", description: error.message, variant: "destructive" });
    void load();
  };

  return (
    <Card>
      <CardHeader><CardTitle>Korea token practice</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {(["selected", "practice"] as const).map((k) => (
            <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)}>
              {k === "selected" ? "Got a token" : "Practised"} ({rows.filter((r) => r.kind === k).length})
            </Button>
          ))}
          <Button size="sm" variant="outline" disabled={!waiting.length} onClick={() => void copy()}>Copy emails not yet written to</Button>
        </div>
        {!shown.length && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
        {shown.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm">
            <div>
              <p className="font-medium">{r.full_name}</p>
              <p className="text-muted-foreground">{r.email}{r.phone ? ` · ${r.phone}` : ""} · {new Date(r.created_at).toLocaleDateString()}{r.kind === "practice" ? ` · ${r.mistakes.length} mistakes` : ""}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" asChild>
                <a href={`mailto:${r.email}?subject=${encodeURIComponent(SUBJECT)}${r.kind === "selected" ? `&body=${encodeURIComponent(BODY)}` : ""}`}>Email</a>
              </Button>
              {r.emailed_at ? <span className="self-center text-muted-foreground">Emailed</span> : <Button size="sm" variant="ghost" onClick={() => void mark(r.id)}>Mark emailed</Button>}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AdminTokenPracticeTab;
