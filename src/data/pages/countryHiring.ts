// Employer landing pages per destination country: "Hire workers for X". Facts here are limited to what the site's existing guides
// already say; each page links to those guides and ends with the shared hiring-request form. No fees, timelines or results are invented.
import type { PageSpec } from "@/components/blocks/spec";
import type { IconName } from "@/components/blocks/icons";

const BOOK = { label: "Book a consultation", to: "/schedule-a-call" };
const GENERIC_SECTORS: { icon: IconName; title: string; body: string }[] = [
  { icon: "truck", title: "Transport and logistics", body: "Licensed drivers and warehouse staff." },
  { icon: "utensils", title: "Hospitality", body: "Kitchen, service and housekeeping staff." },
  { icon: "hardhat", title: "Construction and trades", body: "Skilled trades and general labour." },
  { icon: "factory", title: "Manufacturing", body: "Production and warehouse operators." },
  { icon: "stethoscope", title: "Healthcare", body: "Nurses and care assistants with verified qualifications." },
  { icon: "wheat", title: "Agriculture", body: "Seasonal and permanent farm workers." },
];

interface Guide { label: string; slug: string; body: string }
interface Cfg { slug: string; name: string; kit?: { to: string; label: string; body: string }; intro: string; roles?: { icon: IconName; title: string; body: string }[]; guides: Guide[]; eu?: boolean }

