// /study-in-italy — the front door: what is closing soon or coming up, newest guides, and the tools.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { ITALY, sortCalls } from "@/lib/italyIntel";
import { dateStatus, fmtDate } from "@/lib/italyStatus";
import { ITALY_META } from "@/lib/italyMeta";
import StatusBadge from "@/components/italy/StatusBadge";
import DeadlineAlerts from "@/components/italy/DeadlineAlerts";
import { ItalyHero } from "@/components/italy/ItalyShell";

const ItalyHub = () => {
  const m = ITALY_META.hub; const now = useMemo(() => new Date(), []);
  useSEO({ title: m.title, description: m.description, canonicalUrl: `${SITE.url}${m.path}` });
  const soon = useMemo(() => sortCalls(ITALY.calls, now).map((c) => ({ c, r: dateStatus(c, now) })).filter(({ r }) => ["closing-soon", "open", "deadline-set", "upcoming"].includes(r.status)).slice(0, 6), [now]);
  const guides = useMemo(() => { const seen = new Set<string>(); return ITALY.universities.flatMap((u) => u.guides.map((g) => ({ ...g, uni: u.name })))
    .filter((g) => (seen.has(g.slug) ? false : (seen.add(g.slug), true))).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6); }, []);
  const tools = [
    { to: "/study-in-italy/deadlines", t: "Deadlines and calls", b: `${ITALY.calls.length} application calls with live open / closed status.` },
    { to: "/study-in-italy/scholarships", t: "Regional scholarships", b: "DSU bodies, windows and the documents each one needs." },
    { to: "/study-in-italy/universities", t: "University series", b: `${ITALY.universities.length} universities, each with its calls, scholarship and guides.` },
    { to: "/wisescore", t: "WiseScore", b: "Check your admission and scholarship chances for Italy." },
  ];
  return (
    <div className="bg-background">
      <ItalyHero eyebrow="Study in Italy" title="Study in Italy: deadlines, scholarships and university guides" lead="Check what is open, what is closing and what is coming, then read our guide to the universities you like." />
      <section className="section"><div className="page-container space-y-10">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{tools.map((x) => (<li key={x.to}><Link to={x.to} className="group block h-full rounded-lg border border-border bg-card p-4 hover:border-primary">
          <p className="flex items-center gap-1 font-bold text-primary">{x.t} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></p><p className="mt-1 text-sm text-muted-foreground">{x.b}</p></Link></li>))}</ul>
        <div><h2 className="text-2xl">Closing soon and coming up</h2>
          {soon.length === 0 ? <p className="mt-2 text-muted-foreground">No dated calls are open right now. Get an alert below and we will tell you when one is announced.</p> :
            <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">{soon.map(({ c, r }) => (<li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div><Link to={`/study-in-italy/universities/${c.universitySlug}`} className="font-semibold text-primary underline">{c.university}</Link><p className="text-sm text-muted-foreground">{c.call} · {c.deadline ? `deadline ${fmtDate(c.deadline)}` : c.opens ? `opens ${fmtDate(c.opens)}` : "dates to be confirmed"}</p></div>
              <StatusBadge r={r} /></li>))}</ul>}
          <p className="mt-3"><Link to="/study-in-italy/deadlines" className="font-semibold text-primary underline">See every deadline →</Link></p></div>
        {guides.length > 0 && <div><h2 className="text-2xl">Latest university guides</h2><ul className="mt-3 grid gap-3 md:grid-cols-2">{guides.map((g) => (<li key={g.slug} className="rounded-lg border border-border bg-card p-4"><Link to={`/blog/${g.slug}`} className="font-semibold text-primary underline">{g.title}</Link><p className="mt-1 text-xs text-muted-foreground">{g.uni}{g.date ? ` · ${fmtDate(String(g.date).slice(0, 10))}` : ""}</p></li>))}</ul></div>}
        <DeadlineAlerts placement="hub" />
      </div></section>
    </div>
  );
};
export default ItalyHub;
