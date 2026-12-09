// Verified deadline / university pages for a study destination (data in src/data/countryIntel/<country>.ts).
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, ShieldAlert } from "lucide-react";
import PageHero from "@/components/PageHero";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { COUNTRY_INTEL } from "@/data/countryIntel/georgia";
import type { CountryIntel, IntelUniversity } from "@/data/countryIntel/types";
import { BADGE, intakeStatus, mdText } from "@/lib/countryIntelStatus";
import NotFound from "../NotFound";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const Verified = ({ c }: { c: CountryIntel }) => <p className="text-sm text-white/70">Checked against official university pages on {fmt(c.verifiedOn)}. Dates change, so confirm on the official page before you apply.</p>;
const Notices = ({ c }: { c: CountryIntel }) => (
  <>{c.notices.map((n) => (
    <div key={n.title} className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
      <p className="flex items-center gap-2 font-bold"><ShieldAlert className="h-5 w-5" aria-hidden /> {n.title}</p>
      <p className="mt-1 text-sm">{n.body}</p>
      <p className="mt-2 text-xs"><a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Source: {n.sourceLabel}</a></p>
    </div>))}</>
);
const Disclaimer = () => <p className="rounded-md border border-border bg-secondary/50 p-4 text-sm text-muted-foreground">Compiled from the universities' own pages. Only facts we could read there are shown; anything a university does not publish is marked as not published. This is general information, not immigration or legal advice. Recruitly Group charges NPR 0 for counselling and seat booking.</p>;

const useIntel = (slug: string) => COUNTRY_INTEL[slug];
const base = (slug: string) => `/study-in-${slug}`;