const CFG: Cfg[] = [
  { slug: "germany", name: "Germany", intro: "Germany has a shortage of health, care and trades staff and a defined route for recognised professionals and trainees. We run the Nepal side: sourcing, screening, documents and German-language preparation. You handle your employment contract and the authority steps.",
    roles: [
      { icon: "stethoscope", title: "Nurses", body: "Recognition, B2 German and the visa route for qualified nurses." },
      { icon: "heart", title: "Care assistants", body: "Care and assistant roles, including Pflegefachassistenz." },
      { icon: "stethoscope", title: "Doctors", body: "Approbation, the language exam and the recognition reform." },
      { icon: "heart", title: "Physiotherapists", body: "Recognition, B2 German and compensation measures." },
      { icon: "graduation", title: "Ausbildung trainees", body: "Vocational trainees for dual training." },
    ],
    guides: [
      { label: "How to hire workers for Germany", slug: "how-to-hire-workers-for-germany-employer-guide", body: "The employer guide" },
      { label: "Hiring nurses for Germany", slug: "hiring-nurses-for-germany-recognition-b2-and-visa", body: "Recognition, B2 and visa" },
      { label: "Hiring care assistants", slug: "hiring-care-assistants-and-pflegefachassistenz-for-germany", body: "Care and Pflegefachassistenz" },
      { label: "Hiring doctors for Germany", slug: "hiring-doctors-for-germany-approbation-and-language-exam", body: "Approbation and language exam" },
      { label: "Hiring physiotherapists", slug: "hiring-physiotherapists-for-germany-recognition-and-b2", body: "Recognition and B2" },
      { label: "Hiring Ausbildung trainees", slug: "hiring-ausbildung-trainees-for-germany-employer-guide", body: "Dual training" },
      { label: "Cost, documents and timeline", slug: "cost-documents-and-timeline-hiring-nepali-workers-for-germany", body: "Planning your budget" },
    ] },
  { slug: "ireland", name: "Ireland", eu: true, intro: "Irish employers can recruit from inside the EU, including Bulgaria, and from outside it, including Nepal. The right route depends on the role, the permit rules and, for care work, the mix of EU and non-EU staff. We help you plan the pool and run the sourcing.",
    roles: [
      { icon: "stethoscope", title: "Nurses", body: "NMBI recognition and registration, and Critical Skills permits." },
      { icon: "heart", title: "Care workers and healthcare assistants", body: "EU and non-EU routes, and qualifications." },
      { icon: "truck", title: "Drivers and logistics", body: "Licence recognition, Driver CPC and the EU pool." },
    ],
    guides: [
      { label: "How to hire workers for Ireland", slug: "how-to-hire-workers-for-ireland-eu-and-non-eu-guide", body: "EU and non-EU guide" },
      { label: "Hiring nurses for Ireland", slug: "hiring-nurses-for-ireland-nmbi-registration-and-permits", body: "NMBI and permits" },
      { label: "Hiring care workers for Ireland", slug: "hiring-care-workers-and-healthcare-assistants-for-ireland-eu-vs-non-eu", body: "The 50:50 rule and qualifications" },
      { label: "Hiring drivers and logistics workers", slug: "hiring-drivers-and-logistics-workers-for-ireland-licences-and-eu-pool", body: "Licences and the EU pool" },
    ] },
  { slug: "bulgaria", name: "Bulgaria", eu: true, intro: "Recruitly Group has a registered recruitment agency in Sofia and a recruitment office in Kathmandu, so we can run the Bulgarian employer side and the Nepal sourcing side together. Employers hiring from outside the EU follow the Single Permit process, and the paperwork is where delays usually happen.",
    guides: [
      { label: "How to hire Nepali workers for Bulgaria", slug: "how-to-hire-nepali-workers-for-bulgaria", body: "The employer guide" },
      { label: "Cost of hiring in Bulgaria", slug: "cost-of-hiring-nepali-workers-in-bulgaria", body: "A full employer budget" },
      { label: "Documents checklist for Bulgaria", slug: "documents-checklist-hiring-nepali-workers-bulgaria", body: "Employer and worker files" },
    ] },
  { slug: "romania", name: "Romania", eu: true, intro: "Romanian employers can hire from inside the EU, including Bulgaria, or from Nepal. Romania and Nepal signed a labour cooperation MoU in 2023, and Romania replaced its work permit with the WorkinRomania process in 2026. We source and screen the workers, prepare the documents and plan the route with you.",
    guides: [
      { label: "How to hire Nepali workers for Romania", slug: "how-to-hire-nepali-workers-for-romania", body: "The employer guide" },
      { label: "Cost of hiring in Romania", slug: "cost-of-hiring-nepali-workers-in-romania", body: "What to budget for" },
      { label: "Documents checklist for Romania", slug: "documents-checklist-hiring-nepali-workers-romania", body: "Employer edition" },
      { label: "Hire Bulgarian workers in Romania", slug: "hire-bulgarian-workers-romania", body: "The EU route" },
      { label: "Choosing a Nepal recruitment partner", slug: "how-to-choose-a-nepal-recruitment-partner-for-romania", body: "Questions to ask" },
      { label: "Nepal to Romania recruitment timeline", slug: "nepal-to-romania-recruitment-timeline", body: "Stage by stage" },
    ] },
  { slug: "slovenia", name: "Slovenia", eu: true, kit: { to: "/employers/hire-in/slovenia/kit", label: "Slovenia employer kit", body: "Route, permit steps, documents and a PDF to share" }, intro: "Slovenian employers can hire from inside the EU, including Bulgaria, or from Nepal. We source and screen the workers, prepare the documents and plan the route with you.",
    guides: [
      { label: "How to hire Nepali workers for Slovenia", slug: "how-to-hire-nepali-workers-for-slovenia", body: "The employer guide" },
      { label: "Cost of hiring in Slovenia", slug: "cost-of-hiring-nepali-workers-in-slovenia", body: "What to budget for" },
      { label: "Documents checklist for Slovenia", slug: "documents-checklist-hiring-nepali-workers-slovenia", body: "Employer edition" },
      { label: "Hire Bulgarian workers in Slovenia", slug: "hire-bulgarian-workers-slovenia", body: "The EU route" },
      { label: "Choosing a Nepal recruitment partner", slug: "how-to-choose-a-nepal-recruitment-partner-for-slovenia", body: "Questions to ask" },
    ] },
  { slug: "cyprus", name: "Cyprus", intro: "Cypriot employers face shortages in hospitality, construction and cleaning. Third-country hiring is possible, and we source, vet and prepare Nepali workers for those roles.",
    roles: [
      { icon: "utensils", title: "Hospitality", body: "Hotels, restaurants and tourism staff." },
      { icon: "hardhat", title: "Construction", body: "Site and trades labour." },
      { icon: "sparkles", title: "Cleaning and support", body: "Cleaning and support staff." },
    ],
    guides: [
      { label: "Hiring non-EU workers for Cyprus", slug: "cyprus-labor-shortage-hiring-non-eu-workers-nepal-guide", body: "The employer guide" },
      { label: "Hospitality staff for Cyprus", slug: "cyprus-hospitality-labor-shortage-nepal-staff", body: "Hotels and restaurants" },
      { label: "Construction workers for Cyprus", slug: "cyprus-construction-labor-shortage-nepal-workers", body: "Sites and trades" },
      { label: "Cleaning and support staff for Cyprus", slug: "cyprus-cleaning-support-staff-shortage-nepal-workers", body: "Cleaning and support" },
    ] },
  { slug: "maldives", name: "Maldives", intro: "Maldivian employers recruit workers from Nepal. We source and screen the workers and prepare the documents so that your permit applications are complete.",
    guides: [
      { label: "How to hire Nepali workers for the Maldives", slug: "how-to-hire-nepali-workers-for-maldives", body: "The employer guide" },
      { label: "Cost of hiring in the Maldives", slug: "cost-of-hiring-nepali-workers-in-maldives", body: "What to budget for" },
      { label: "Documents checklist for the Maldives", slug: "documents-checklist-hiring-nepali-workers-maldives", body: "Employer edition" },
    ] },
  { slug: "turkey", name: "Turkey (Türkiye)", intro: "Turkish employers hire foreign workers under a work permit system run by the Ministry of Labour. We source and screen workers in Nepal, prepare the documents and plan the route with you, including a first check of your company against the Ministry's employment and financial tests.",
    roles: [
      { icon: "factory", title: "Manufacturing", body: "Production and warehouse operators." },
      { icon: "utensils", title: "Hospitality and tourism", body: "Kitchen, service and housekeeping staff." },
    ],
    guides: [
      { label: "How to hire Nepali workers for Turkey", slug: "how-to-hire-nepali-workers-for-turkey", body: "The employer guide" },
      { label: "Cost of hiring in Turkey", slug: "cost-of-hiring-nepali-workers-in-turkey", body: "What to budget for" },
      { label: "Documents checklist for Turkey", slug: "documents-checklist-hiring-nepali-workers-turkey", body: "Employer edition" },
    ] },
  { slug: "mauritius", name: "Mauritius", intro: "Employers in Mauritius recruit workers from Nepal. We source and screen the workers, prepare the documents and coordinate arrival.",
    guides: [
      { label: "How to hire Nepali workers for Mauritius", slug: "how-to-hire-nepali-workers-for-mauritius", body: "The employer guide" },
      { label: "Cost of hiring in Mauritius", slug: "cost-of-hiring-nepali-workers-in-mauritius", body: "What to budget for" },
      { label: "Documents checklist for Mauritius", slug: "documents-checklist-hiring-nepali-workers-mauritius", body: "Employer edition" },
      { label: "Choosing a Nepal recruitment partner", slug: "how-to-choose-a-nepal-recruitment-partner-for-mauritius", body: "Questions to ask" },
    ] },
];

