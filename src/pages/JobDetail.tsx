// /jobs/:slug — public detail page for a published opportunity (role, eligibility, logistics, process).
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, CalendarDays, CheckCircle2, Clock, MapPin, MessageCircle, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSEO } from "@/hooks/useSEO";
import { useOpportunity } from "@/hooks/useOpportunity";
import { jobPostingJsonLd, lines } from "@/lib/opportunity";
import { ApplyFormModal } from "@/pages/JobBoard";
import { SITE } from "@/config/site";
import { track } from "@/lib/track";
import NotFound from "@/pages/NotFound";

const STEPS = [
  ["Apply", "Send the form or WhatsApp us. Free for workers."],
  ["Screening", "We check your experience, documents and, where needed, a trade test."],
  ["Employer interview", "Shortlisted candidates meet the employer, usually online."],
  ["Selection and contract", "You receive the offer and contract terms in writing."],
  ["Documents and visa", "We help prepare documents. The employer and authorities decide permits."],
  ["Travel and arrival", "Departure, arrival support and first day at work."],
];

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null);

export default function JobDetail() {
  const { slug } = useParams();
  const { job, terms, loading } = useOpportunity(slug);
  const [showForm, setShowForm] = useState(false);

  const ld = useMemo(() => (job ? jobPostingJsonLd(job) : null), [job]);
  useSEO({
    title: job ? `${job.job_title} in ${job.country} | ${SITE.name}` : `Job | ${SITE.name}`,
    description: job?.summary || (job ? `${job.job_title} in ${job.country}. Apply with Recruitly Group. Placement is free for workers.` : "Job details"),
    canonicalUrl: `${SITE.url}/jobs/${slug}`,
    noIndex: !loading && !job,
    structuredData: ld ?? undefined,
  });

  if (loading) return <div className="max-w-4xl mx-auto px-4 pt-28 pb-16 space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-40 w-full" /></div>;
  if (!job) return <NotFound />;

  const open = (job.vacancies ?? 0) > 0;
  const salary = job.salary_display || (job.salary_min ? `${job.salary_min}${job.salary_max ? `–${job.salary_max}` : "+"} ${job.salary_currency ?? ""}`.trim() : null);
  const deadline = fmtDate(job.deadline);
  const waText = encodeURIComponent(`Hello Recruitly, I want to apply for: ${job.job_title} (${job.country}). Ref: ${job.slug}`);
  const logistics: [string, string | null | undefined][] = [
    ["Accommodation", job.accommodation ?? terms?.accommodation],
    ["Food", job.food ?? terms?.food],
    ["Transport", job.transport ?? terms?.transportation],
    ["Contract", job.contract_period ?? terms?.contract_period],
    ["Working hours", job.working_hours ?? terms?.working_hours],
    ["Annual leave", terms?.annual_leave],
    ["Joining ticket", terms?.joining_ticket],
    ["Overtime", terms?.overtime],
  ];
  const langs = job.languages ?? [];
  const facts: [React.ReactNode, string, string | null][] = [
    [<Users key="u" className="w-4 h-4" />, "Openings", job.vacancies ? String(job.vacancies) : null],
    [<Wallet key="w" className="w-4 h-4" />, "Salary", salary],
    [<CalendarDays key="c" className="w-4 h-4" />, "Apply by", deadline],
    [<Clock key="t" className="w-4 h-4" />, "Starts", fmtDate(job.start_date)],
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 pt-28 pb-20">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"><ArrowLeft className="w-4 h-4" />All jobs</Link>

      <header className="mb-6">
        <div className="flex flex-wrap gap-2 mb-3">
          {job.category && <Badge variant="secondary">{job.category}</Badge>}
          <Badge variant="outline">{job.opportunity_type === "intern" ? "Internship / traineeship" : "Full-time employment"}</Badge>
          <Badge variant="outline" className="gap-1"><MapPin className="w-3 h-3" />{job.country}</Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold">{job.job_title}</h1>
        <p className="text-muted-foreground mt-2">{job.employer_name ? `${job.employer_name} · ` : ""}Sourced from {job.source_country || "Nepal"} by {SITE.name}</p>
        {job.summary && <p className="mt-4 text-lg">{job.summary}</p>}
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {facts.filter(([, , v]) => v).map(([icon, label, v]) => (
          <div key={label} className="rounded-lg border p-3"><p className="text-xs text-muted-foreground flex items-center gap-1">{icon}{label}</p><p className="font-semibold mt-1">{v}</p></div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-10">
        <Button size="lg" onClick={() => { track("job_apply_click", { slug: job.slug ?? "", method: "form" }); setShowForm(true); }} disabled={!open}><Briefcase className="w-4 h-4 mr-2" />{open ? "Apply now" : "Closed"}</Button>
        <Button size="lg" variant="outline" asChild>
          <a href={`${SITE.whatsappUrl}?text=${waText}`} target="_blank" rel="noopener noreferrer" onClick={() => track("job_apply_click", { slug: job.slug ?? "", method: "whatsapp" })}><MessageCircle className="w-4 h-4 mr-2" />Apply on WhatsApp</a>
        </Button>
      </div>

      <Block title="About the role">
        {job.description?.split(/\n+/).map((p, i) => <p key={i} className="mb-3">{p}</p>)}
        {lines(job.responsibilities).length > 0 && (<><h3 className="font-semibold mt-4 mb-2">Responsibilities</h3><List items={lines(job.responsibilities)} /></>)}
      </Block>

      <Block title="Who can apply">
        <ul className="space-y-1">
          {job.min_experience_years ? <li>Minimum {job.min_experience_years} year{job.min_experience_years > 1 ? "s" : ""} of experience</li> : null}
          {job.gender && job.gender !== "Any" ? <li>Gender: {job.gender}</li> : null}
          {job.nationality ? <li>Preferred nationality: {job.nationality}</li> : null}
          {langs.map((l) => <li key={l.name}>{l.name} <Badge variant={l.level === "required" ? "default" : "secondary"} className="ml-1">{l.level}</Badge></li>)}
        </ul>
        {job.skills && <p className="mt-3 text-sm text-muted-foreground">Skills: {job.skills}</p>}
      </Block>

      <Block title="What is provided">
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
          {logistics.filter(([, v]) => v).map(([k, v]) => (<div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd>{v}</dd></div>))}
        </dl>
      </Block>

      <Block title="How hiring works">
        <ol className="space-y-3">
          {STEPS.map(([t, d], i) => (<li key={t} className="flex gap-3"><span className="w-7 h-7 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">{i + 1}</span><span><strong>{t}.</strong> {d}</span></li>))}
        </ol>
        <p className="mt-4 flex items-start gap-2 text-sm"><CheckCircle2 className="w-4 h-4 mt-0.5 text-green-600 shrink-0" />Recruitly Group does not charge workers a placement fee. Final permit decisions are made by the authorities.</p>
        <p className="mt-2 text-sm text-muted-foreground">See also: <Link className="underline" to="/job-seekers/how-to-apply">how to apply</Link> · <Link className="underline" to="/job-seekers/faq">worker FAQ</Link></p>
      </Block>

      <ApplyFormModal open={showForm} onClose={() => setShowForm(false)} jobTitle={job.job_title} country={job.country ?? ""} listingId={job.id} />
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mb-8"><h2 className="text-xl font-semibold mb-3">{title}</h2><div>{children}</div></section>;
}
function List({ items }: { items: string[] }) {
  return <ul className="list-disc pl-5 space-y-1">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
}
