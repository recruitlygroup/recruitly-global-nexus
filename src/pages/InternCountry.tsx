import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import PageHero from "@/components/PageHero";
import { useSEO } from "@/hooks/useSEO";
import { getInternCountry, INTERN_COUNTRIES, type InternProgramme, type InternTable } from "@/data/internCountries";

const WHATSAPP = "https://wa.me/9779743208282";
const h2 = "text-2xl font-extrabold text-primary";

const Ticks = ({ items }: { items: string[] }) => (
  <ul className="space-y-3">{items.map((x) => <li key={x} className="flex gap-3 text-slate-700 leading-relaxed"><CheckCircle2 className="w-5 h-5 text-green-700 shrink-0 mt-0.5" aria-hidden="true" />{x}</li>)}</ul>
);

const Table = ({ t, id }: { t: InternTable; id: string }) => (
  <section aria-labelledby={id}>
    <h2 id={id} className={`${h2} mb-3`}>{t.heading}</h2>
    {t.intro && <p className="text-slate-700 leading-relaxed mb-4">{t.intro}</p>}
    <div className="overflow-x-auto border border-border rounded-md bg-white">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-100"><tr>{t.columns.map((c, i) => <th key={i} scope="col" className="p-3">{c || <span className="sr-only">Criterion</span>}</th>)}</tr></thead>
        <tbody>{t.rows.map((r) => (
          <tr key={r[0]} className="border-t border-border align-top">
            {r.map((cell, i) => i === 0 ? <th key={i} scope="row" className="p-3 font-semibold">{cell}</th> : <td key={i} className="p-3">{cell}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
    {t.footnote && <p className="text-sm text-slate-600 mt-3">{t.footnote}</p>}
  </section>
);

const STATUS_STYLE: Record<InternProgramme["status"], string> = {
  open: "bg-green-100 text-green-800",
  upcoming: "bg-amber-100 text-amber-900",
  enquire: "bg-blue-100 text-blue-900",
  passed: "bg-slate-200 text-slate-700",
};

const Programme = ({ p }: { p: InternProgramme }) => (
  <article className="bg-white border border-border rounded-md p-6">
    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
      <h3 className="text-lg font-extrabold text-primary">{p.title}</h3>
      <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm ${STATUS_STYLE[p.status]}`}>{p.statusLabel}</span>
    </div>
    <p className="text-slate-700 mb-4">{p.summary}</p>
    <dl className="grid sm:grid-cols-2 gap-3 mb-4">
      {p.facts.map((f) => (
        <div key={f.label} className="bg-slate-50 border border-border rounded-md p-3">
          <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{f.label}</dt>
          <dd className="font-semibold text-primary mt-1">{f.value}</dd>
          {f.note && <dd className="text-xs text-slate-600 mt-1">{f.note}</dd>}
        </div>
      ))}
    </dl>
    {p.hosts && (
      <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-slate-700 mb-3 list-disc pl-5">
        {p.hosts.map((h) => <li key={h.name}>{h.name}{h.place ? `, ${h.place}` : ""}</li>)}
      </ul>
    )}
    {p.notes?.map((n) => <p key={n} className="text-sm text-slate-600 mt-2">{n}</p>)}
  </article>
);

// /intern-recruitment/:country. Content lives in src/data/internCountries.ts and internPrograms.ts; add a country there and it gets a page.
const InternCountry = () => {
  const { country: param } = useParams();
  const c = getInternCountry(param);
  useSEO({
    title: c ? `${c.title} | Recruitly Group` : "Internship destinations | Recruitly Group",
    description: c?.metaDescription ?? "Internship destinations from Recruitly Group.",
    canonicalUrl: c ? `https://www.recruitlygroup.com/intern-recruitment/${c.slug}` : "https://www.recruitlygroup.com/intern-recruitment",
    noIndex: !c,
    structuredData: c ? [
      { "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      { "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.recruitlygroup.com/" },
          { "@type": "ListItem", position: 2, name: "Internships", item: "https://www.recruitlygroup.com/intern-recruitment" },
          { "@type": "ListItem", position: 3, name: c.name, item: `https://www.recruitlygroup.com/intern-recruitment/${c.slug}` },
        ] },
    ] : undefined,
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
          {c.hotelCta
            ? <a href="/intern-recruitment#host-inquiry" className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-primary font-bold px-6 py-3 rounded-md">Request interns as a hotel</a>
            : <Link to="/schedule-a-call" className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-primary font-bold px-6 py-3 rounded-md">Talk to a counsellor</Link>}
        </div>
        <p className="text-sm text-white/80">{c.heroNote} · Last reviewed {c.lastReviewed}</p>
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

        {c.comparison && <Table t={c.comparison} id="cmp-h" />}

        {c.positions && (
          <section aria-labelledby="pos-h">
            <h2 id="pos-h" className={`${h2} mb-4`}>{c.positions.heading}</h2>
            <ul className="flex flex-wrap gap-2">{c.positions.items.map((x) => <li key={x} className="px-4 py-2 rounded-full border border-border bg-white text-sm font-medium">{x}</li>)}</ul>
            {c.positions.fields && (
              <div className="mt-6">
                <h3 className="font-bold text-primary mb-2">{c.positions.fields.heading}</h3>
                <ul className="flex flex-wrap gap-2">{c.positions.fields.items.map((x) => <li key={x} className="px-3 py-1.5 rounded-full bg-slate-100 text-sm">{x}</li>)}</ul>
              </div>
            )}
          </section>
        )}

        {c.programmes && (
          <section aria-labelledby="prog-h">
            <h2 id="prog-h" className={`${h2} mb-3`}>{c.programmes.heading}</h2>
            <p className="text-slate-700 leading-relaxed mb-5">{c.programmes.intro}</p>
            <div className="space-y-5">{c.programmes.items.map((p) => <Programme key={p.id} p={p} />)}</div>
          </section>
        )}

        {c.hosts && (
          <section aria-labelledby="host-h">
            <h2 id="host-h" className={`${h2} mb-3`}>{c.hosts.heading}</h2>
            <p className="text-slate-700 leading-relaxed mb-5">{c.hosts.intro}</p>
            <ul className="grid sm:grid-cols-2 gap-3">
              {c.hosts.items.map((h) => (
                <li key={h.name} className="bg-white border border-border rounded-md p-4">
                  <p className="font-bold text-primary">{h.name}</p>
                  {h.place && <p className="text-sm text-slate-600">{h.place}</p>}
                  {h.note && <p className="text-xs text-slate-600 mt-1">{h.note}</p>}
                </li>
              ))}
            </ul>
            {c.hosts.footnote && <p className="text-sm text-slate-600 mt-3">{c.hosts.footnote}</p>}
          </section>
        )}

        {c.terms && (
          <section aria-labelledby="terms-h">
            <h2 id="terms-h" className={`${h2} mb-4`}>{c.terms.heading}</h2>
            <div className="overflow-x-auto border border-border rounded-md bg-white">
              <table className="w-full text-sm text-left">
                <tbody>{c.terms.rows.map((r) => (
                  <tr key={r.label} className="border-t first:border-t-0 border-border align-top">
                    <th scope="row" className="p-3 font-semibold w-1/3">{r.label}</th>
                    <td className="p-3"><span className="font-semibold text-primary">{r.value}</span>{r.note && <span className="block text-slate-600 mt-1">{r.note}</span>}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            {c.terms.footnote && <p className="text-sm text-slate-600 mt-3">{c.terms.footnote}</p>}
          </section>
        )}

        {c.benefits && (
          <section aria-labelledby="ben-h">
            <h2 id="ben-h" className={`${h2} mb-4`}>{c.benefits.heading}</h2>
            <Ticks items={c.benefits.items} />
          </section>
        )}

        {c.videos.length > 0 && (
          <section aria-labelledby="vid-h">
            <h2 id="vid-h" className={`${h2} mb-2`}>Meet our students</h2>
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
            <h2 id="cand-h" className={`${h2} mb-4`}>{c.candidate.heading}</h2>
            <Ticks items={c.candidate.points} />
          </section>
        )}

        {c.hotelTiers && (
          <section aria-labelledby="hotel-h">
            <h2 id="hotel-h" className={`${h2} mb-3`}>{c.hotelTiers.heading}</h2>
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
            <h2 id="rules-h" className={`${h2} mb-4`}>{c.hostRules.heading}</h2>
            <Ticks items={c.hostRules.points} />
          </section>
        )}

        {c.visa && (
          <section aria-labelledby="visa-h">
            <h2 id="visa-h" className={`${h2} mb-4`}>{c.visa.heading}</h2>
            <Ticks items={c.visa.points} />
            {c.visa.footnote && <p className="text-sm text-slate-600 mt-3">{c.visa.footnote}</p>}
          </section>
        )}

        {c.fees?.map((t, i) => <Table key={t.heading} t={t} id={`fee-h-${i}`} />)}

        {(c.documents || c.hostDossier || c.candidateDossier) && (
          <section aria-labelledby="docs-h">
            <h2 id="docs-h" className={`${h2} mb-4`}>{c.documents ? c.documents.heading : "Documents we collect before placement"}</h2>
            {c.documents && <ul className="list-disc pl-5 space-y-2 text-slate-700">{c.documents.items.map((x) => <li key={x}>{x}</li>)}</ul>}
            <p className="mt-4 text-slate-700"><Link to="/required-documents" className="font-semibold text-primary underline underline-offset-4">Download our one-page document checklist</Link> (general documents for everyone, then extra for your programme), with a guide to your introduction video.</p>
            {(c.hostDossier || c.candidateDossier) && (
              <div className="grid md:grid-cols-2 gap-5">
                {c.hostDossier && <div className="bg-white border border-border rounded-md p-6"><h3 className="font-bold text-primary mb-3">From the hotel</h3><ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">{c.hostDossier.map((x) => <li key={x}>{x}</li>)}</ul></div>}
                {c.candidateDossier && <div className="bg-white border border-border rounded-md p-6"><h3 className="font-bold text-primary mb-3">From the student</h3><ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">{c.candidateDossier.map((x) => <li key={x}>{x}</li>)}</ul></div>}
              </div>
            )}
          </section>
        )}

        <section aria-labelledby="steps-h">
          <h2 id="steps-h" className={`${h2} mb-4`}>How it works</h2>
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
            <h2 id="law-h" className={`${h2} mb-4`}>The legal basis</h2>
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
          <h2 id="faq-h" className={`${h2} mb-4`}>Questions</h2>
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
          <p className="text-sm text-slate-600 mt-3">Dates, allowances and hosts marked as advertised come from the programme partner and are confirmed in your written offer. Visa decisions are made by the authorities of each country.</p>
        </section>

        <section className="bg-ink text-white rounded-md p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">{c.ctaTitle ?? `Ready to apply for the ${c.name} internship?`}</h2>
          <p className="text-white/85 max-w-2xl mx-auto mb-6">{c.hotelCta ? "Students: message a counsellor to check your eligibility. Hotels: tell us how many interns you need and when." : "Message a counsellor to check your eligibility, intake dates and the full cost in writing before you commit."}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href={apply} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Apply as a student</a>
            {c.hotelCta
              ? <a href="/intern-recruitment#host-inquiry" className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-ink font-bold px-6 py-3 rounded-md">Request interns as a hotel</a>
              : <Link to="/schedule-a-call" className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-ink font-bold px-6 py-3 rounded-md">Book a counsellor call</Link>}
          </div>
        </section>

        {others.length > 0 && (
          <nav aria-labelledby="rel-h">
            <h2 id="rel-h" className="text-lg font-bold text-primary mb-3">Related internship destinations</h2>
            <ul className="flex flex-wrap gap-2">
              {others.map((o) => (
                <li key={o.slug}><Link to={`/intern-recruitment/${o.slug}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-white hover:border-primary text-sm font-semibold"><span aria-hidden="true">{o.flag}</span>{o.name}</Link></li>
              ))}
            </ul>
            <p className="text-sm text-slate-600 mt-3"><Link to="/intern-recruitment" className="underline">All internship programmes</Link></p>
          </nav>
        )}
      </div>
    </div>
  );
};
export default InternCountry;
