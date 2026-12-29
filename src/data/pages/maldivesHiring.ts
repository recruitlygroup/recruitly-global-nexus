// /employers/hire-in/maldives: the inbound page for Maldivian employers and agencies, built around our beauty, care and F&B niches.
// Facts: no client names, candidate numbers, timelines or fees beyond the embassy's published attestation fees (lk.nepalembassy.gov.np/?p=1376).
import type { PageSpec } from "@/components/blocks/spec";
import { SITE } from "@/config/site";

const whatsapp = (text: string) => `${SITE.whatsappUrl}?text=${encodeURIComponent(text)}`;
const PROFILES = whatsapp("Hello Recruitly Group, we hire in the Maldives. Please send candidate profiles for this role: ");
const AGENCY = whatsapp("Hello Recruitly Group, we are a recruitment agency in the Maldives and want to discuss a partnership.");

const GUIDES = [
  { label: "Nail technicians, hair stylists and beauticians for Maldives spas", slug: "hire-nepali-beauticians-nail-technicians-hair-stylists-maldives", body: "Roles, skill checks and what to put in your brief" },
  { label: "Experienced F&B staff for Maldives resorts", slug: "hire-experienced-nepali-fnb-staff-maldives-resorts", body: "Service, kitchen and bar positions" },
  { label: "Caregivers from Nepal for Maldives employers", slug: "hire-nepali-caregivers-maldives", body: "Where care roles can be hired and what to check" },
  { label: "Demand attestation for Maldives employers", slug: "nepal-demand-attestation-maldives-employers", body: "Documents and embassy fees" },
  { label: "How to hire Nepali workers for the Maldives", slug: "how-to-hire-nepali-workers-for-maldives", body: "The employer guide" },
  { label: "Cost of hiring in the Maldives", slug: "cost-of-hiring-nepali-workers-in-maldives", body: "What to budget for" },
  { label: "Documents checklist for the Maldives", slug: "documents-checklist-hiring-nepali-workers-maldives", body: "Employer edition" },
  { label: "Recruitment timeline", slug: "nepal-to-maldives-recruitment-timeline", body: "Stage by stage" },
];

const FAQ = [
  { q: "Which roles can you supply for the Maldives?", a: "Our focus is beauty and wellness (nail technicians, hair stylists, beauticians), caregivers, and food and beverage positions. Tell us about other roles and we will say plainly whether we can fill them." },
  { q: "Where do your food and beverage candidates come from?", a: "We work with our partner hospitality college and partner hotels, which lets us put forward candidates with five-star hotel experience. Each candidate file shows that person's own background, so you can check it." },
  { q: "Can we see candidates before we commit?", a: "Yes. Ask for profiles for your role. Shortlisted candidates come with a candidate file and a short skills video, and you interview before you decide." },
  { q: "Do workers pay a placement fee?", a: "No. Placement is free for workers." },
  { q: "We are a Maldives recruitment agency. Can we work with you?", a: "Yes. Send us your open positions and your employment agency licence number, and we will discuss a sourcing partnership for Nepal." },
  { q: "What does the Embassy of Nepal need before a worker can be recruited?", a: "The employer's demand documents are attested by the Embassy of Nepal in Colombo, which covers the Maldives. They include a demand letter, guarantee letter, employment contract, power of attorney and service agreement with a Nepali recruitment agency." },
];

