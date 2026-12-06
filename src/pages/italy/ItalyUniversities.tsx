// /study-in-italy/universities — every Italian university we cover, with next deadline and guide count.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { ITALY, nextCall } from "@/lib/italyIntel";
import { dateStatus, fmtDate } from "@/lib/italyStatus";
import { ITALY_META } from "@/lib/italyMeta";
import StatusBadge from "@/components/italy/StatusBadge";
import { ItalyHero } from "@/components/italy/ItalyShell";

const ItalyUniversities = () => {
  const m = ITALY_META.universities;
  useSEO({ title: m.title, description: m.description, canonicalUrl: `${SITE.url}${m.path}` });
  const [q, setQ] = useState(""); const now = useMemo(() => new Date(), []);
  const list = useMemo(() => ITALY.universities.filter((u) => !q || u.name.toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="bg-background">
      <ItalyHero eyebrow="Italy · University series" title="Italian universities: deadlines, scholarships and guides" lead="Pick a university to see its application calls, its regional scholarship window and every guide we have written about it."
        crumbs={[{ label: "Study in Italy", to: "/study-in-italy" }, { label: "Universities" }]} />
      <section className="section"><div className="page-container space-y-6">
        <input aria-label="Search universities" type="search" placeholder="Search universities" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 w-full max-w-md rounded-md border border-input bg-background px-3 text-sm" />
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => { const n = nextCall(u.slug, now); return (
            <li key={u.slug} className="flex flex-col rounded-lg border border-border bg-card p-4">
              <Link to={`/study-in-italy/universities/${u.slug}`} className="text-lg font-bold text-primary underline">{u.name}</Link>
              <p className="mt-2 text-sm text-muted-foreground">{n ? `Next: ${n.call}, ${n.deadline ? `deadline ${fmtDate(n.deadline)}` : n.opens ? `opens ${fmtDate(n.opens)}` : "dates to be announced"}` : "No upcoming call announced yet"}</p>
              <div className="mt-2 flex items-center gap-3">{n && <StatusBadge r={dateStatus(n, now)} />}<span className="text-xs text-muted-foreground">{u.guides.length ? `${u.guides.length} guide${u.guides.length > 1 ? "s" : ""}` : "Guide coming soon"}</span></div>
            </li>); })}
        </ul>
      </div></section>
    </div>
  );
};
export default ItalyUniversities;
