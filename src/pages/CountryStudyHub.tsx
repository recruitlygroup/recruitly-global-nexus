// /study-in-<country> — the front door for each study destination (same role as /study-in-italy).
// Copy comes from src/data/studyCountries.ts; links point at the live universities, programs and guides for that country.
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import BlogCard from "@/components/blog/BlogCard";
import { useSEO } from "@/hooks/useSEO";
import { useHashnodeBlog } from "@/hooks/useHashnodeBlog";
import { SITE } from "@/config/site";
import { INTEL_COUNTRIES, STUDY_COUNTRY_NAV } from "@/config/nav";
import { COUNTRY_INTEL } from "@/data/countryIntel";
import { FINANCIAL_DOCS_PATH, STUDY_COUNTRIES, filterPostsByCountry, getStudyCountry } from "@/data/studyCountries";
import NotFound from "./NotFound";

const CountryStudyHub = ({ slug }: { slug: string }) => {
  const country = getStudyCountry(slug);
  const { posts, loading } = useHashnodeBlog(Infinity);
  useSEO({
    title: country ? `Study in ${country.name}: Universities, Programs, Guides` : "Study destination",
    description: country ? `${country.tagline} Universities, programs, guides and a step-by-step application roadmap for ${country.name}.` : "Study destination",
    canonicalUrl: `${SITE.url}/study-in-${slug}`,
    noIndex: !country,
  });
  if (!country) return <NotFound />;
  const dbCountry = STUDY_COUNTRY_NAV.find((c) => c.slug === slug)?.dbCountry ?? country.name;
  const q = encodeURIComponent(dbCountry);
  const guides = filterPostsByCountry(posts, country).slice(0, 6);
  const intel = COUNTRY_INTEL[slug];
  const tools = [
    ...(INTEL_COUNTRIES.includes(slug) ? [{ to: `/study-in-${slug}/deadlines`, t: "Deadlines and intakes", b: "Intake windows and fees, checked against official university pages." }] : []),
    ...(FINANCIAL_DOCS_PATH[slug] ? [{ to: FINANCIAL_DOCS_PATH[slug], t: `${country.name} financial documents`, b: "Required amount, ward office letters in Nepali and English, and a proof-of-funds checklist. Free." }] : []),
    { to: `/student-recruitment/${slug}`, t: "Step-by-step roadmap", b: `${country.steps.length} steps from your first WiseScore to the ${country.name} visa.` },
    { to: INTEL_COUNTRIES.includes(slug) ? `/study-in-${slug}/universities` : `/universities?country=${q}`, t: `Universities in ${country.name}`, b: "Official websites, admission requirements and programs." },
    { to: `/programs?country=${q}`, t: `Programs in ${country.name}`, b: "Bachelor's and master's programs with tuition where available." },
    { to: `/blog?country=${slug}`, t: `${country.name} guides`, b: "Visa, costs, documents and university guides." },
    { to: "/wisescore", t: "WiseScore", b: `Check your admission chances for ${country.name}.` },
  ];
  const others = STUDY_COUNTRIES.filter((c) => c.slug !== slug);
  return (
    <div className="bg-background">
      <PageHero eyebrow={`Study in ${country.name}`} title={`Study in ${country.name}: universities, programs and guides`} subtitle={country.tagline} photo="students.jpg" photoAlt={`Students planning to study in ${country.name}`}>
        <Link to="/wisescore" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Check my WiseScore <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
      </PageHero>
      <section className="section"><div className="page-container space-y-12">
        {intel?.notices.map((n) => (<div key={n.title} className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950"><p className="font-bold">{n.title}</p><p className="mt-1 text-sm">{n.body}</p><p className="mt-2 text-xs"><a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Source: {n.sourceLabel}</a></p></div>))}
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{tools.map((x) => (
          <li key={x.to}><Link to={x.to} className="group block h-full rounded-lg border border-border bg-card p-4 hover:border-primary">
            <p className="flex items-center gap-1 font-bold text-primary">{x.t} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></p>
            <p className="mt-1 text-sm text-muted-foreground">{x.b}</p></Link></li>))}</ul>
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3"><h2 className="text-2xl">Why study in {country.name}</h2>
            <p className="text-lg font-medium text-primary">{country.overview.intro}</p>
            {country.overview.paragraphs.slice(0, 1).map((p) => <p key={p.slice(0, 30)} className="text-muted-foreground">{p}</p>)}
            <p><Link to={`/student-recruitment/${slug}`} className="font-semibold text-primary underline">Read the full {country.name} roadmap →</Link></p></div>
          <div className="grid gap-3 lg:col-span-2">{country.overview.highlights.slice(0, 3).map((h) => (
            <div key={h.title} className="rounded-lg border border-border bg-card p-4"><h3 className="font-bold text-primary">{h.title}</h3><p className="mt-1 text-sm text-muted-foreground">{h.body}</p></div>))}</div>
        </div>
        <div><h2 className="text-2xl">Latest {country.name} guides</h2>
          {loading ? <p className="mt-3 text-muted-foreground">Loading articles…</p> : guides.length === 0 ?
            <p className="mt-3 text-muted-foreground">New {country.name} guides appear here as soon as they are published. <Link to="/blog" className="font-semibold text-primary underline">Browse all articles</Link></p> :
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{guides.map((p, i) => <BlogCard key={p.id} post={p} index={i} />)}</div>}
        </div>
        <p className="rounded-md border border-border bg-secondary/50 p-4 text-sm text-muted-foreground">Always confirm dates, fees and requirements on the university's or embassy's official page before you apply. This is general information, not immigration or legal advice.</p>
        <div><h2 className="mb-3 text-xl">Other destinations</h2><ul className="flex flex-wrap gap-3">{others.map((c) => (
          <li key={c.slug}><Link to={c.slug === "italy" ? "/study-in-italy" : `/study-in-${c.slug}`} className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 font-semibold text-primary hover:border-accent hover:text-accent"><span aria-hidden="true">{c.flag}</span> Study in {c.name}</Link></li>))}</ul></div>
      </div></section>
    </div>
  );
};
export default CountryStudyHub;
