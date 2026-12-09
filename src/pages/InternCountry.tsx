import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import PageHero from "@/components/PageHero";
import { useSEO } from "@/hooks/useSEO";
import { getInternCountry, INTERN_COUNTRIES } from "@/data/internCountries";

const WHATSAPP = "https://wa.me/9779743208282";

// /intern-recruitment/:country. Content lives in src/data/internCountries.ts; add a country there and it gets a page.
const InternCountry = () => {
  const { country: param } = useParams();
  const c = getInternCountry(param);
  useSEO({
    title: c ? `${c.title} | Recruitly Group` : "Internship destinations | Recruitly Group",
    description: c?.metaDescription ?? "Internship destinations from Recruitly Group.",
    canonicalUrl: c ? `https://www.recruitlygroup.com/intern-recruitment/${c.slug}` : "https://www.recruitlygroup.com/intern-recruitment",
    noIndex: !c,
    structuredData: c ? {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    } : undefined,
  });

  if (!c) return <Navigate to="/intern-recruitment" replace />;
  if (param !== c.slug) return <Navigate to={`/intern-recruitment/${c.slug}`} replace />; // /Greece -> /greece

  const apply = `${WHATSAPP}?text=${encodeURIComponent(`Hi, I want to apply for the ${c.name} internship`)}`;
  const others = INTERN_COUNTRIES.filter((x) => x.slug !== c.slug);

  return (
    <div className="bg-background">
      <PageHero eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle}>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <a href={apply} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Apply as a student <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
          <a href="/intern-recruitment#host-inquiry" className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-primary font-bold px-6 py-3 rounded-md">Request interns as a hotel</a>
        </div>
        <p className="text-sm text-white/80">Zero placement fee to students · Last reviewed {c.lastReviewed}</p>
      </PageHero>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-14">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <Link to="/intern-recruitment" className="underline">Internships</Link> / {c.name}
        </nav>

        <section aria-label="Overview" className="space-y-3">
          {c.overview.map((p) => <p key={p} className="text-lg text-slate-700 leading-relaxed">{p}</p>)}
          <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3">
            {c.keyFacts.map((f) => (
              <div key={f.label} className="bg-white border border-border rounded-md p-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{f.label}</dt>
                <dd className="font-bold text-primary mt-1">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {c.videos.length > 0 && (
          <section aria-labelledby="vid-h">
            <h2 id="vid-h" className="text-2xl font-extrabold text-primary mb-2">Meet our students</h2>
            <p className="text-slate-600 mb-5 max-w-2xl">Short introductions from students applying for the {c.name} internship, so hotels can hear them before the interview.</p>
            <div className="flex flex-wrap gap-5">
              {c.videos.map((v) => (
                <div key={v.id} className="w-full max-w-[300px] aspect-[9/16] rounded-md overflow-hidden border border-border bg-black">
                  <iframe title={v.title} loading="lazy" className="w-full h-full" src={`https://www.youtube-nocookie.com/embed/${v.id}`}
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                </div>
              ))}
            </div>
            {c.videoPlaylistUrl && (
              <a href={c.videoPlaylistUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-5 font-bold text-primary underline">
                Watch all student introductions <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </section>
        )}

        {c.candidate && (
          <section aria-labelledby="cand-h">
            <h2 id="cand-h" className="text-2xl font-extrabold text-primary mb-4">{c.candidate.heading}</h2>
            <ul className="space-y-3">{c.candidate.points.map((x) => <li key={x} className="flex gap-3 text-slate-700 leading-relaxed"><CheckCircle2 className="w-5 h-5 text-green-700 shrink-0 mt-0.5" aria-hidden="true" />{x}</li>)}</ul>
          </section>
        )}

        {c.hotelTiers && (
          <section aria-labelledby="hotel-h">
            <h2 id="hotel-h" className="text-2xl font-extrabold text-primary mb-3">{c.hotelTiers.heading}</h2>
            <p className="text-slate-700 leading-relaxed mb-5">{c.hotelTiers.intro}</p>
            <div className="overflow-x-auto border border-border rounded-md bg-white">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100"><tr><th scope="col" className="p-3">Hotel type</th><th scope="col" className="p-3">Minimum capacity</th><th scope="col" className="p-3">Condition</th></tr></thead>
                <tbody>{c.hotelTiers.rows.map((r) => <tr key={r.tier} className="border-t border-border"><th scope="row" className="p-3 font-semibold">{r.tier}</th><td className="p-3">{r.beds}</td><td className="p-3">{r.note}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="text-sm text-slate-600 mt-3">{c.hotelTiers.footnote}</p>
          </section>
        )}

        {c.hostRules && (
          <section aria-labelledby="rules-h">
            <h2 id="rules-h" className="text-2xl font-extrabold text-primary mb-4">{c.hostRules.heading}</h2>
            <ul className="space-y-3">{c.hostRules.points.map((x) => <li key={x} className="flex gap-3 text-slate-700 leading-relaxed"><CheckCircle2 className="w-5 h-5 text-green-700 shrink-0 mt-0.5" aria-hidden="true" />{x}</li>)}</ul>
          </section>
        )}

        {(c.hostDossier || c.candidateDossier) && (
          <section aria-labelledby="docs-h">
            <h2 id="docs-h" className="text-2xl font-extrabold text-primary mb-4">Documents we collect before placement</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {c.hostDossier && <div className="bg-white border border-border rounded-md p-6"><h3 className="font-bold text-primary mb-3">From the hotel</h3><ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">{c.hostDossier.map((x) => <li key={x}>{x}</li>)}</ul></div>}
              {c.candidateDossier && <div className="bg-white border border-border rounded-md p-6"><h3 className="font-bold text-primary mb-3">From the student</h3><ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">{c.candidateDossier.map((x) => <li key={x}>{x}</li>)}</ul></div>}
            </div>
          </section>
        )}

        <section aria-labelledby="steps-h">
          <h2 id="steps-h" className="text-2xl font-extrabold text-primary mb-4">How it works</h2>
          <ol className="grid sm:grid-cols-2 gap-5">
            {c.process.map((s, i) => (
              <li key={s.t} className="bg-white border border-border rounded-md p-6">
                <span className="inline-flex w-8 h-8 items-center justify-center rounded-full bg-accent text-white font-bold mb-3">{i + 1}</span>
                <h3 className="font-bold text-primary mb-1">{s.t}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.b}</p>
              </li>
            ))}
          </ol>
        </section>

        {c.laws && (
          <section aria-labelledby="law-h">
            <h2 id="law-h" className="text-2xl font-extrabold text-primary mb-4">The legal basis</h2>
            <div className="overflow-x-auto border border-border rounded-md bg-white">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100"><tr><th scope="col" className="p-3">Rule</th><th scope="col" className="p-3">What it covers</th></tr></thead>
                <tbody>{c.laws.map((l) => <tr key={l.law} className="border-t border-border align-top"><th scope="row" className="p-3 font-semibold">{l.law}</th><td className="p-3">{l.covers}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="text-sm text-slate-600 mt-3">Rules change. Final decisions on visas rest with the Greek authorities, and we never promise an outcome we do not control.</p>
          </section>
        )}

        <section aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-2xl font-extrabold text-primary mb-4">Questions</h2>
          <div className="space-y-3">
            {c.faqs.map((f) => (
              <details key={f.q} className="bg-white border border-border rounded-md p-4">
                <summary className="font-semibold cursor-pointer">{f.q}</summary>
                <p className="text-slate-700 leading-relaxed mt-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="src-h">
          <h2 id="src-h" className="text-lg font-bold text-primary mb-2">Sources</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {c.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline text-primary">{s.label}</a></li>)}
          </ul>
        </section>

        <section className="bg-ink text-white rounded-md p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">Ready for the {c.name} 2027 intake?</h2>
          <p className="text-white/85 max-w-2xl mx-auto mb-6">Students: message a counsellor to check your eligibility. Hotels: tell us how many interns you need and when.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href={apply} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Apply as a student</a>
            <a href="/intern-recruitment#host-inquiry" className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-ink font-bold px-6 py-3 rounded-md">Request interns as a hotel</a>
          </div>
        </section>

        {others.length > 0 && (
          <p className="text-sm text-slate-600">More destinations: {others.map((o, i) => <span key={o.slug}>{i > 0 && ", "}<Link to={`/intern-recruitment/${o.slug}`} className="underline">{o.name}</Link></span>)}. <Link to="/intern-recruitment" className="underline">All internship programmes</Link></p>
        )}
      </div>
    </div>
  );
};
export default InternCountry;