const STEPS: PageSpec["timeline"] = {
  title: "How a placement runs",
  lead: "The same path for every country, so you always know what happens next.",
  steps: [
    { title: "Brief", body: "You tell us the role, number of workers, start date, pay and housing.", icon: "clipboard" },
    { title: "Sourcing", body: "We search Nepal and EU countries, in line with applicable immigration and labour rules." },
    { title: "Screening", body: "Candidates are interviewed and their qualifications and documents are checked." },
    { title: "Shortlist and video demonstrations", body: "You receive complete candidate files and short videos that show real skills before you commit." },
    { title: "Interviews", body: "Your team interviews the shortlist. We arrange the schedule and interpreters." },
    { title: "Documentation", body: "Contracts, permits and visas are prepared, and personal documents are attested." },
    { title: "Arrival and onboarding", body: "We coordinate travel and help your new colleagues settle into the job." },
  ],
};

const build = (c: Cfg): PageSpec => ({
  seo: { title: `Hire Workers for ${c.name} | Nepal and EU Recruitment | Recruitly Group`, description: `Employers in ${c.name}: hire screened workers from Nepal${c.eu ? " and from inside the EU" : ""} with complete candidate files and video skill demonstrations. Placement is free for workers. Send your brief to Recruitly Group.` },
  hero: { eyebrow: `Hiring for ${c.name}`, title: `Hire workers for ${c.name}`, lead: c.intro, primary: { label: "Send your brief", to: `/employers/hire-in/${c.slug}#hiring-brief` }, secondary: BOOK, journey: { title: "How it runs", steps: ["Brief", "Source and screen", "Shortlist and videos", "Interviews", "Documents", "Arrival"] } },
  notice: { tone: "info", title: "Rules differ by country and role", body: `Permit rules, occupation lists and costs change. We explain the current route for your role in ${c.name} before you commit, and you remain responsible for your own employment and immigration filings. Placement is free for workers.` },
  features: { title: c.roles ? `Roles employers ask us for in ${c.name}` : "Sectors we recruit for", cols: 3, items: c.roles ?? GENERIC_SECTORS },
  timeline: STEPS,
  checklists: { title: "Read before you plan", lead: `Our guides for ${c.name} go into the detail.`, groups: [{ title: "Employer guides", items: c.guides.map((g) => ({ label: g.label, body: g.body, to: `/blog/${g.slug}` })) }] },
  hiringForm: { title: `Tell us what you need for ${c.name}`, lead: "Share the role, numbers and start date. We reply with a plan." },
  faqs: { title: `Hiring for ${c.name}: common questions`, items: [
    { q: "Do workers pay a placement fee?", a: "No. Placement is free for workers." },
    { q: "Where do the workers come from?", a: `Mainly Nepal${c.eu ? ", and from inside the EU including Bulgaria where that suits the role" : ""}. We tell you which route fits your roles.` },
    { q: "What do I receive in a shortlist?", a: "A complete candidate file and a short video demonstration of skills, so you see real ability before the interview." },
    { q: "Who handles permits and visas?", a: `We prepare documents and coordinate. The permit application itself follows the rules of ${c.name} and is filed by the parties the law requires.` },
  ] },
  ...(c.kit ? { closing: { title: `The ${c.name} employer kit`, body: "A long guide for employers: which route fits your role, the permit steps, the trades with a faster route, documents, mistakes to avoid and a PDF you can share inside your company.", primary: { label: "Open the employer kit", to: c.kit.to } } } : {}),
  related: { title: `Guides for ${c.name}`, items: (c.kit ? [{ label: c.kit.label, body: c.kit.body, to: c.kit.to }, ...(c.slug === "slovenia" ? [{ label: "Free employer documents tool", body: "Contract draft, worker authorisation and card signature sheet", to: "/employers/hire-in/slovenia/documents" }] : [])] : []).concat(c.guides.map((g) => ({ label: g.label, body: g.body, to: `/blog/${g.slug}` })).concat([{ label: "All countries", body: "Hiring pages for every country", to: "/employers/hire-in" }])) },
  employerCta: true,
});

