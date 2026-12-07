// /employer/portal — employers and hiring agencies sign in, create opportunities and track review status.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Clock, Loader2, LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { useEmployerAccount } from "@/hooks/useEmployerAccount";
import { SITE } from "@/config/site";
import { FILTERS, STATUS, type EmployerOpp } from "@/lib/employerOpp";

function AuthCard({ onDone }: { onDone: () => void }) {
  const { toast } = useToast();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ email: "", password: "", company: "", type: "employer", country: "", contact: "", phone: "" });
  const [sent, setSent] = useState(false);
  const set = (k: string) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.password });
        if (error) throw error; onDone();
      } else {
        if (!f.company.trim() || !f.contact.trim()) throw new Error("Company name and your name are required.");
        if (f.password.length < 8) throw new Error("Use a password of at least 8 characters.");
        const { data, error } = await supabase.auth.signUp({ email: f.email.trim(), password: f.password,
          options: { emailRedirectTo: `${SITE.url}/employer/portal`, data: { full_name: f.contact.trim(), whatsapp: f.phone.trim() || null, nationality: null, employer_company: f.company.trim(), employer_type: f.type, employer_country: f.country.trim(), employer_contact: f.contact.trim(), employer_phone: f.phone.trim() } } });
        if (error) throw error;
        if (data.session) onDone(); else setSent(true);
      }
    } catch (err) { toast({ title: mode === "in" ? "Could not sign in" : "Could not create account", description: err instanceof Error ? err.message : undefined, variant: "destructive" }); }
    finally { setBusy(false); }
  };

  if (sent) return <div className="rounded-xl border bg-card p-6 text-center space-y-2"><h2 className="text-xl font-semibold">Check your email</h2><p className="text-muted-foreground text-sm">We sent a confirmation link to {f.email}. Open it, then sign in here. Our team approves new accounts, usually within one working day.</p></div>;
  return (
    <form onSubmit={submit} className="rounded-xl border bg-card p-6 space-y-4">
      <div className="flex gap-2 text-sm">
        {(["up", "in"] as const).map((m) => <button key={m} type="button" onClick={() => setMode(m)} className={`flex-1 rounded-lg py-2 border ${mode === m ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"}`}>{m === "up" ? "Create account" : "Sign in"}</button>)}
      </div>
      {mode === "up" && <>
        <div className="space-y-1.5"><Label htmlFor="ep-type">I am a</Label>
          <Select value={f.type} onValueChange={(v) => setF((p) => ({ ...p, type: v }))}><SelectTrigger id="ep-type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="employer">Employer hiring directly</SelectItem><SelectItem value="agency">Hiring or recruitment agency</SelectItem></SelectContent></Select></div>
        <div className="space-y-1.5"><Label htmlFor="ep-company">Company name *</Label><Input id="ep-company" autoComplete="organization" value={f.company} onChange={set("company")} required /></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5"><Label htmlFor="ep-contact">Your name *</Label><Input id="ep-contact" autoComplete="name" value={f.contact} onChange={set("contact")} required /></div>
          <div className="space-y-1.5"><Label htmlFor="ep-phone">Phone / WhatsApp</Label><Input id="ep-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
        </div>
        <div className="space-y-1.5"><Label htmlFor="ep-country">Company country</Label><Input id="ep-country" autoComplete="country-name" value={f.country} onChange={set("country")} placeholder="e.g. Bulgaria" /></div>
      </>}
      <div className="space-y-1.5"><Label htmlFor="ep-email">Work email</Label><Input id="ep-email" type="email" value={f.email} onChange={set("email")} required autoComplete="email" /></div>
      <div className="space-y-1.5"><Label htmlFor="ep-password">Password</Label><Input id="ep-password" type="password" value={f.password} onChange={set("password")} required autoComplete={mode === "in" ? "current-password" : "new-password"} /></div>
      <Button type="submit" className="w-full" disabled={busy}>{busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{mode === "in" ? "Sign in" : "Create account"}</Button>
    </form>
  );
}

