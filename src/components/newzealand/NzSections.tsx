// Presentational sections for the New Zealand employer hub.
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, Loader2, Printer, ShieldCheck } from "lucide-react";
import { Icon } from "@/components/blocks/Icon";
import type { IconName } from "@/components/blocks/icons";
import { supabase } from "@/integrations/supabase/client";
import { notifyTeam } from "@/lib/notifyTeam";
import { track } from "@/lib/track";
import { NZ_FACTS, type NzCandidate } from "@/data/nzFacts";
import { NZ_GUIDE, NZ_MODELS, NZ_SECTORS } from "@/data/nzHubContent";
import type { NzPrefill } from "./NzVacancyForm";

type Request = (p: Omit<NzPrefill, "nonce">) => void;
const wrap = "page-container";

/** Capabilities already stated across the NZ pages, plus any REAL measured metrics supplied in nzFacts.ts. */
export const NzTrustBar = () => {
  const facts = [
    { value: "3 pools", label: "Nepal, Bulgaria and the EU" },
    { value: "2 teams", label: "Screening in Kathmandu and Sofia" },
    { value: "Video", label: "Practical-skills evidence for trades" },
    { value: "Your adviser", label: "leads visas; we never act as immigration advisers" },
    ...NZ_FACTS.trustMetrics,
  ];
  return (
    <section aria-label="Why employers use Recruitly Group" className="border-y border-border bg-secondary/50">
      <dl className={`${wrap} grid grid-cols-2 gap-x-6 gap-y-4 py-6 md:grid-cols-4`}>
        {facts.map((m) => (<div key={m.value + m.label}><dt className="text-xl font-bold text-primary">{m.value}</dt><dd className="text-sm text-muted-foreground">{m.label}</dd></div>))}
      </dl>
    </section>
  );
};

export const NzIndustries = ({ onRequest }: { onRequest: Request }) => (
  <section id="industries" className="section"><div className={wrap}>
    <h2 className="text-2xl md:text-3xl">Industries and roles we recruit for</h2>
    <p className="mt-2 max-w-2xl text-muted-foreground">Find your role, then tap it to start a vacancy with the sector and title already filled in.</p>
    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {NZ_SECTORS.map((s) => (
        <article key={s.id} className="flex flex-col rounded-lg border border-border bg-card p-5">
          <h3 className="flex items-center gap-2 text-lg"><Icon name={s.icon as IconName} className="h-5 w-5 text-primary" />{s.name}</h3>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${s.name} roles`}>
            {s.roles.map((r) => (<li key={r}><button type="button" onClick={() => onRequest({ sector: s.id, role: r })} className="rounded-full border border-input px-3 py-1 text-sm hover:border-primary hover:text-primary">{r}</button></li>))}
          </ul>
          {s.note && <p className="mt-3 text-xs text-muted-foreground">{s.note}</p>}
          <button type="button" onClick={() => onRequest({ sector: s.id })} className="mt-auto pt-4 text-left text-sm font-semibold text-primary underline">Request {s.name.toLowerCase()} staff →</button>
        </article>
      ))}
    </div>
  </div></section>
);

/** Only renders when real, consented, anonymised candidates are provided in nzFacts.ts. */
export const NzCandidates = ({ onRequest }: { onRequest: Request }) => {
  const list: NzCandidate[] = NZ_FACTS.candidates;
  if (!list.length) return null;
  return (
    <section id="candidates" className="section bg-secondary/40"><div className={wrap}>
      <h2 className="text-2xl md:text-3xl">Pre-vetted candidates available now</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">Anonymised profiles of real candidates who have agreed to be shown. Request a full CV or an interview.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <article key={c.ref} className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Candidate #{c.ref}{c.country ? ` · ${c.country}` : ""}</p>
            <h3 className="mt-1 text-lg">{c.role}</h3>
            <p className="text-sm text-muted-foreground">{c.experience} · {c.availability}</p>
            <ul className="mt-3 flex flex-wrap gap-2">{c.readiness.map((r) => <li key={r} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{r}</li>)}</ul>
            <button type="button" onClick={() => { track("nz_candidate_request", { ref: c.ref }); onRequest({ role: c.role, note: `Please send CV / arrange interview for candidate #${c.ref}` }); }}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary underline">Request CV / interview <ArrowRight className="h-4 w-4" aria-hidden /></button>
          </article>
        ))}
      </div>
    </div></section>
  );
};

export const NzAewv = () => (
  <section id="aewv" className="section"><div className={wrap}>
    <h2 className="text-2xl md:text-3xl">AEWV hiring, made simpler and safer for your accreditation</h2>
    <p className="mt-2 max-w-3xl text-muted-foreground">You stay the accredited employer and your licensed adviser leads the Job Check and visa. We take care of the sourcing, screening and preparation around them.</p>
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      {[
        { icon: "clipboard", t: "Job Check and document readiness", b: "We organise candidate evidence (experience, qualifications, references) in the form your adviser needs, so the Job Check and visa steps are not held up by missing paperwork. We do not lodge applications." },
        { icon: "usercheck", t: "Skills, English and background checks", b: "Practical-skills testing and video evidence for trades, a working-English check, qualification review, and checks that police certificate and health information are ready to provide." },
        { icon: "shield", t: "Ethical recruitment standards", b: "Clear written terms and an employer-pays model: we do not charge candidates recruitment fees. That helps protect your Immigration New Zealand accreditation from exploitation risk." },
        { icon: "plane", t: "Relocation and onboarding support", b: "Travel coordination, airport pickup and settling-in support after placement, so people arrive ready to start work." },
      ].map((x) => (
        <div key={x.t} className="rounded-lg border border-border bg-card p-5">
          <h3 className="flex items-center gap-2 text-lg"><Icon name={(x.icon === "shield" ? "badge" : x.icon) as IconName} className="h-5 w-5 text-primary" />{x.t}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{x.b}</p>
        </div>
      ))}
    </div>
    <p className="mt-5 rounded-md border border-border bg-secondary/50 p-4 text-sm text-muted-foreground">
      General information, not immigration advice. Recruitly Group is not a licensed immigration adviser. Read the <Link className="font-semibold text-primary underline" to="/new-zealand/visa-pathways-overview">AEWV overview</Link>.
    </p>
  </div></section>
);