export const CountryDeadlines = ({ slug }: { slug: string }) => {
  const c = useIntel(slug); const now = useMemo(() => new Date(), []);
  useSEO({ title: `${c?.name ?? "Country"} Admission Deadlines and Intakes`, description: c ? `Intake windows, deadlines and application fees for universities in ${c.name}, checked against official university pages.` : "Deadlines", canonicalUrl: `${SITE.url}${base(slug)}/deadlines`, noIndex: !c });
  if (!c) return <NotFound />;
  const rows = c.universities.flatMap((u) => u.intakes.map((w) => ({ u, w, s: intakeStatus(w, now) })));
  const order = { "closing-soon": 0, open: 1, upcoming: 2, rolling: 3, unknown: 4 } as const;
  rows.sort((a, b) => order[a.s.status] - order[b.s.status] || (a.s.deadline?.getTime() ?? 9e15) - (b.s.deadline?.getTime() ?? 9e15));
  const none = c.universities.filter((u) => u.intakes.length === 0);
  return (
    <div className="bg-background">
      <PageHero eyebrow={`Study in ${c.name}`} title={`${c.name} admission deadlines and intakes`} subtitle="What is open, what is closing and what is coming, for the universities we place students into."><Verified c={c} /></PageHero>
      <section className="section"><div className="page-container space-y-8">
        <Notices c={c} />
        <div className="overflow-x-auto rounded-lg border border-border bg-card"><table className="w-full text-left text-sm">
          <thead className="bg-secondary/60"><tr><th className="p-3">University</th><th className="p-3">Intake</th><th className="p-3">Dates published</th><th className="p-3">Status today</th><th className="p-3">Application fee</th></tr></thead>
          <tbody>{rows.map(({ u, w, s }) => (<tr key={u.slug + w.label} className="border-t border-border align-top">
            <td className="p-3"><Link to={`${base(slug)}/universities/${u.slug}`} className="font-semibold text-primary underline">{u.name}</Link><p className="text-xs text-muted-foreground">{u.type} university, {u.city}</p></td>
            <td className="p-3">{w.label}</td>
            <td className="p-3">{w.kind === "window" ? `${mdText(w.opens)} to ${mdText(w.deadline)}` : w.kind === "deadline" ? `Deadline ${mdText(w.deadline)}` : "No fixed date"}<span className="block text-xs text-muted-foreground">Repeats each year</span></td>
            <td className="p-3"><span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${BADGE[s.status]}`}>{s.label}</span></td>
            <td className="p-3">{u.applicationFee ?? "Not published"}</td></tr>))}</tbody></table></div>
        {none.length > 0 && <p className="text-sm text-muted-foreground">Not listed because we have not verified their dates yet: {none.map((u) => u.name).join(", ")}. <Link to="/contact" className="font-semibold text-primary underline">Ask a counsellor</Link>.</p>}
        <p className="text-sm text-muted-foreground">The dates repeat every year as the universities publish them without a year, so the status above is worked out from today's date. Rolling means the university takes applications without a fixed cut-off.</p>
        <Disclaimer />
      </div></section>
    </div>
  );
};

export const CountryUniversities = ({ slug }: { slug: string }) => {
  const c = useIntel(slug);
  useSEO({ title: `Universities in ${c?.name ?? ""}: Fees, Intakes, How to Apply`, description: c ? `${c.universities.length} universities in ${c.name} with application fees, intakes and how to apply, checked against official pages.` : "Universities", canonicalUrl: `${SITE.url}${base(slug)}/universities`, noIndex: !c });
  if (!c) return <NotFound />;
  return (
    <div className="bg-background">
      <PageHero eyebrow={`Study in ${c.name}`} title={`Universities in ${c.name}`} subtitle="Programmes, intakes, application fees and how to apply, one page per university."><Verified c={c} /></PageHero>
      <section className="section"><div className="page-container space-y-8">
        <Notices c={c} />
        <ul className="grid gap-4 md:grid-cols-2">{c.universities.map((u) => (<li key={u.slug} className="rounded-lg border border-border bg-card p-5">
          <Link to={`${base(slug)}/universities/${u.slug}`} className="text-lg font-bold text-primary underline">{u.name}</Link>
          <p className="text-sm text-muted-foreground">{u.type} university, {u.city}</p>
          <p className="mt-2 text-sm">{u.programs.join(", ")}</p>
          <p className="mt-1 text-sm text-muted-foreground">Application fee: {u.applicationFee ?? "not published"}{u.verified === "unverified" ? ". Dates not yet verified." : ""}</p></li>))}</ul>
        <Disclaimer />
      </div></section>
    </div>
  );
};

const Row = ({ k, v, note }: { k: string; v: string | null; note?: string }) => (
  <div className="border-t border-border py-3"><dt className="text-sm font-semibold text-primary">{k}</dt><dd className="mt-1">{v ?? <span className="text-muted-foreground">Not published</span>}{note && <span className="mt-1 block text-sm text-muted-foreground">{note}</span>}</dd></div>
);

export const CountryUniversityPage = ({ slug }: { slug: string }) => {
  const { uni } = useParams(); const c = useIntel(slug); const now = useMemo(() => new Date(), []);
  const u: IntelUniversity | undefined = c?.universities.find((x) => x.slug === uni);
  useSEO({ title: u ? `${u.name}: Intakes, Fees, How to Apply` : "University", description: u ? `${u.name} in ${u.city}: intakes, application fee, English requirement and how international students apply. Checked against official pages.` : "University", canonicalUrl: `${SITE.url}${base(slug)}/universities/${uni}`, noIndex: !u });
  if (!c || !u) return <NotFound />;
  return (
    <div className="bg-background">
      <PageHero eyebrow={`Study in ${c.name}`} title={u.name} subtitle={`${u.type} university in ${u.city}. ${u.programs.join(", ")}.`}><Verified c={c} /></PageHero>
      <section className="section"><div className="page-container grid gap-10 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          {u.type === "Public" && <Notices c={c} />}
          <h2 className="text-2xl">Intakes and deadlines</h2>
          {u.intakes.length === 0 ? <p className="text-muted-foreground">We have not verified this university's dates from an official page yet, so we publish none.</p> :
            <ul className="space-y-3">{u.intakes.map((w) => { const s = intakeStatus(w, now); return (<li key={w.label} className="rounded-lg border border-border bg-card p-4">
              <p className="font-semibold">{w.label}: {w.kind === "window" ? `${mdText(w.opens)} to ${mdText(w.deadline)}` : w.kind === "deadline" ? `deadline ${mdText(w.deadline)}` : "no fixed deadline"}</p>
              <span className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-semibold ${BADGE[s.status]}`}>{s.label}</span>
              {w.note && <p className="mt-2 text-sm text-muted-foreground">{w.note}</p>}
              <p className="mt-1 text-xs"><a href={w.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Official source</a></p></li>); })}</ul>}
          <h2 className="text-2xl">How to apply</h2>
          <ol className="list-decimal space-y-2 pl-5">{u.process.map((p) => <li key={p}>{p}</li>)}</ol>
          {u.notes.length > 0 && (<><h2 className="text-2xl">Good to know</h2><ul className="list-disc space-y-2 pl-5 text-muted-foreground">{u.notes.map((n) => <li key={n}>{n}</li>)}</ul></>)}
        </div>
        <aside className="space-y-4 lg:col-span-2"><dl className="rounded-lg border border-border bg-card p-5">
          <Row k="Application fee" v={u.applicationFee} note={u.applicationFeeNote} />
          <Row k="Tuition" v={u.tuition} note={u.tuitionNote} />
          <Row k="English requirement" v={u.english} />
          <Row k="Programmes" v={u.programs.join(", ")} /></dl>
          <a href={u.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-primary underline">Official admissions page <ExternalLink className="h-4 w-4" aria-hidden /></a>
          <div className="rounded-lg bg-primary p-5 text-white"><p className="font-bold">Want help applying?</p><p className="mt-1 text-sm text-white/80">Check your chances with WiseScore, then talk to a counsellor. NPR 0 for counselling and seat booking.</p>
            <Link to="/wisescore" className="mt-3 inline-block rounded-md bg-accent px-4 py-2 font-semibold text-white">Check my chances</Link></div>
        </aside>
        <div className="lg:col-span-5"><Disclaimer /></div>
      </div></section>
    </div>
  );
};
