// src/pages/Index.tsx — corporate homepage
// Order: three-way audience hero → credentials → how it works (per audience) → testimonials → free tools →
//        latest insights → closing CTA. Employer-only blocks (roles, dashboard, partner banner) live on /manpower-recruitment.
import AudienceHero from "@/components/home/AudienceHero";
import CredentialsStrip from "@/components/home/CredentialsStrip";
import HowItWorks from "@/components/home/HowItWorks";
import FreeTools from "@/components/home/FreeTools";
import LatestInsights from "@/components/blog/LatestInsights";
import ClientTestimonials from "@/components/ClientTestimonials";
import FinalCTA from "@/components/FinalCTA";
import { useSEO } from "@/hooks/useSEO";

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
      <HowItWorks />
      <ClientTestimonials />
      <FreeTools />
      <LatestInsights />
      <FinalCTA />
    </div>
  );
};

export default Index;
