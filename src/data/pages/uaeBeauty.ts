// /employers/hire-in/uae: the inbound page for UAE salons, spas and beauty centres.
// Sources checked 29 Dec 2026: Federal Decree-Law 33/2021 art. 6 (u.ae / MOHRE), Embassy of Nepal Abu Dhabi demand attestation page,
// Dubai Municipality salon guideline V5 (26 Mar 2026). No claims about UAE placements: add only verified ones.
import type { PageSpec } from "@/components/blocks/spec";
import { SITE } from "@/config/site";

const whatsapp = (text: string) => `${SITE.whatsappUrl}?text=${encodeURIComponent(text)}`;

const GUIDES = [
  { label: "Hiring nail technicians from Nepal", slug: "hire-nail-technicians-from-nepal-uae", body: "The salon owner's guide" },
  { label: "Work permit and visa steps", slug: "uae-salon-hiring-steps-mohre-nepal-approval", body: "UAE side and Nepal side" },
  { label: "Nepal demand letter attestation", slug: "nepal-demand-letter-attestation-uae-salons", body: "Documents and embassy fees" },
  { label: "Who pays what", slug: "who-pays-recruitment-costs-uae-salon-staff", body: "Recruitment costs and UAE law" },
  { label: "Health card and salon requirements in Dubai", slug: "dubai-salon-staff-health-certificate-requirements", body: "Before a new hire takes clients" },
  { label: "Testing nail and beauty skills remotely", slug: "assess-nail-beauty-skills-video-interview", body: "A scorecard you can copy" },
];

const FAQ = [
  { q: "Can a UAE salon hire a nail technician from Nepal?", a: "Yes. The salon needs a valid trade licence and applies to MOHRE (or its free zone authority) for the work permit. Nepal also requires the demand to be attested by its mission and a labour permit before the worker leaves." },
  { q: "Can the person start on a visit visa?", a: "No. It is illegal to work in the UAE without a valid work permit." },
  { q: "Who pays the recruitment costs?", a: "The employer. UAE Federal Decree-Law No. 33 of 2021 bars employers from charging workers recruitment or employment costs, directly or indirectly." },
  { q: "What does a Dubai salon worker need before starting?", a: "Dubai Municipality's salon guideline asks for a valid professional health certificate for service providers, with professional certificates for specialised services. Other emirates and free zones have their own rules." },
  { q: "Can we hire a beautician to work in our home?", a: "Home-based domestic employment is a different category, and Nepal has not issued labour permits for domestic work in the Gulf. We recruit for licensed businesses." },
  { q: "Can we see candidates first?", a: "Yes. Ask for profiles for your role, watch skills videos and interview before you make an offer." },
];

export const UAE_BEAUTY_PAGES: Record<string, PageSpec> = {
  "hire-in-uae": {
    seo: {
      title: "Hire Nail Technicians and Beauticians from Nepal for the UAE | Recruitly Group",
      description: "Dubai, Abu Dhabi and Sharjah salons and spas: request nail technicians, beauticians and hair stylists from Nepal. Skills videos, interviews and document support.",
      schema: [{ "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }],
    },
    hero: {
      eyebrow: "For UAE salons, spas and beauty centres",
      title: "Hire nail technicians and beauticians from Nepal",
      lead: "Beauty is our niche. Watch the work, interview the person, then decide. We recruit for licensed businesses in the UAE and help organise the paperwork on the Nepal side.",
      primary: { label: "Ask for candidate profiles", href: whatsapp("Hello Recruitly Group, we run a salon/spa in the UAE. Please send profiles for this role: ") },
      secondary: { label: "Send your hiring brief", href: "#hiring-brief" },
      journey: { title: "How it runs", steps: ["Your brief", "Skills videos", "Interviews", "Attestation", "Work permit", "Arrival"] },
    },
    features: {
      title: "Who we recruit", cols: 3,
      items: [
        { icon: "sparkles", title: "Nail technicians", body: "Manicure, pedicure, gel, acrylic, extensions and nail art. Tell us your service menu." },
        { icon: "award", title: "Beauticians and therapists", body: "Facials, waxing, threading, make-up and spa treatments, matched to your price list." },
        { icon: "usercheck", title: "Hair stylists", body: "Cut, colour and styling staff, checked against the services you sell." },
      ],
    },
    timeline: {
      title: "From your brief to their first client", lead: "Government timings vary, so we do not promise a date.",
      steps: [
        { title: "Brief", body: "Role, treatments, salary, hours, accommodation and start date.", icon: "clipboard" },
        { title: "Skills videos and profiles", body: "You see demonstrations before you spend time interviewing.", icon: "video" },
        { title: "Interview and offer", body: "Online, with your own practical questions." },
        { title: "Demand attestation", body: "Your demand letter and contracts are attested for Nepal." },
        { title: "Work permit and visa", body: "You apply to MOHRE or your free zone. The worker gets Nepal's labour permit." },
        { title: "Arrival", body: "Medical, Emirates ID, health certificate and first-week check-ins." },
      ],
    },
    checklists: {
      title: "What to have ready",
      groups: [
        { title: "Company", items: ["Valid trade licence", "Quota or establishment approval", "Signed offer and employment contract", "Accommodation or allowance stated"] },
        { title: "For Nepal attestation", items: ["Demand letter with duties for each job title", "Service agreement with the Nepali agency", "Power of attorney", "Guarantee letter"] },
        { title: "Your brief to us", items: ["Treatment menu", "Salary and commission", "Weekly hours and day off", "Location", "Target start date"] },
      ],
    },
    hiringForm: { title: "Tell us who your salon needs", lead: "Role, location and start date are enough to begin.", country: "UAE" },
    faqs: { title: "Questions salon owners ask", items: FAQ },
    related: {
      title: "Read before you hire",
      items: [
        { label: "Watch nail technician skills videos", body: "See the work before you ask", to: "/employers/candidate-videos/nail-technicians" },
        ...GUIDES.map((g) => ({ label: g.label, body: g.body, to: `/blog/${g.slug}` })),
      ],
    },
    closing: { title: "Short of a nail tech or beautician?", body: "Send us your treatment list and we will tell you honestly what we can find.", primary: { label: "Message us on WhatsApp", href: whatsapp("Hello Recruitly Group, we need beauty staff in the UAE.") } },
  },
};
