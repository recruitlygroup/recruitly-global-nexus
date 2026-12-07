// src/pages/Index.tsx — corporate homepage
// Order: three-way audience hero → credentials → how it works (per audience) → testimonials → free tools →
//        latest insights → closing CTA. Employer-only blocks (roles, dashboard, partner banner) live on /manpower-recruitment.
import AudienceHero from "@/components/home/AudienceHero";
import CredentialsStrip from "@/components/home/CredentialsStrip";
import { lazy, Suspense } from "react";
import { useSEO } from "@/hooks/useSEO";

// Everything below the first screen loads after the hero has painted. "Latest insights" in particular pulls in the
// whole blog data file (~170 KB), which used to delay the hero text on slow phones (mobile LCP 6.5 s).
const HowItWorks = lazy(() => import("@/components/home/HowItWorks"));
const ClientTestimonials = lazy(() => import("@/components/ClientTestimonials"));
const FreeTools = lazy(() => import("@/components/home/FreeTools"));
const LatestInsights = lazy(() => import("@/components/blog/LatestInsights"));
const FinalCTA = lazy(() => import("@/components/FinalCTA"));

const Index = () => {
  useSEO({
    title: "Recruitly Group | Registered Recruitment Agency in Sofia, Bulgaria",
    description:
      "Recruitly Group is an officially registered recruitment agency in Sofia, Bulgaria — student, manpower and intern recruitment for EU and global employers.",
    canonicalUrl: "https://www.recruitlygroup.com/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "EmploymentAgency",
      name: "Recruitly Group",
      url: "https://www.recruitlygroup.com",
      address: { "@type": "PostalAddress", streetAddress: "Strandscha St 44", postalCode: "1303", addressLocality: "Sofia", addressCountry: "BG" },
    },
  });

  return (
    <div className="bg-background">
      <AudienceHero />
      <CredentialsStrip />
      <Suspense fallback={<div style={{ minHeight: 1200 }} aria-hidden="true" />}>
        <HowItWorks />
        <ClientTestimonials />
        <FreeTools />
        <LatestInsights />
        <FinalCTA />
      </Suspense>
    </div>
  );
};

export default Index;
