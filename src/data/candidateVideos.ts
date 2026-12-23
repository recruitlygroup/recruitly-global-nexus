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
  {
    slug: "welders",
    name: "Welders",
    singular: "Welder",
    live: true,
    indexed: true,
    seoTitle: "Welders from Nepal: Watch Welding Skills Videos | Recruitly Group",
    seoDescription: "Watch short videos of welders from Nepal, see their processes and certifications, and request the candidates you like. Placement is free for workers.",
    h1: "Welders from Nepal",
    intro: "Watch each welder introduce his experience and certifications before you decide. Filter by welding process, then request the candidates you want to meet.",
    specialties: [
      { value: "smaw", label: "SMAW (stick)" },
      { value: "6g-pipe", label: "6G pipe" },
      { value: "structural-steel", label: "Structural steel" },
      { value: "aws-d1-1", label: "AWS D1.1" },
      { value: "marine", label: "Marine" },
    ],
  },
  {
    slug: "auto-mechanics",
    name: "Auto mechanics",
    singular: "Auto mechanic",
    live: true,
    indexed: true,
    seoTitle: "Auto Mechanics for Europe: Watch Skills Videos | Recruitly Group",
    seoDescription: "Watch short videos of experienced auto mechanics, see their skills and request the candidates you like. Placement is free for workers.",
    h1: "Auto Mechanics for Europe",
    intro: "Watch each mechanic describe his experience before you decide. Filter by specialty, then request the candidates you want to meet.",
    specialties: [
      { value: "engine-diagnostics", label: "Engine diagnostics" },
      { value: "preventive-maintenance", label: "Preventive maintenance" },
      { value: "light-vehicles", label: "Light vehicles" },
      { value: "heavy-vehicles", label: "Heavy vehicles" },
      { value: "fleet-maintenance", label: "Fleet maintenance" },
    ],
  },
  {
    slug: "cnc-operators",
    name: "CNC operators",
    singular: "CNC operator",
    live: true,
    indexed: true,
    seoTitle: "CNC Operators from Nepal: Watch Skills Videos | Recruitly Group",
    seoDescription: "Watch short videos of CNC press brake and laser operators from Nepal, see their machines and skills, and request the candidates you like.",
    h1: "CNC Operators from Nepal",
    intro: "Watch each CNC operator introduce his machines and experience before you decide. Filter by specialty, then request the candidates you want to meet.",
    specialties: [
      { value: "press-brake", label: "Press brake" },
      { value: "laser-cutting", label: "Laser cutting" },
      { value: "v-grooving", label: "V-grooving" },
      { value: "cad-drawings", label: "Technical drawings" },
      { value: "solidworks", label: "SolidWorks" },
      { value: "automation", label: "Automation" },
    ],
  },
  {
    slug: "heavy-equipment-operators",
    name: "Heavy equipment operators",
    singular: "Heavy equipment operator",
    live: true,
    indexed: true,
    seoTitle: "Heavy Equipment Operators for Europe: Skills Videos | Recruitly Group",
    seoDescription: "Watch short videos of port and terminal equipment operators, see their machines and experience, and request the candidates you like.",
    h1: "Heavy Equipment Operators for Europe",
    intro: "Watch each operator describe his machines and experience before you decide. Filter by equipment, then request the candidates you want to meet.",
    specialties: [
      { value: "reach-stacker", label: "Reach stacker" },
      { value: "rtg-crane", label: "RTG crane" },
      { value: "container-handler", label: "Container handler" },
      { value: "supervision", label: "Supervision" },
      { value: "terminal-operations", label: "Terminal operations" },
    ],
  },
  {
    slug: "waiters-fnb",
    name: "Waiters and F&B staff",
    singular: "Waiter",
    live: true,
    indexed: true,
    seoTitle: "Waiters and F&B Staff for Europe: Watch Skills Videos | Recruitly Group",
    seoDescription: "Watch short videos of experienced waiters and food and beverage staff, see their hotel and restaurant background, and request the candidates you like.",
    h1: "Waiters and F&B Staff for Europe",
    intro: "Watch each food and beverage professional introduce his or her experience before you decide. Filter by specialty, then request the candidates you want to meet.",
    specialties: [
      { value: "luxury-service", label: "Luxury service" },
      { value: "vip-guests", label: "VIP guests" },
      { value: "fine-dining", label: "Fine dining" },
      { value: "in-room-dining", label: "In-room dining" },
      { value: "haccp", label: "HACCP" },
    ],
  },
  {
    slug: "drivers",
    name: "Drivers",
    singular: "Driver",
    live: true,
    indexed: true,
    seoTitle: "Heavy Vehicle Drivers for Europe: Watch Skills Videos | Recruitly Group",
    seoDescription: "Watch short videos of experienced truck and trailer drivers, see their licences and experience, and request the candidates you like.",
    h1: "Heavy Vehicle Drivers for Europe",
    intro: "Watch each driver introduce his or her experience before you decide. Filter by vehicle and skill, then request the candidates you want to meet.",
    specialties: [
      { value: "heavy-trailer", label: "Heavy trailer" },
      { value: "truck", label: "Truck" },
      { value: "cargo-securing", label: "Cargo securing" },
      { value: "pre-trip-checks", label: "Pre-trip checks" },
      { value: "road-safety", label: "Road safety" },
    ],
  },
];

export const getTrade = (slug: string | undefined) => TRADES.find((t) => t.slug === slug);

export const FAQS = [
  { q: "Do candidates pay to be placed?", a: "No. Placement is free for workers. Candidates are never asked for a fee to be shown on this page or to be placed." },
  { q: "How do I request a candidate?", a: "Press \"Request this candidate\" on a card, fill in your company, country, how many people you need and your start date, and send it. You can also message us on WhatsApp or email us with the candidate ID." },
  { q: "Can I meet a candidate before I decide?", a: "Yes. For the candidates you want to meet, we arrange a video interview." },
  { q: "Are the candidates' documents checked?", a: "Yes. Checking documents is part of our process, and we guide you through the paperwork for the country where the person will work." },
  { q: "What does it cost an employer?", a: "Our fee is agreed with you in writing before any placement. We do not publish a price on this page." },
  { q: "Which countries can I hire for?", a: "We place skilled workers with employers in the EU and the Gulf. Tell us your country in the request and we confirm what is possible for the candidate you chose." },
  { q: "Why do I only see a first name?", a: "Videos are published with the candidate's written consent, and only first names are shown. Full details are shared with you once you send a request and we confirm the candidate is available." },
];

export const STEPS = [
  { title: "Watch and shortlist", body: "Browse the videos, filter by experience and specialty, and note the candidate IDs you like." },
  { title: "Send your request", body: "Tell us your company, country, how many people you need and your start date." },
  { title: "We confirm and arrange an interview", body: "We check the candidate is still available and set up a video interview." },
  { title: "Contract, permit and arrival", body: "We support the paperwork and travel. Work permits and visas are decided by the authorities, so we cannot promise an outcome." },
];
