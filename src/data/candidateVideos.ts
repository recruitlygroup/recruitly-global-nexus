// Candidate video showcase: the list of trades. The videos themselves live in the `candidate_videos` table (Supabase),
// so adding the 101st video is a row, not a code change. Adding a NEW trade is one entry here.
// Rules: no invented candidates, numbers or claims. A trade page is prerendered for search and listed in the sitemap only when `indexed` is true,
// so flip `indexed` to true once that trade has published videos. `live` only controls whether the page works and the hub links to it.
export interface Trade {
  slug: string;
  /** Plural, as used in the hub grid and the H1 ("Nail Technicians"). */
  name: string;
  /** Singular, used in request forms ("Nail technician"). */
  singular: string;
  /** The page works and the hub links to it. */
  live: boolean;
  /** Listed in the sitemap and prerendered for search. Set to true once this trade has published videos. */
  indexed: boolean;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  /** Filter chips. Must match the `specialties` values stored on the videos. */
  specialties: { value: string; label: string }[];
}

export const TRADES: Trade[] = [
  {
    slug: "nail-technicians",
    name: "Nail technicians",
    singular: "Nail technician",
    live: true,
    indexed: true,
    seoTitle: "Nail Technicians from Nepal: Watch Skills Videos | Recruitly Group",
    seoDescription: "Watch short skills videos of nail technicians from Nepal, filter by experience and specialty, and request the candidates you like. Placement is free for workers.",
    h1: "Nail Technicians from Nepal",
    intro: "Watch each nail technician at work before you decide. Every video is a short demonstration of real skills. Filter by experience and specialty, then request the candidates you want to meet.",
    specialties: [
      { value: "gel", label: "Gel" },
      { value: "acrylic", label: "Acrylic" },
      { value: "nail-art", label: "Nail art" },
      { value: "manicure", label: "Manicure" },
      { value: "pedicure", label: "Pedicure" },
      { value: "extensions", label: "Extensions" },
    ],
  },
  {
    slug: "caregivers",
    name: "Caregivers",
    singular: "Caregiver",
    live: true,
    indexed: true,
    seoTitle: "Caregivers from Nepal: Watch Care Skills Videos | Recruitly Group",
    seoDescription: "Watch short videos of trained caregivers from Nepal demonstrating home care and elderly support. Filter by specialty and request the candidates you like. Free for workers.",
    h1: "Caregivers from Nepal",
    intro: "Watch each caregiver introduce herself and demonstrate practical home care before you decide. Filter by specialty, then request the candidates you want to meet.",
    specialties: [
      { value: "elderly-care", label: "Elderly care" },
      { value: "feeding-assistance", label: "Feeding assistance" },
      { value: "mobility-support", label: "Mobility support" },
      { value: "personal-care", label: "Personal care" },
      { value: "companionship", label: "Companionship" },
      { value: "bedside-care", label: "Bedside care" },
    ],
  },
  { slug: "drivers", name: "Drivers", singular: "Driver", live: false, indexed: false, seoTitle: "", seoDescription: "", h1: "Drivers from Nepal", intro: "", specialties: [] },
  { slug: "welders", name: "Welders", singular: "Welder", live: false, indexed: false, seoTitle: "", seoDescription: "", h1: "Welders from Nepal", intro: "", specialties: [] },
];

export const getTrade = (slug: string | undefined) => TRADES.find((t) => t.slug === slug);

export const FAQS = [
  { q: "Do candidates pay to be placed?", a: "No. Placement is free for workers. Candidates are never asked for a fee to be shown on this page or to be placed." },
  { q: "How do I request a candidate?", a: "Press \"Request this candidate\" on a card, fill in your company, country, how many people you need and your start date, and send it. You can also message us on WhatsApp or email us with the candidate ID." },
  { q: "Can I meet a candidate before I decide?", a: "Yes. For the candidates you want to meet, we arrange a video interview." },
  { q: "Are the candidates' documents checked?", a: "Yes. Checking documents is part of our process, and we guide you through the paperwork for the country where the person will work." },
  { q: "What does it cost an employer?", a: "Our fee is agreed with you in writing before any placement. We do not publish a price on this page." },
  { q: "Which countries can I hire for?", a: "We place workers from Nepal with employers in the EU and the Gulf. Tell us your country in the request and we confirm what is possible." },
  { q: "Why do I only see a first name?", a: "Videos are published with the candidate's written consent, and only first names are shown. Full details are shared with you once you send a request and we confirm the candidate is available." },
];

export const STEPS = [
  { title: "Watch and shortlist", body: "Browse the videos, filter by experience and specialty, and note the candidate IDs you like." },
  { title: "Send your request", body: "Tell us your company, country, how many people you need and your start date." },
  { title: "We confirm and arrange an interview", body: "We check the candidate is still available and set up a video interview." },
  { title: "Contract, permit and arrival", body: "We support the paperwork and travel. Work permits and visas are decided by the authorities, so we cannot promise an outcome." },
];