export const MALDIVES_HIRING: PageSpec = {
  seo: {
    title: "Hire Nepali Beauticians, Caregivers and F&B Staff for the Maldives | Recruitly Group",
    description: "Maldives resorts, spas, employers and agencies: request nail technicians, hair stylists, beauticians, caregivers and experienced F&B staff from Nepal. Free for workers.",
    schema: [{ "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }],
  },
  hero: {
    eyebrow: "For Maldives resorts, spas, employers and agencies",
    title: "Hire beauty, care and F&B staff from Nepal for the Maldives",
    lead: "Nail technicians, hair stylists, beauticians, caregivers and food and beverage professionals. Tell us the role and ask to see profiles before you commit to anything.",
    primary: { label: "Ask for candidate profiles", href: PROFILES },
    secondary: { label: "Send your hiring brief", to: "/employers/hire-in/maldives#hiring-brief" },
    journey: { title: "How it runs", steps: ["Your brief", "Profiles and skills videos", "Interviews", "Embassy attestation and permits", "Travel", "Arrival"] },
  },
  features: {
    title: "What we recruit for the Maldives", cols: 3,
    items: [
      { icon: "sparkles", title: "Nail technicians", body: "Manicure, pedicure, gel, acrylic, extensions and nail art. Say which techniques your salon or spa menu needs." },
      { icon: "sparkles", title: "Hair stylists", body: "Cutting, colouring and styling for resort salons and city salons. Ask for a practical demonstration." },
      { icon: "award", title: "Beauticians and spa staff", body: "Facials, waxing, make-up and related treatments. List your treatments so we match to them." },
      { icon: "heart", title: "Caregivers", body: "Elderly care, personal care and mobility support. We check first that the role and workplace can be permitted." },
      { icon: "utensils", title: "F&B service", body: "Waiters, stewards, hosts and bar staff, including candidates with five-star hotel experience." },
      { icon: "utensils", title: "Kitchen", body: "Commis, cooks, bakery and kitchen stewarding. Tell us the cuisine and the outlet." },
    ],
  },
  intro: {
    title: "Where our candidates come from",
    paragraphs: [
      "For food and beverage positions we source through our partner hospitality college and partner hotels. That gives you access to candidates with five-star hotel experience, not only newcomers to the trade.",
      "For beauty, wellness and care roles we look for people who can show the work. A certificate tells you someone attended a course; a skills video and a practical interview tell you how they work.",
      "Recruitly Group has a recruitment office in Kathmandu and a registered recruitment agency in Sofia.",
    ],
    aside: { title: "Send us these five things", items: ["Job title and number of people", "Salary, service charge and overtime", "Accommodation, food and transport", "Contract length and weekly day off", "Island or resort and target start date"] },
  },
  timeline: {
    title: "From your brief to arrival", lead: "You approve each stage before the next one starts.",
    steps: [
      { title: "Brief", body: "Role, numbers, pay, housing and start date.", icon: "clipboard" },
      { title: "Profiles and videos", body: "You receive candidate files with short demonstrations of skill." },
      { title: "Interviews", body: "You interview the shortlist online. Practical tests can be arranged for technical roles." },
      { title: "Offer and contract", body: "Written terms are agreed and signed before anyone travels." },
      { title: "Attestation and permits", body: "Demand documents are attested by the Embassy of Nepal in Colombo, and permits are filed on both sides by the parties the law requires." },
      { title: "Travel and arrival", body: "Flights and arrival are coordinated with your team." },
    ],
  },
  checklists: {
    title: "Documents for Embassy of Nepal attestation",
    lead: "The embassy lists these for Maldives employers who hold government approval to recruit foreign workers. Check the current list and fees with the embassy before you apply.",
    groups: [
      { title: "From your company", items: ["Demand letter", "Guarantee letter that workers will not be sent to a third country", "Employment contract", "Company registration and renewal certificates"] },
      { title: "With your Nepal recruitment agency", items: ["Power of attorney to the Nepali agency", "Service agreement", "The Nepali agency's registration and renewal certificates"] },
      { title: "Embassy attestation fee", items: ["1 to 25 workers: US$250", "26 to 100 workers: US$300", "101 or more: US$350"] },
    ],
  },
  hiringForm: { title: "Tell us who you need", lead: "Role, numbers and start date are enough to begin. We reply with next steps.", country: "Maldives" },
  faqs: { title: "Questions Maldives employers ask", items: FAQ },
  related: {
    title: "Read before you hire",
    items: [
      { label: "Watch nail technician skills videos", body: "See the work before you ask", to: "/employers/candidate-videos/nail-technicians" },
      { label: "Watch caregiver skills videos", body: "Home care demonstrations", to: "/employers/candidate-videos/caregivers" },
      { label: "Watch F&B staff videos", body: "Experience in their own words", to: "/employers/candidate-videos/waiters-fnb" },
      ...GUIDES.map((g) => ({ label: g.label, body: g.body, to: `/blog/${g.slug}` })),
    ],
  },
  closing: { title: "Recruitment agency in the Maldives?", body: "If you have open positions and need a Nepal sourcing partner, send us your roles and your licence number.", primary: { label: "Discuss a partnership on WhatsApp", href: AGENCY } },
};