export const NzEngagement = ({ onRequest }: { onRequest: Request }) => (
  <section id="engagement" className="section bg-secondary/40"><div className={wrap}>
    <h2 className="text-2xl md:text-3xl">Flexible ways to work with us</h2>
    <div className="mt-8 grid gap-5 md:grid-cols-3">
      {NZ_MODELS.map((m) => (
        <article key={m.title} className="rounded-lg border border-border bg-card p-5">
          <h3 className="flex items-center gap-2 text-lg"><Icon name={m.icon as IconName} className="h-5 w-5 text-primary" />{m.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{m.body}</p>
        </article>
      ))}
    </div>
    <div className="mt-6 flex flex-col gap-4 rounded-lg border-2 border-primary bg-primary/5 p-6 md:flex-row md:items-center md:justify-between">
      <div className="flex gap-3"><ShieldCheck className="mt-1 h-6 w-6 flex-none text-primary" aria-hidden />
        <div><h3 className="text-xl">{NZ_FACTS.guaranteeDays}-day candidate replacement guarantee</h3>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">If a placed candidate leaves or is not suitable in the first {NZ_FACTS.guaranteeDays} days, we work with you to source a replacement. Full conditions are in your service agreement, and nothing is owed until you decide to hire.</p></div></div>
      <button type="button" onClick={() => onRequest({})} className="inline-flex h-11 flex-none items-center justify-center rounded-md bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90">Submit a vacancy</button>
    </div>
  </div></section>
);

/** Gated checklist: email + company unlock it on-screen (no wage figures are invented). The lead goes through the same B2B pipeline. */
export const NzGuideGate = () => {
  const [email, setEmail] = useState(""); const [company, setCompany] = useState(""); const [hp, setHp] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [open, setOpen] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (company.trim().length < 2) { setErr("Enter your company name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErr("Enter a valid work email."); return; }
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("submit-b2b-lead", { body: {
      market: "newzealand", contactType: "direct_employer", companyName: company.trim(), contactName: "Guide download", email: email.trim(),
      trade: "Hiring guide download", workersNeeded: "n/a", timeframe: "n/a", pools: ["nepal", "bulgaria", "eu"], message: `Downloaded: ${NZ_GUIDE.title}`,
      sourcePage: "/new-zealand#guide", honeypot: hp } });
    setBusy(false);
    if (error || data?.error) { setErr(data?.error || "We could not unlock the guide. Please try again."); return; }
    void notifyTeam("Recruitly New Zealand guide", { subject: `NZ guide download: ${company}`, email, company, message: NZ_GUIDE.title });
    track("generate_lead", { market: "newzealand", form: "guide" }); track("nz_guide_unlock");
    setOpen(true);
  };
  return (
    <section id="guide" className="section"><div className={wrap}>
      <div className="rounded-lg border border-border bg-card p-6 md:p-8">
        <p className="eyebrow mb-2">Not ready to submit a vacancy?</p>
        <h2 className="text-2xl md:text-3xl">{NZ_GUIDE.title}</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">A practical checklist: employer position, the role and worker, documents, timeline and onboarding. Enter your work email to unlock it.</p>
        {!open ? (
          <form onSubmit={submit} noValidate className="mt-5 grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end" aria-label="Unlock the hiring checklist">
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label htmlFor="nz-guide-site">Leave empty</label><input id="nz-guide-site" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></div>
            <div><label htmlFor="nz-guide-co" className="text-sm font-medium">Company</label><input id="nz-guide-co" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
            <div><label htmlFor="nz-guide-em" className="text-sm font-medium">Work email</label><input id="nz-guide-em" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
            <button type="submit" disabled={busy} className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-60">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />} Unlock the checklist</button>
            {err && <p role="alert" className="text-sm text-destructive md:col-span-3">{err}</p>}
            <p className="text-xs text-muted-foreground md:col-span-3">We will email you occasionally about hiring in New Zealand. Unsubscribe any time. See our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
          </form>
        ) : (
          <div className="mt-6" id="guide-content">
            <p className="text-sm text-muted-foreground">{NZ_GUIDE.intro}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {NZ_GUIDE.groups.map((g) => (<div key={g.title} className="rounded-md border border-border p-4"><h3 className="text-base">{g.title}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{g.items.map((i) => <li key={i}>{i}</li>)}</ul></div>))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 print:hidden">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-md border-2 border-primary px-4 py-2 text-sm font-semibold text-primary"><Printer className="h-4 w-4" aria-hidden /> Print or save as PDF</button>
              {NZ_FACTS.guideDownloadUrl && <a href={NZ_FACTS.guideDownloadUrl} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Download className="h-4 w-4" aria-hidden /> Download PDF</a>}
            </div>
          </div>
        )}
      </div>
    </div></section>
  );
};