export const COUNTRY_HIRING_SLUGS = CFG.map((c) => ({ slug: c.slug, name: c.name }));

export const COUNTRY_HIRING_PAGES: Record<string, PageSpec> = {
  ...Object.fromEntries(CFG.map((c) => [`hire-in-${c.slug}`, build(c)])),
  "hire-in": {
    seo: { title: "Hire Workers by Country | Employer Hiring Pages | Recruitly Group", description: "Choose the country where you hire: Germany, Ireland, Bulgaria, Romania, Slovenia, Cyprus, Turkey, the Maldives or Mauritius. Screened workers from Nepal and the EU, free for workers." },
    hero: { eyebrow: "For employers", title: "Hire workers by country", lead: "Pick the country where your workers will be employed to see the roles, the route and the guides for it, then send your brief.", primary: { label: "Send your brief", to: "/employers/request-talent" }, secondary: BOOK },
    features: { title: "Choose your country", cols: 4, items: CFG.map((c) => ({ icon: "globe" as IconName, title: c.name, body: `Hire workers for ${c.name}. Open the page to see the guides and send a brief.` })) },
    related: { title: "Open a country page", items: CFG.map((c) => ({ label: `Hire workers for ${c.name}`, to: `/employers/hire-in/${c.slug}` })) },
    employerCta: true,
  },
};
