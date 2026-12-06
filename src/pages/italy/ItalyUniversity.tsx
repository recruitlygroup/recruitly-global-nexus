// /study-in-italy/universities/:slug — everything for one university: calls, scholarship, guides, next steps.
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import NotFound from "@/pages/NotFound";
import { callsFor, getUniversity, scholarshipFor, sortCalls } from "@/lib/italyIntel";
import { dateStatus, fmtDate } from "@/lib/italyStatus";
import { universityMeta } from "@/lib/italyMeta";
import StatusBadge from "@/components/italy/StatusBadge";
import DateCell from "@/components/italy/DateCell";
import DeadlineAlerts from "@/components/italy/DeadlineAlerts";
import { Disclaimer, ItalyHero } from "@/components/italy/ItalyShell";

const ItalyUniversity = () => {
  const { slug } = useParams(); const u = getUniversity(slug); const now = useMemo(() => new Date(), []);
  const m = u ? universityMeta(u.name, u.slug) : null;
  useSEO({ title: m?.title ?? "University | Recruitly Group", description: m?.description ?? "University", canonicalUrl: `${SITE.url}${m?.path ?? ""}`, noIndex: !u });
  if (!u) return <NotFound />;
  const calls = sortCalls(callsFor(u.slug), now); const sch = scholarshipFor(u.slug);
  return (
    <div className="bg-background">
      <ItalyHero eyebrow="Italy · University guide" title={`${u.name}: deadlines, scholarship and guides`} lead={`Application calls, the regional scholarship window and our latest guides for ${u.name}.`}
        crumbs={[{ label: "Study in Italy", to: "/study-in-italy" }, { label: "Universities", to: "/study-in-italy/universities" }, { label: u.name }]} />
      <div className="page-container space-y-10 py-10">
        <section><h2 className="text-2xl">Application calls</h2>
          {calls.length === 0 ? <p className="mt-2 text-muted-foreground">We have not recorded an application call for this university yet. <Link to="/study-in-italy/deadlines" className="text-primary underline">See all deadlines</Link>.</p> : (
            <div className="mt-3 overflow-x-auto rounded-lg border border-border bg-card"><table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted text-left text-primary"><tr>{["Call", "Opens", "Deadline", "Status", "Fee", "English proof"].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
              <tbody>{calls.map((c) => (<tr key={c.id} className="border-t border-border align-top"><td className="p-3 font-semibold">{c.call}</td>
                <td className="p-3"><DateCell exact={c.opens} text={c.opensText} approx={c.opensApprox} /></td><td className="p-3"><DateCell exact={c.deadline} text={c.deadlineText} approx={c.deadlineApprox} /></td>
                <td className="p-3"><StatusBadge r={dateStatus(c, now)} /></td><td className="p-3">{c.fee ?? "–"}</td><td className="p-3">{c.english ?? "–"}</td></tr>))}</tbody></table></div>)}
        </section>
        {sch && (<section><h2 className="text-2xl">Regional scholarship</h2>
          <dl className="mt-3 grid gap-3 text-sm md:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-4"><dt className="text-muted-foreground">Regional body</dt><dd className="font-semibold">{sch.body ?? "Not confirmed"}</dd></div>
            <div className="rounded-lg border border-border bg-card p-4"><dt className="text-muted-foreground">Documents route</dt><dd className="font-semibold">{sch.docCategory ?? "Not confirmed"}</dd></div>
            <div className="rounded-lg border border-border bg-card p-4"><dt className="text-muted-foreground">{sch.cycle} window</dt><dd className="font-semibold">{sch.opens || sch.deadline ? `${fmtDate(sch.opens) ?? "?"} to ${fmtDate(sch.deadline) ?? "?"}` : "Not announced"}</dd></div>
            <div className="rounded-lg border border-border bg-card p-4"><dt className="text-muted-foreground">Status</dt><dd><StatusBadge r={dateStatus(sch, now)} /></dd></div>
          </dl>
          {sch.requirements.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{sch.requirements.map((r) => <li key={r}>{r}</li>)}</ul>}
        </section>)}
        <section><h2 className="text-2xl">Our guides to {u.name}</h2>
          {u.guides.length === 0 ? <p className="mt-2 text-muted-foreground">Our guide to this university is coming soon. <Link to="/blog" className="text-primary underline">Browse the blog</Link>.</p> :
            <ul className="mt-3 space-y-2">{u.guides.map((g) => <li key={g.slug}><Link to={`/blog/${g.slug}`} className="text-primary underline">{g.title}</Link>{g.date && <span className="ml-2 text-xs text-muted-foreground">{fmtDate(String(g.date).slice(0, 10))}</span>}</li>)}</ul>}
        </section>
        <Disclaimer />
        <div className="grid gap-6 md:grid-cols-2"><DeadlineAlerts placement={`university-${u.slug}`} />
          <div className="rounded-lg border border-border bg-card p-5"><p className="text-lg font-bold text-primary">Is {u.name} right for you?</p><p className="mt-1 text-sm text-muted-foreground">Check your admission chances with WiseScore, then talk to a counsellor. NPR 0 for counselling and seat booking.</p>
            <Link to="/wisescore" className="mt-4 inline-block rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Check my chances</Link></div></div>
      </div>
    </div>
  );
};
export default ItalyUniversity;
