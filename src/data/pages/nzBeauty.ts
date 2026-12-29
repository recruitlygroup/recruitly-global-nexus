// /new-zealand/beauty-therapists: the inbound page for New Zealand salons, spas and clinics.
// Facts checked 29 Dec 2026 (immigration.govt.nz, iaa.govt.nz): beauty therapist / nail technician is ANZSCO 451111, skill level 4,
// so AEWV is normally up to 3 years. Do not advertise 5 years for these roles. We are not licensed immigration advisers.
import type { PageSpec } from "@/components/blocks/spec";
import { SITE } from "@/config/site";

const whatsapp = (text: string) => `${SITE.whatsappUrl}?text=${encodeURIComponent(text)}`;

const GUIDES = [
  { label: "Hiring a nail technician from overseas", slug: "hire-nail-technician-new-zealand-aewv-employer-guide", body: "The employer's AEWV guide" },
  { label: "Hiring beauty therapists from Nepal", slug: "hire-beauty-therapists-from-nepal-new-zealand", body: "For salons, spas and clinics" },
  { label: "AEWV for beauty roles, step by step", slug: "aewv-steps-beauty-salons-new-zealand", body: "Accreditation, Job Check and visa" },
  { label: "Which role are you hiring?", slug: "beauty-therapist-or-salon-manager-skill-level-new-zealand", body: "Skill levels and why they matter" },
  { label: "Testing nail and beauty skills remotely", slug: "assess-nail-beauty-skills-video-interview", body: "A scorecard you can copy" },
  { label: "The first 90 days", slug: "onboarding-overseas-beauty-staff-new-zealand", body: "Keeping the person you hired" },
];

const FAQ = [
  { q: "Can a New Zealand salon hire a nail technician from overseas?", a: "Yes, if the business is an accredited employer, has an approved Job Check for the role, and the person meets the visa requirements. Immigration New Zealand makes the decision." },
  { q: "How long can the visa be for?", a: "Beauty therapists, including nail technicians, are classed as ANZSCO skill level 4. The Accredited Employer Work Visa for level 4 jobs is normally up to 3 years. Level 1 to 3 jobs can be up to 5 years. Confirm your role with a licensed immigration adviser." },
  { q: "What must the candidate have?", a: "For the AEWV, generally at least 2 years of relevant experience or a relevant qualification at level 4 or higher, with evidence beyond a CV, plus English for skill level 4 roles, and health and character checks." },
  { q: "Who pays the recruitment costs?", a: "The employer. Employers must pay recruitment costs in and outside New Zealand and must not pass them to the worker." },
  { q: "Do you lodge the visa?", a: "No. We are not licensed immigration advisers. You use a licensed immigration adviser or New Zealand lawyer. We find and prepare candidates and keep their documents organised." },
  { q: "Can we see candidates first?", a: "Yes. Ask for profiles for your role. You can watch skills videos and interview before you make any offer." },
];

export const NZ_BEAUTY_PAGES: Record<string, PageSpec> = {
  "new-zealand-beauty": {
    seo: {
      title: "Hire Nail Technicians and Beauty Therapists for New Zealand | Recruitly Group",
      description: "New Zealand salons, spas and clinics: request nail technicians and beauty therapists from Nepal. Skills videos, interviews and AEWV-ready documents.",
      schema: [{ "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }],
    },
    hero: {
      eyebrow: "For New Zealand salons, spas and beauty clinics",
      title: "Hire nail technicians and beauty therapists from Nepal",
      lead: "Beauty is our niche. Watch the work, interview the person, then decide. We recruit for accredited New Zealand employers and those preparing to become accredited.",
      primary: { label: "Ask for candidate profiles", href: whatsapp("Hello Recruitly Group, we run a salon/spa in New Zealand. Please send profiles for this role: ") },
      secondary: { label: "Send your hiring brief", href: "#hiring-brief" },
      journey: { title: "How it runs", steps: ["Your brief", "Skills videos", "Interviews", "Job Check", "Visa", "Arrival"] },
    },
    notice: { tone: "info", title: "Recent New Zealand result", body: "We have recruited for a New Zealand client whose candidate was granted an Accredited Employer Work Visa. Every application is decided on its own facts, and visa length depends on the role." },
    features: {
      title: "Who we recruit", cols: 3,
      items: [
        { icon: "sparkles", title: "Nail technicians", body: "Manicure, pedicure, gel, acrylic, extensions and nail art. Tell us your service menu." },
        { icon: "award", title: "Beauty therapists", body: "Facials, waxing, tinting, make-up and massage-based treatments, matched to your list." },
        { icon: "usercheck", title: "Spa and clinic staff", body: "Therapists for day spas and beauty clinics. Device treatments are checked against your training needs." },
      ],
    },
    timeline: {
      title: "From your brief to their first client", lead: "Timing of accreditation, Job Check and visa is set by Immigration New Zealand.",
      steps: [
        { title: "Brief", body: "Role, treatments, hours, pay, town and start date.", icon: "clipboard" },
        { title: "Skills videos and profiles", body: "You see demonstrations before you spend time interviewing.", icon: "video" },
        { title: "Interview and practical task", body: "Online, with your own questions." },
        { title: "Accreditation and Job Check", body: "You and your licensed adviser file these. Level 4 roles must be advertised in New Zealand for at least 21 days, and you must engage with Work and Income." },
        { title: "Visa application", body: "The candidate applies with your job token. We help gather their documents." },
        { title: "Arrival and settling in", body: "Travel coordination and check-ins." },
      ],
    },
    checklists: {
      title: "Are you ready to hire?",
      groups: [
        { title: "Your business", items: ["Accredited employer, or ready to apply", "A genuine full-time role of at least 30 hours a week", "Pay at or above the market rate", "A licensed immigration adviser or New Zealand lawyer"] },
        { title: "The candidate", items: ["2 years' relevant experience or a relevant level 4+ qualification", "Evidence beyond a CV", "English for a skill level 4 role", "Health and character documents"] },
        { title: "Your brief to us", items: ["Treatment menu", "Hours and weekend pattern", "Pay and any commission", "Town and help with housing", "Target start date"] },
      ],
    },
    hiringForm: { title: "Tell us who your salon needs", lead: "Role, town and start date are enough to begin.", country: "New Zealand" },
    faqs: { title: "Questions salon owners ask", items: FAQ },
    related: {
      title: "Read before you hire",
      items: [
        { label: "Watch nail technician skills videos", body: "See the work before you ask", to: "/employers/candidate-videos/nail-technicians" },
        ...GUIDES.map((g) => ({ label: g.label, body: g.body, to: `/blog/${g.slug}` })),
        { label: "New Zealand employer hub", body: "Other trades and sectors", to: "/new-zealand" },
      ],
    },
    closing: { title: "Short of a nail tech or therapist?", body: "Send us your treatment list and we will tell you honestly what we can find.", primary: { label: "Message us on WhatsApp", href: whatsapp("Hello Recruitly Group, we need beauty staff in New Zealand.") } },
  },
};
