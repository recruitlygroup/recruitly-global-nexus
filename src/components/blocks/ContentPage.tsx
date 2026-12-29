// Renders a PageSpec in a fixed, Adecco-style order: hero → proof → explanation → visual process → conversion.
import EmployerHiringForm from "@/components/employer/EmployerHiringForm";
import { useLocation } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";
import EmployerDashboardCTA from "@/components/EmployerDashboardCTA";
import { ApplyOptions, Checklists, Comparison, CtaBar, Faqs, FeatureGrid, FlowChart, Hero, Intro, Notice, Partners, Related, Section, StatBand, Timeline } from "./index";
import { useMemo } from "react";
import NepalInternForm from "./NepalInternForm";
import NepalHostForm from "./NepalHostForm";
import ApplicationSupportForm from "./ApplicationSupportForm";
import ClassEnquiry from "./ClassEnquiry";
import CandidateVideos from "./CandidateVideos";
import { useI18n } from "@/i18n/I18nProvider";
import { translateDeep } from "@/i18n/translateDeep";
import { PAGE_BG } from "@/i18n/pageStrings.bg";
import { DEFAULT_CLOSING } from "./defaults";
import type { PageSpec } from "./spec";

const ContentPage = ({ spec: source, noIndex = false }: { spec: PageSpec; noIndex?: boolean }) => {
  const { pathname } = useLocation();
  const { lang } = useI18n();
  const spec = useMemo(() => { const full = { ...source, closing: source.closing ?? DEFAULT_CLOSING }; return lang === "bg" ? translateDeep(full, PAGE_BG) : full; }, [source, lang]);
  const schema = useMemo(() => {
    // BreadcrumbList from the URL path (e.g. /australia/for-employers → Home › Australia › For employers).
    const parts = pathname.split("/").filter(Boolean);
    const crumbs = parts.length > 1
      ? [{ "@type": "BreadcrumbList", itemListElement: [{ name: "Home", path: "" }, ...parts.map((seg, i) => ({ name: seg.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()), path: "/" + parts.slice(0, i + 1).join("/") }))].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE.url}${c.path}` })) }]
      : [];
    const all = [...crumbs, ...(source.seo.schema ?? [])];
    return all.length ? all : undefined;
  }, [pathname, source.seo.schema]);
  useSEO({ title: spec.seo.title, description: spec.seo.description, canonicalUrl: `${SITE.url}${pathname}`, noIndex, structuredData: schema });
  return (
    <div className="bg-background">
      <Hero hero={spec.hero} />
      {spec.notice && <Notice {...spec.notice} />}
      {spec.stats && <StatBand items={spec.stats} />}
      {spec.intro && <Intro intro={spec.intro} />}
      {spec.comparison?.first && <Comparison c={spec.comparison} />}
      {spec.features && <FeatureGrid f={spec.features} />}
      {spec.videos && <CandidateVideos v={spec.videos} />}
      {spec.flow && <FlowChart f={spec.flow} />}
      {spec.partners && !spec.partners.last && <Partners p={spec.partners} />}
      {spec.timeline && <Timeline t={spec.timeline} />}
      {spec.checklists && <Checklists c={spec.checklists} />}
      {spec.comparison && !spec.comparison.first && <Comparison c={spec.comparison} />}
      {spec.partners?.last && <Partners p={spec.partners} />}
      {spec.enquiry && <Section id="enquiry" title={spec.enquiry.title} lead={spec.enquiry.lead}><ClassEnquiry {...spec.enquiry} /></Section>}
      {spec.internForm && <Section id="apply-internship" title={spec.internForm.title} lead={spec.internForm.lead}><NepalInternForm /></Section>}
      {spec.hostForm && <Section id="host-an-intern" title={spec.hostForm.title} lead={spec.hostForm.lead}><NepalHostForm /></Section>}
      {spec.supportForm && <Section id="support-request" title={spec.supportForm.title} lead={spec.supportForm.lead}><ApplicationSupportForm /></Section>}
      {spec.apply && <ApplyOptions />}
      {spec.hiringForm && (
        <Section id="hiring-brief" title={spec.hiringForm.title} lead={spec.hiringForm.lead}>
          <div className="max-w-xl rounded-md border border-border bg-card p-6"><EmployerHiringForm defaultCountry={spec.hiringForm.country} /></div>
        </Section>
      )}
      {spec.employerCta && <Section><EmployerDashboardCTA /></Section>}
      {spec.faqs && <Faqs f={spec.faqs} />}
      {spec.related && <Related r={spec.related} />}
      <CtaBar {...spec.closing!} />
    </div>
  );
};
export default ContentPage;
