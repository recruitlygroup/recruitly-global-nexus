// /study-in-italy/deadlines — every Italian university call in one tracker, status computed live from dates.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { ITALY, sortCalls } from "@/lib/italyIntel";
import { dateStatus, type CallStatus } from "@/lib/italyStatus";
import { ITALY_META } from "@/lib/italyMeta";
import StatusBadge from "@/components/italy/StatusBadge";
import DateCell from "@/components/italy/DateCell";
import DeadlineAlerts from "@/components/italy/DeadlineAlerts";
import { Disclaimer, ItalyHero } from "@/components/italy/ItalyShell";

type Filter = "active" | "all" | CallStatus;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "active", label: "Open or coming" }, { id: "closing-soon", label: "Closing soon" }, { id: "upcoming", label: "Opens soon" },
  { id: "not-announced", label: "Not announced" }, { id: "closed", label: "Closed" }, { id: "all", label: "All" },
];
const ACTIVE: CallStatus[] = ["open", "closing-soon", "deadline-set", "upcoming"];

const ItalyDeadlines = () => {
  const m = ITALY_META.deadlines;
  useSEO({ title: m.title, description: m.description, canonicalUrl: `${SITE.url}${m.path}` });
  const [filter, setFilter] = useState<Filter>("active");
  const [level, setLevel] = useState<"all" | "bachelor" | "master">("all");
  const [q, setQ] = useState("");
  const now = useMemo(() => new Date(), []);

  const rows = useMemo(() => sortCalls(ITALY.calls, now).map((c) => ({ c, r: dateStatus(c, now) })).filter(({ c, r }) => {
    if (filter === "active" ? !ACTIVE.includes(r.status) : filter !== "all" && r.status !== filter) return false;
    if (level !== "all" && c.level && c.level !== level && c.level !== "both") return false;
    return !q || `${c.university} ${c.call}`.toLowerCase().includes(q.toLowerCase());
  }), [filter, level, q, now]);
  const counts = useMemo(() => { const t: Partial<Record<CallStatus, number>> = {}; for (const c of ITALY.calls) { const s = dateStatus(c, now).status; t[s] = (t[s] ?? 0) + 1; } return t; }, [now]);
  const tiles: [string, number][] = [["Closing soon", counts["closing-soon"] ?? 0], ["Open now", (counts.open ?? 0) + (counts["deadline-set"] ?? 0)], ["Opens soon", counts.upcoming ?? 0], ["Dates not announced yet", counts["not-announced"] ?? 0]];

  return (
    <div className="bg-background">
      <ItalyHero eyebrow="Italy · 2027/28 intake" title="Italy university deadlines and application calls" lead="Every call we track, in one place: when it opens, when it closes, what it costs and what English proof it needs."
        crumbs={[{ label: "Study in Italy", to: "/study-in-italy" }, { label: "Deadlines" }]} />
      <section className="section"><div className="page-container space-y-6">
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {tiles.map(([l, n]) => (<div key={l} className="rounded-lg border border-border bg-card p-4"><dt className="text-sm text-muted-foreground">{l}</dt><dd className="text-3xl font-bold text-primary">{n}</dd></div>))}
        </dl>
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (<button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${filter === f.id ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>{f.label}</button>))}
          </div>
          <select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value as typeof level)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="all">Any level</option><option value="bachelor">Bachelor's</option><option value="master">Master's</option></select>
          <input aria-label="Search universities" type="search" placeholder="Search university or call" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 min-w-[220px] flex-1 rounded-md border border-input bg-background px-3 text-sm" />
        </div>
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[920px] text-sm">
            <caption className="sr-only">Italian university application calls</caption>
            <thead className="bg-muted text-left text-primary"><tr>{["University", "Call", "Opens", "Deadline", "Status", "Fee", "English proof", "Academic requirement"].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">No calls match these filters.</td></tr>}
              {rows.map(({ c, r }) => (
                <tr key={c.id} className="border-t border-border align-top">
                  <td className="p-3 font-semibold"><Link to={`/study-in-italy/universities/${c.universitySlug}`} className="text-primary underline">{c.university}</Link></td>
                  <td className="p-3">{c.call}{c.level && <span className="block text-xs text-muted-foreground">{c.level === "both" ? "Bachelor's and master's" : `${c.level[0].toUpperCase()}${c.level.slice(1)}'s`}</span>}</td>
                  <td className="whitespace-nowrap p-3"><DateCell exact={c.opens} text={c.opensText} approx={c.opensApprox} /></td>
                  <td className="whitespace-nowrap p-3"><DateCell exact={c.deadline} text={c.deadlineText} approx={c.deadlineApprox} />{c.deadlineNote && <span className="block text-xs text-muted-foreground">{c.deadlineNote}</span>}</td>
                  <td className="p-3"><StatusBadge r={r} />{c.source === "blog" && c.blogSlug && <Link to={`/blog/${c.blogSlug}`} className="mt-1 block text-xs text-primary underline">Updated in our guide</Link>}</td>
                  <td className="p-3">{c.fee ?? "–"}</td><td className="p-3">{c.english ?? "–"}</td><td className="p-3">{c.cgpa ?? "–"}</td>
                </tr>))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">Academic requirements are shown as we researched them; some CGPA lines apply to specific countries (for example Pakistan). Ask us how a requirement applies to you.</p>
        <Disclaimer />
        <div className="grid gap-6 md:grid-cols-2">
          <DeadlineAlerts placement="deadlines" />
          <div className="rounded-lg border border-border bg-card p-5"><p className="text-lg font-bold text-primary">Not sure which call fits you?</p>
            <p className="mt-1 text-sm text-muted-foreground">Check your admission chances for Italy with WiseScore, then talk to a counsellor. Recruitly Group charges NPR 0 for counselling and seat booking.</p>
            <Link to="/wisescore" className="mt-4 inline-block rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Check my chances</Link></div>
        </div>
      </div></section>
    </div>
  );
};
export default ItalyDeadlines;