export default function EmployerPortal() {
  useSEO({ title: `Employer portal | ${SITE.name}`, description: "Post hiring opportunities with Recruitly Group.", canonicalUrl: `${SITE.url}/employer/portal`, noIndex: true });
  const nav = useNavigate(); const { toast } = useToast();
  const { user, account, loading, reload, signOut } = useEmployerAccount();
  const [opps, setOpps] = useState<EmployerOpp[] | null>(null);
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!account) { setOpps(null); return; }
    (supabase as any).from("employer_opportunities").select("*").order("updated_at", { ascending: false })
      .then(({ data, error }: any) => { if (error) toast({ title: "Could not load opportunities", description: error.message, variant: "destructive" }); else setOpps(data as EmployerOpp[]); });
  }, [account, toast]);

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.key, (opps ?? []).filter((o) => f.match(o.status)).length])), [opps]);
  const shown = (opps ?? []).filter((o) => FILTERS.find((f) => f.key === filter)!.match(o.status));

  const create = async () => {
    if (!user) return; setCreating(true);
    const { data, error } = await (supabase as any).from("employer_opportunities").insert({ owner_id: user.id, status: "draft" }).select("id").single();
    setCreating(false);
    if (error) toast({ title: "Could not create", description: error.message, variant: "destructive" }); else nav(`/employer/portal/${data.id}`);
  };

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;

  if (!user) return (
    <div className="max-w-md mx-auto px-4 pt-28 pb-20">
      <h1 className="text-3xl font-bold mb-2">Employer portal</h1>
      <p className="text-muted-foreground mb-6">Post your hiring needs, track their review, and see them go live. Employers and licensed agencies welcome.</p>
      <AuthCard onDone={() => void reload()} />
    </div>);

  if (!account) return (
    <div className="max-w-md mx-auto px-4 pt-28 pb-20 text-center space-y-3">
      <h1 className="text-2xl font-bold">Finish setting up</h1>
      <p className="text-muted-foreground text-sm">This sign-in has no employer account yet. Sign out and create an employer account, or contact {SITE.name}.</p>
      <Button variant="outline" onClick={signOut}>Sign out</Button>
    </div>);

  return (
    <div className="max-w-5xl mx-auto px-4 pt-28 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div><h1 className="text-3xl font-bold">Opportunities</h1><p className="text-muted-foreground text-sm flex items-center gap-1.5"><Building2 className="w-4 h-4" />{account.company_name} · {account.account_type === "agency" ? "Agency" : "Employer"}</p></div>
        <div className="flex gap-2">
          <Button onClick={create} disabled={creating}>{creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}Create opportunity</Button>
          <Button variant="ghost" onClick={signOut} aria-label="Sign out"><LogOut className="w-4 h-4" /></Button>
        </div>
      </div>

      {account.status !== "approved" && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 text-amber-900 p-4 text-sm flex gap-2">
          <Clock className="w-4 h-4 mt-0.5 shrink-0" />
          <p>{account.status === "pending" ? "Your account is awaiting approval by our team (usually within one working day). You can already draft opportunities; submitting opens once you are approved." : "This account is suspended. Please contact us."}</p>
        </div>)}

      <div className="flex flex-wrap gap-2 mb-4">
        {FILTERS.map((f) => <button key={f.key} type="button" onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}
          className={`rounded-full px-3.5 py-1.5 text-sm border ${filter === f.key ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"}`}>{f.label}{opps && <span className="ml-1.5 opacity-70">{counts[f.key]}</span>}</button>)}
      </div>

      {!opps ? <div className="py-16 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        : shown.length === 0 ? <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">{opps.length === 0 ? "You have not created any opportunities yet." : "Nothing here."}</div>
        : <ul className="space-y-3">{shown.map((o) => (
          <li key={o.id}><Link to={`/employer/portal/${o.id}`} className="block rounded-xl border bg-card p-4 hover:border-primary/50 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0"><p className="font-semibold truncate">{o.job_title || "Untitled opportunity"}</p>
                <p className="text-sm text-muted-foreground">{[o.country, o.category, o.vacancies ? `${o.vacancies} openings` : null].filter(Boolean).join(" · ") || "Not filled in yet"}</p></div>
              <span className={`text-xs font-medium border rounded-full px-2.5 py-1 ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
            </div>
            {o.status === "changes_requested" && o.review_note && <p className="mt-2 text-sm text-orange-800 bg-orange-50 rounded-md px-3 py-2">Staff: {o.review_note}</p>}
          </Link></li>))}</ul>}
    </div>
  );
}
