// /new-zealand: conversion-focused employer hub. Vacancy form above the fold (split hero), industries and roles, AEWV assurance,
// process, engagement models + guarantee, gated checklist, FAQ and a sticky CTA. Optional proof (metrics, candidates) comes from nzFacts.ts.
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import { metaFor } from "@/config/markets";
import { track } from "@/lib/track";
import RecentVisas from "@/components/RecentVisas";
import { CtaBar, Faqs, Related, Timeline } from "@/components/blocks";
import NzVacancyForm, { type NzPrefill } from "@/components/newzealand/NzVacancyForm";
import NzStickyCta from "@/components/newzealand/NzStickyCta";
import { NzAewv, NzCandidates, NzEngagement, NzGuideGate, NzIndustries, NzTrustBar } from "@/components/newzealand/NzSections";
import { NZ_FAQS, NZ_STEPS } from "@/data/nzHubContent";

const PATH = "/new-zealand";

const NewZealandHub = () => {
  const m = metaFor(PATH);
  const [prefill, setPrefill] = useState<NzPrefill>();
  const { hash } = useLocation();
  // Links such as /new-zealand#vacancy from other pages: scroll to the section once the page has rendered.
  useEffect(() => { if (hash) { const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 150); return () => clearTimeout(t); } }, [hash]);
  useSEO({
    title: m.title, description: m.description, canonicalUrl: `${SITE.url}${PATH}`,
    structuredData: [
      { "@type": "Service", name: "Skilled workforce sourcing for New Zealand employers", serviceType: "International recruitment and candidate sourcing",
        provider: { "@type": "EmploymentAgency", name: SITE.name, url: SITE.url }, areaServed: { "@type": "Country", name: "New Zealand" },
        audience: { "@type": "BusinessAudience", audienceType: "New Zealand employers" } },
      { "@type": "FAQPage", mainEntity: NZ_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  });

  const requestStaff = useCallback((p: Omit<NzPrefill, "nonce"> = {}) => {
    setPrefill({ ...p, nonce: Date.now() });
    track("nz_request_staff_click", { sector: p.sector, role: p.role });
    document.getElementById("vacancy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="bg-background">
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ink via-primary-dark to-primary opacity-95" aria-hidden />
        <div className="page-container grid gap-10 py-12 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="eyebrow-on-dark mb-4">New Zealand employers</p>
            <h1 className="text-white">Fill skilled vacancies faster with pre-vetted international talent</h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">
              New Zealand is short of skilled workers. We source, pre-screen and shortlist candidates from Nepal, Bulgaria and the EU, with trade evidence on video and a clean handover to your immigration adviser.
            </p>
            <ul className="mt-5 space-y-2 text-white/90">
              {["Candidate files and skills videos before you interview", "Compliance-minded: you keep your accreditation, your adviser leads the visa", "Local teams in Kathmandu and Sofia"].map((t) => (
                <li key={t} className="flex gap-2"><span aria-hidden className="mt-1.5 h-2 w-2 flex-none rounded-full bg-accent" />{t}</li>))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => requestStaff()} className="inline-flex h-12 items-center gap-2 rounded-md bg-accent px-6 font-semibold text-accent-foreground hover:bg-accent/90">
                Submit a vacancy / request staff <ArrowRight className="h-4 w-4" aria-hidden /></button>
              <Link to="/schedule-a-call" onClick={() => track("nz_consultation_click")} className="inline-flex h-12 items-center gap-2 rounded-md border-2 border-white/70 px-6 font-semibold text-white hover:bg-white/10">
                <CalendarCheck className="h-4 w-4" aria-hidden /> Book a hiring consultation</Link>
            </div>
            <p className="mt-4 text-sm text-white/70">Not ready yet? <a href="#guide" className="font-semibold underline">Get the hiring and AEWV readiness checklist</a>.</p>
          </div>
          <div id="vacancy" className="scroll-mt-24 rounded-lg bg-card p-5 text-foreground shadow-xl md:p-6">
            <h2 className="mb-4 text-xl">Request staff in under a minute</h2>
            <NzVacancyForm prefill={prefill} />
          </div>
        </div>
      </section>

      <NzTrustBar />
      <NzIndustries onRequest={requestStaff} />
      <NzCandidates onRequest={requestStaff} />
      <section className="page-container py-12"><RecentVisas /></section>
      <NzAewv />
      <Timeline t={{ title: "How hiring with us works", lead: "Five steps from brief to a settled, productive hire.", steps: NZ_STEPS.map((s) => ({ ...s })) }} />
      <NzEngagement onRequest={requestStaff} />
      <NzGuideGate />
      <Faqs f={{ title: "Questions from New Zealand employers", items: NZ_FAQS.map((f) => ({ ...f })) }} />
      <Related r={{ title: "Go deeper", items: [
        { label: "Skilled trades recruitment", body: "Electricians, plumbers, builders, welders, mechanics and chefs.", to: "/specializations/skilled-trades-new-zealand" },
        { label: "AEWV overview", body: "Accreditation, Job Check and visa at a glance.", to: "/new-zealand/visa-pathways-overview" },
        { label: "Sourcing pools", body: "Compare Nepal, Bulgaria and the EU.", to: "/new-zealand/sourcing" },
        { label: "For recruitment agencies", body: "White-label offshore sourcing partner.", to: "/new-zealand/for-recruitment-agencies" },
      ] }} />
      <CtaBar title="Tell us what you need to fill" body="Share the role, numbers and timeframe. We reply with a sourcing plan." primary={{ label: "Submit a vacancy", to: "/new-zealand#vacancy" }} />
      <NzStickyCta onClick={() => requestStaff()} />
    </div>
  );
};
export default NewZealandHub;
