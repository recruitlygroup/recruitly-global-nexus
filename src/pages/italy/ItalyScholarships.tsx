// /study-in-italy/scholarships — regional (DSU) scholarship windows and document routes per university.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { ITALY } from "@/lib/italyIntel";
import { dateStatus } from "@/lib/italyStatus";
import { ITALY_META } from "@/lib/italyMeta";
import StatusBadge from "@/components/italy/StatusBadge";
import DateCell from "@/components/italy/DateCell";
import DeadlineAlerts from "@/components/italy/DeadlineAlerts";
import { Disclaimer, ItalyHero } from "@/components/italy/ItalyShell";

const ItalyScholarships = () => {
  const m = ITALY_META.scholarships;
  useSEO({ title: m.title, description: m.description, canonicalUrl: `${SITE.url}${m.path}` });
  const [q, setQ] = useState("");
  const now = useMemo(() => new Date(), []);
  const rows = useMemo(() => ITALY.scholarships.map((s) => ({ s, r: dateStatus(s, now) }))
    .filter(({ s }) => !q || `${s.university} ${s.body ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.s.body ?? "~").localeCompare(b.s.body ?? "~") || a.s.university.localeCompare(b.s.university)), [q, now]);
  const cycle = ITALY.scholarships[0]?.cycle ?? "";

  return (
    <div className="bg-background">
      <ItalyHero eyebrow="Italy · Regional scholarships (DSU)" title="Italy regional scholarship deadlines and documents" lead="Each Italian university is served by a regional body that runs the scholarship call. See the body, the window and the document route for each university."
        crumbs={[{ label: "Study in Italy", to: "/study-in-italy" }, { label: "Scholarships" }]} />
      <section className="section"><div className="page-container space-y-6">
        <div role="note" className="rounded-lg border border-amber-600/50 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">The windows below belong to the {cycle} cycle.</p>
          <p>Regional bodies publish a new call each year, so these dates will change. We update this page when a body announces its call; get an alert below.</p>
        </div>
        <input aria-label="Search" type="search" placeholder="Search university or regional body" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 w-full max-w-md rounded-md border border-input bg-background px-3 text-sm" />
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[860px] text-sm">
            <caption className="sr-only">Regional scholarship bodies by university</caption>
            <thead className="bg-muted text-left text-primary"><tr>{["University", "Regional body", "Documents route", "Opens", "Deadline", "Status"].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map(({ s, r }) => (
                <tr key={s.id} className="border-t border-border align-top">
                  <td className="p-3 font-semibold"><Link to={`/study-in-italy/universities/${s.universitySlug}`} className="text-primary underline">{s.university}</Link></td>
                  <td className="p-3">{s.body ?? "–"}{!s.portalListed && <span className="block text-xs text-muted-foreground">Not listed on the university portal</span>}</td>
                  <td className="p-3">{s.docCategory ?? "–"}
                    {s.requirements.length > 0 && <details className="mt-1"><summary className="cursor-pointer text-xs text-primary underline">What you need</summary><ul className="mt-1 list-disc pl-4 text-xs text-muted-foreground">{s.requirements.map((x) => <li key={x}>{x}</li>)}</ul></details>}</td>
                  <td className="whitespace-nowrap p-3"><DateCell exact={s.opens} text={s.opensText} /></td><td className="whitespace-nowrap p-3"><DateCell exact={s.deadline} text={s.deadlineText} /></td>
                  <td className="p-3"><StatusBadge r={r} /></td>
                </tr>))}
            </tbody>
          </table>
        </div>
        <Disclaimer />
        <DeadlineAlerts placement="scholarships" />
      </div></section>
    </div>
  );
};
export default ItalyScholarships;
