// New Zealand B2B pages (employers + recruitment agencies). Rendered by <ContentPage/>, same block system as Australia.
// Content rules: no statistics, fees, registration numbers, licences or guarantees that are not confirmed.
// Items that still need business/legal input are LEFT OUT (never published as "[TODO]" text).
// SEO titles/descriptions come from src/config/market-routes.json (also used by sitemap + prerender).
// Visa facts (AEWV three steps; median wage removed for AEWV on 10 March 2025; 2 years' experience or NZQCF level 4+) are from Immigration New Zealand.
import type { PageSpec } from "@/components/blocks/spec";
import { SITE } from "@/config/site";
import { metaFor } from "@/config/markets";

const GET_STARTED = { label: "Start a hiring enquiry", to: "/new-zealand/get-started" };
const BOOK = { label: "Book a 20-minute call", to: "/schedule-a-call" };
const seo = (path: string, schema?: object[]): PageSpec["seo"] => {
  const { title, description } = metaFor(path);
  return { title, description, schema };
};

const NOT_ADVICE: NonNullable<PageSpec["notice"]> = {
  tone: "info",
  title: "What we do and do not do",
  body: "Recruitly Group sources, pre-screens and presents candidates. We do not provide immigration advice or assistance. Employer accreditation, Job Checks and visa applications are handled by the employer and a licensed immigration adviser or New Zealand lawyer, or by your agency's licensed team.",
};

const PROCESS: NonNullable<PageSpec["timeline"]> = {
  title: "From brief to handover: how a sourcing project runs",
  lead: "The same path every time, so you always know the next step and who owns it.",
  steps: [
    { title: "Role intake", body: "You tell us the role, number of workers, location, pay range, start window and any registration or licensing needs.", icon: "clipboard" },
    { title: "Sourcing", body: "We search our Nepal, Bulgaria and EU pools for people who match the brief on experience, not just job title.", icon: "search" },
    { title: "Pre-screening", body: "Interviews, CV and reference checks, English-level check and a review of qualifications and trade evidence.", icon: "usercheck" },
    { title: "Shortlist with video demonstrations", body: "You receive complete candidate files and short videos of practical skills before you commit to interviews.", icon: "video" },
    { title: "Your interviews and decision", body: "Your team (or your client) interviews the shortlist. We arrange schedules and interpreters where needed.", icon: "handshake" },
    { title: "Handover to your immigration adviser", body: "Candidates move to your accredited-employer team or licensed immigration adviser for the Job Check and visa steps. We coordinate document readiness; we do not lodge applications.", icon: "scale" },
  ],
};

const SOURCING_RELATED = {
  title: "Explore our sourcing pools",
  items: [
    { label: "Skilled workers from Nepal", body: "Trade-experienced candidates, managed from our Kathmandu team.", to: "/new-zealand/sourcing/nepal" },
    { label: "Skilled workers from Bulgaria", body: "EU-trained trades and technical staff, managed from Sofia.", to: "/new-zealand/sourcing/bulgaria" },
    { label: "Skilled workers from the EU", body: "Wider European talent for hard-to-fill roles.", to: "/new-zealand/sourcing/eu" },
    { label: "Work visa overview (AEWV)", body: "How sourcing fits with employer accreditation and the Job Check.", to: "/new-zealand/visa-pathways-overview" },
  ],
};

export const NEWZEALAND_PAGES: Record<string, PageSpec> = {
  hub: {
    seo: seo("/new-zealand", [{
      "@type": "Service", name: "Skilled workforce sourcing for New Zealand employers and agencies",
      serviceType: "International recruitment and candidate sourcing",
      provider: { "@type": "EmploymentAgency", name: SITE.name, url: SITE.url },
      areaServed: { "@type": "Country", name: "New Zealand" },
      audience: { "@type": "BusinessAudience", audienceType: "New Zealand employers and recruitment agencies" },
    }]),
    hero: {
      eyebrow: "New Zealand · Employers and recruitment agencies",
      title: "Hire skilled workers for New Zealand, sourced from Nepal, Bulgaria and the EU",
      lead: "We source, pre-screen and pipeline vetted skilled candidates for New Zealand employers and recruitment agencies, so you can fill shortages without running an offshore search yourself.",
      primary: GET_STARTED, secondary: BOOK,
      journey: { title: "Your sourcing pipeline", steps: ["Role intake", "Sourcing", "Pre-screening", "Shortlist + video", "Your interviews", "Handover to your adviser"] },
    },
    notice: NOT_ADVICE,
    features: { title: "Built for B2B hiring, not job-board volume", cols: 3, items: [
      { icon: "usercheck", title: "Vetted, not just collected", body: "Every shortlisted candidate has been interviewed, checked and documented before you see the file." },
      { icon: "video", title: "Skills you can see", body: "Short practical-skills videos let you judge trade ability before interviews." },
      { icon: "globe", title: "Three sourcing pools", body: "Nepal, Bulgaria and the wider EU, with local teams in Kathmandu and Sofia." },
      { icon: "handshake", title: "Direct employers or agencies", body: "Hire for your own business, or use us as a pipeline behind your agency brand." },
      { icon: "scale", title: "Compliance stays with the right party", body: "Accreditation, Job Checks and visas sit with the employer and a licensed adviser. We never present ourselves as immigration advisers." },
      { icon: "clock", title: "Clear timelines", body: "A defined process from intake to handover, with updates at each stage." },
    ] },
    timeline: PROCESS,
    comparison: {
      title: "Which route is right for you?", columns: ["Direct employer", "Recruitment agency"], highlight: 0,
      rows: [
        { label: "You hire for", cells: ["Your own business", "Your clients"] },
        { label: "Branding", cells: ["Recruitly Group", "White-label available"] },
        { label: "We deliver", cells: ["Shortlisted, screened candidates", "Pre-vetted CVs and candidate pipelines"] },
        { label: "Visa and compliance", cells: ["Your accredited-employer team / immigration adviser", "Your licensed team"] },
      ],
    },
    related: { title: "Go deeper", items: [
      { label: "Skilled trades recruitment", body: "Electricians, plumbers, builders, welders, mechanics, chefs and more.", to: "/specializations/skilled-trades-new-zealand" },
      { label: "For direct employers", body: "Role intake, timelines and hiring steps.", to: "/new-zealand/for-employers" },
      { label: "For recruitment agencies", body: "Offshore sourcing and pipelining partner model.", to: "/new-zealand/for-recruitment-agencies" },
      { label: "Nepal · Bulgaria · EU sourcing", body: "Compare the three pools.", to: "/new-zealand/sourcing" },
      { label: "Work visa overview (AEWV)", body: "Accreditation, Job Check and visa explained at a high level.", to: "/new-zealand/visa-pathways-overview" },
      { label: "Hiring enquiry form", body: "Tell us the roles and timeframe.", to: "/new-zealand/get-started" },
    ] },
    faqs: { title: "Questions from New Zealand employers and agencies", items: [
      { q: "Do you provide visa or immigration advice?", a: "No. We are a recruitment and sourcing business. Employer accreditation, Job Checks and visa applications are handled by the employer and their licensed immigration adviser or New Zealand lawyer, or by your agency's licensed team." },
      { q: "Which countries do you source from?", a: "Nepal, Bulgaria and the wider European Union. Each pool has its own page with candidate strengths and workflow." },
      { q: "Can you work behind our agency brand?", a: "Yes. Our agency partner model supports white-label candidate pipelining for New Zealand recruitment and labour-hire agencies." },
      { q: "What trades and roles do you cover?", a: "Construction and building trades, electrical and plumbing, welding and fabrication, automotive and diesel mechanics, hospitality kitchens, farm and dairy roles, plus machinery operators. See our skilled trades page." },
      { q: "How do I start?", a: "Send a hiring enquiry with your roles, volumes and timeframe. We reply with a sourcing plan and next steps." },
    ] },
    closing: { title: "Tell us what you need to fill", body: "Share the roles, numbers and timeframe. We will reply with a clear plan.", primary: GET_STARTED },
  },

  trades: {
    seo: seo("/specializations/skilled-trades-new-zealand", [{
      "@type": "Service", name: "Skilled trades recruitment for New Zealand employers and agencies",
      serviceType: "Skilled trades recruitment and candidate sourcing",
      provider: { "@type": "EmploymentAgency", name: SITE.name, url: SITE.url },
      areaServed: { "@type": "Country", name: "New Zealand" },
    }]),
    hero: {
      eyebrow: "Skilled trades · New Zealand",
      title: "Skilled trades recruitment for New Zealand employers and agencies",
      lead: "Electricians, plumbers, builders, welders, mechanics, chefs and more: sourced from Nepal, Bulgaria and the EU, pre-screened to your brief and shown to you on video before you interview.",
      primary: GET_STARTED, secondary: BOOK,
      journey: { title: "Trade hiring pipeline", steps: ["Trade brief", "Sourcing", "Trade-skills screening", "Skills videos", "Your interviews", "Handover"] },
    },
    notice: NOT_ADVICE,
    features: { title: "Trades and sectors we recruit for", cols: 3, items: [
      { icon: "hardhat", title: "Construction and building", body: "Carpenters and builders, concreters, formworkers, scaffolders and general building trades. Restricted building work in New Zealand requires licensed building practitioners." },
      { icon: "zap", title: "Electrical", body: "Electricians and electrical support. Electrical work in New Zealand requires registration." },
      { icon: "wrench", title: "Plumbing and gasfitting", body: "Plumbers, gasfitters and drainlayers. These trades are regulated and need New Zealand registration." },
      { icon: "factory", title: "Welding and fabrication", body: "Welders, fabricators and metal trades for workshops and sites." },
      { icon: "truck", title: "Automotive, diesel and machinery", body: "Light and heavy vehicle mechanics, diesel fitters and machinery operators." },
      { icon: "utensils", title: "Hospitality and commercial kitchens", body: "Chefs, cooks and kitchen staff for hotels, restaurants and catering." },
    ] },
    checklists: { title: "How we check trade candidates", lead: "Trade ability is hard to judge from a CV, so we collect evidence you can review.", groups: [
      { title: "Evidence in every shortlist file", items: ["Verified work history and references", "Qualifications and certificates reviewed", "Practical-skills video demonstration", "Working-English check", "Document-readiness status"] },
      { title: "Things we flag early", items: ["Regulated trades that need New Zealand registration or licensing (electrical, plumbing, gasfitting, restricted building work)", "Whether the candidate has the experience or qualification level the visa route asks for", "Site tickets and safety training the employer will arrange", "Mismatches between job title and actual experience"] },
    ] },
    comparison: { title: "Candidate readiness by sourcing pool", lead: "A general guide. Every candidate is assessed individually.", columns: ["Nepal", "Bulgaria", "EU (wider)"], rows: [
      { label: "Typical trade focus", cells: ["Construction, welding, hospitality, industrial", "Technical, automotive, welding, engineering support", "Niche and higher-spec trades"] },
      { label: "Screening by", cells: ["Kathmandu team", "Sofia team", "Sofia team"] },
      { label: "Evidence provided", cells: ["Files + skills video", "Files + skills video", "Files + skills video"] },
    ] },
    timeline: PROCESS,
    related: { title: "Continue exploring", items: [
      { label: "For direct employers", body: "Role intake and hiring steps.", to: "/new-zealand/for-employers" },
      { label: "For recruitment agencies", body: "Partner model and white-label pipeline.", to: "/new-zealand/for-recruitment-agencies" },
      { label: "Nepal · Bulgaria · EU", body: "Compare sourcing pools.", to: "/new-zealand/sourcing" },
      { label: "Work visa overview (AEWV)", body: "Accreditation, Job Check and visa at a glance.", to: "/new-zealand/visa-pathways-overview" },
      { label: "Construction recruitment", to: "/industries/construction" },
      { label: "New Zealand hub", to: "/new-zealand" },
    ] },
    faqs: { title: "Skilled trades recruitment: common questions", items: [
      { q: "Which trades do you recruit for New Zealand?", a: "Construction and building trades, electrical, plumbing and gasfitting, welding and fabrication, automotive and diesel mechanics, hospitality kitchens and machinery operators. Send us your brief if your trade is not listed." },
      { q: "How do you assess trade skills from overseas?", a: "We review work history, qualifications and references, run an interview and English check, and collect a practical-skills video. Your team then interviews the shortlist." },
      { q: "Do tradespeople need New Zealand registration?", a: "Regulated trades such as electrical, plumbing, gasfitting and restricted building work require New Zealand registration or licensing. We flag this at intake so you can plan for it." },
      { q: "Do you handle the visa?", a: "No. Employer accreditation, Job Checks and visa steps are handled by the employer and their licensed immigration adviser or New Zealand lawyer." },
    ] },
    closing: { title: "Tell us which trades you need", body: "Share the trades, numbers and start window. We will reply with a sourcing plan.", primary: GET_STARTED },
  },

  employers: {
    seo: seo("/new-zealand/for-employers"),
    hero: {
      eyebrow: "For New Zealand employers",
      title: "Hire overseas skilled workers for your New Zealand business",
      lead: "If local recruitment has not filled the role, we source, pre-screen and shortlist skilled candidates from Nepal, Bulgaria and the EU, then hand over to your accreditation team or immigration adviser.",
      primary: { label: "Start a hiring enquiry", to: "/new-zealand/get-started?type=employer" }, secondary: BOOK,
    },
    notice: NOT_ADVICE,
    intro: { title: "A structured way to hire offshore", paragraphs: [
      "Many New Zealand businesses know the roles they cannot fill, but not where to find qualified people overseas or how to judge them from a distance. We run that search and screening for you.",
      "You stay in control of the decision. We present complete candidate files and practical-skills videos, arrange your interviews, and prepare candidates and documents for the next stage with your immigration adviser.",
    ], aside: { title: "Good fit if you…", items: ["Have roles open that local hiring has not filled", "Want vetted candidates, not a pile of CVs", "Are accredited, or plan to apply for employer accreditation", "Prefer one partner for sourcing and screening"] } },
    timeline: PROCESS,
    features: { title: "What you get with direct employer hiring", cols: 3, items: [
      { icon: "file", title: "Complete candidate files", body: "Experience, qualifications, references and document status in one place." },
      { icon: "video", title: "Practical skills videos", body: "See the work before you decide to interview." },
      { icon: "languages", title: "English check", body: "We assess working English so you know what to expect on site." },
      { icon: "badge", title: "Registration awareness", body: "We flag regulated occupations (for example electrical and plumbing) that need New Zealand registration." },
      { icon: "clock", title: "Timeline clarity", body: "We tell you what is realistic for your start window, including steps that sit with your immigration adviser." },
      { icon: "support", title: "One point of contact", body: "A named coordinator from brief to handover." },
    ] },
    checklists: { title: "What to have ready for your intake", groups: [
      { title: "About the role", items: ["Title, duties and required experience", "Pay range and hours (full-time, at least 30 hours a week for the work visa)", "Work location and start window", "Number of workers needed"] },
      { title: "About your business", items: ["Accreditation status (accredited, applying, not yet)", "Immigration adviser or lawyer details, if appointed", "Any registration or ticket requirements", "Accommodation or relocation support you can offer"] },
    ] },
    related: SOURCING_RELATED,
    faqs: { items: [
      { q: "Do I need to be an accredited employer first?", a: "To employ someone on an Accredited Employer Work Visa you need Immigration New Zealand accreditation and an approved Job Check for the role. We can begin the search while you confirm your accreditation position with your adviser." },
      { q: "Who talks to the candidates about visas?", a: "Your licensed immigration adviser or New Zealand lawyer. We make sure candidates understand the process and have their documents ready, but we do not give immigration advice." },
      { q: "How long does it take?", a: "It depends on the role, volume and the pool. We give you a realistic plan after intake. Accreditation, Job Check and visa timing are set by Immigration New Zealand and your adviser." },
    ] },
    closing: { title: "Ready to scope your hiring?", body: "Send your roles and timeframe and we will reply with a sourcing plan.", primary: { label: "Start a hiring enquiry", to: "/new-zealand/get-started?type=employer" } },
  },

  agencies: {
    seo: seo("/new-zealand/for-recruitment-agencies"),
    hero: {
      eyebrow: "For New Zealand recruitment agencies",
      title: "A reliable offshore sourcing partner for New Zealand recruitment agencies",
      lead: "Add vetted candidates from Nepal, Bulgaria and the EU to your pipeline without building an offshore team. White-label friendly, with compliance staying with your licensed team.",
      primary: { label: "Become a partner", to: "/new-zealand/get-started?type=agency" }, secondary: BOOK,
    },
    notice: { tone: "info", title: "Licensing and compliance", body: "This model is for agencies that work with accredited employers and licensed immigration advisers. In New Zealand the work visa is tied to the employer's accreditation and an approved Job Check, so you remain responsible for your client contracts, any labour-hire accreditation your model requires, and visa-related advice. We supply candidates and document preparation only." },
    features: { title: "How the partner model works", cols: 3, items: [
      { icon: "layers", title: "Pre-vetted pipelines", body: "CVs that have been interviewed, reference-checked and reviewed against your client's brief." },
      { icon: "badge", title: "Trade and skills checks", body: "Qualification review and practical-skills videos for trade roles." },
      { icon: "handshake", title: "White-label option", body: "Present candidates under your brand. We stay in the background." },
      { icon: "file", title: "Document readiness", body: "Candidate files organised for your adviser to pick up without chasing." },
      { icon: "scale", title: "Your licensed team leads compliance", body: "We coordinate with your team and never position ourselves as immigration advisers." },
      { icon: "gauge", title: "Capacity on demand", body: "Scale sourcing up for a client project and back down afterwards." },
    ] },
    timeline: { title: "Working with us, step by step", steps: [
      { title: "Partner intake", body: "Your agency, sectors and the roles you most often struggle to fill.", icon: "clipboard" },
      { title: "Client brief", body: "You send a live client brief. We confirm feasibility and the best pool.", icon: "target" },
      { title: "Sourcing and vetting", body: "Pipeline built and screened to the brief.", icon: "search" },
      { title: "Candidate pack", body: "Files and skills videos in a format you can forward to your client.", icon: "file" },
      { title: "Client interviews", body: "We schedule and support, under your brand if you prefer.", icon: "video" },
      { title: "Handover", body: "Candidates move to your accredited-employer client and licensed adviser for the Job Check and visa steps.", icon: "handshake" },
    ] },
    comparison: { title: "Doing it in-house vs partnering", columns: ["Own offshore search", "With Recruitly Group"], highlight: 1, rows: [
      { label: "Local teams in source countries", cells: [false, true] },
      { label: "Practical-skills videos", cells: [false, true] },
      { label: "White-label presentation", cells: [false, true] },
      { label: "Scale up/down per project", cells: [false, true] },
      { label: "Compliance with your licensed team", cells: [true, true] },
    ] },
    related: SOURCING_RELATED,
    faqs: { items: [
      { q: "Will you contact our clients directly?", a: "Not without your agreement. In white-label mode we stay behind your brand." },
      { q: "Do you lodge visa applications?", a: "No. Job Checks and visa applications are lodged by the employer and the licensed immigration adviser or lawyer." },
      { q: "How do we get started?", a: "Send a partner enquiry with your sectors and a live client brief. We confirm feasibility and agree next steps." },
    ] },
    closing: { title: "Add a sourcing partner to your agency", body: "Tell us your sectors and a live brief. We will confirm feasibility and next steps.", primary: { label: "Become a partner", to: "/new-zealand/get-started?type=agency" } },
  },

  sourcing: {
    seo: seo("/new-zealand/sourcing"),
    hero: {
      eyebrow: "Sourcing pools",
      title: "Source skilled workers from Nepal, Bulgaria and the EU",
      lead: "Three candidate pools, each with local recruiters, a screening process and document preparation, so New Zealand employers and agencies can match the pool to the role.",
      primary: GET_STARTED, secondary: BOOK,
    },
    comparison: { title: "The three pools at a glance", lead: "Skills and English vary by person in every pool, so we test and verify rather than assume.", columns: ["Nepal", "Bulgaria", "EU (wider)"], rows: [
      { label: "Typical strengths", cells: ["Trade experience, strong work ethic, many with overseas work history", "EU-trained trades and technical staff", "Specialised and hard-to-fill roles"] },
      { label: "Managed from", cells: ["Kathmandu team", "Sofia team", "Sofia team with partner network"] },
      { label: "Best for", cells: ["Volume trades and hospitality", "Technical trades, engineering, automotive", "Niche skills, higher-spec roles"] },
    ] },
    related: { title: "Pool pages", items: [
      { label: "Nepal", to: "/new-zealand/sourcing/nepal" },
      { label: "Bulgaria", to: "/new-zealand/sourcing/bulgaria" },
      { label: "European Union", to: "/new-zealand/sourcing/eu" },
      { label: "Skilled trades recruitment", to: "/specializations/skilled-trades-new-zealand" },
    ] },
    faqs: { items: [
      { q: "How do you choose which pool to search?", a: "We start from the role, the required experience and your timeline. Often we search more than one pool and present the strongest shortlist." },
      { q: "How do you check English?", a: "We assess working English during screening. Where a formal English test is needed for a visa, that is arranged by the candidate with your adviser." },
    ] },
    closing: { title: "Not sure which pool fits?", body: "Share the role and we will recommend where to search.", primary: GET_STARTED },
  },

  nepal: {
    seo: seo("/new-zealand/sourcing/nepal"),
    hero: { eyebrow: "Sourcing pool · Nepal", title: "Skilled workers from Nepal for New Zealand employers", lead: "Trade-experienced candidates, screened and prepared by our Kathmandu team, then presented to you with full files and skills videos.", primary: GET_STARTED, secondary: { label: "All pools", to: "/new-zealand/sourcing" } },
    features: { title: "Why employers look at Nepal", cols: 3, items: [
      { icon: "hardhat", title: "Hands-on trade experience", body: "Many candidates have worked in construction, electrical, welding, hospitality and industrial roles, often including overseas." },
      { icon: "languages", title: "English-use in education", body: "English is widely used in Nepali education. We still assess each person's working English." },
      { icon: "users", title: "Local team on the ground", body: "Our Kathmandu team interviews and verifies in person." },
      { icon: "file", title: "Document preparation", body: "Qualifications, experience letters and identity documents organised early to reduce delays." },
      { icon: "award", title: "Experience and qualification evidence", body: "The work visa asks for relevant experience or a qualification at the right level. We help candidates gather that evidence for your adviser." },
      { icon: "badge", title: "Registration awareness", body: "Regulated trades need New Zealand registration; we flag this at intake." },
    ] },
    timeline: PROCESS, related: SOURCING_RELATED,
    faqs: { items: [
      { q: "What roles suit Nepal sourcing?", a: "Construction and building trades, welding, electrical support, hospitality and commercial kitchens, and industrial roles, depending on the brief." },
      { q: "Can you share candidate videos?", a: "Yes. Practical-skills videos are part of the shortlist for trade roles." },
    ] },
    closing: { title: "Hire from Nepal", body: "Send the role and timeframe for a sourcing plan.", primary: GET_STARTED },
  },
  bulgaria: {
    seo: seo("/new-zealand/sourcing/bulgaria"),
    hero: { eyebrow: "Sourcing pool · Bulgaria", title: "Skilled workers from Bulgaria for New Zealand employers", lead: "EU-trained tradespeople and technical staff, screened and prepared by our Sofia team.", primary: GET_STARTED, secondary: { label: "All pools", to: "/new-zealand/sourcing" } },
    features: { title: "Why employers look at Bulgaria", cols: 3, items: [
      { icon: "factory", title: "Technical and industrial skills", body: "Candidates with training and experience in welding, machining, automotive, electrical and construction." },
      { icon: "award", title: "EU qualifications", body: "Formal vocational and technical qualifications we can review and document." },
      { icon: "languages", title: "English varies by person", body: "We test working English during screening and report it plainly." },
      { icon: "users", title: "Sofia-based team", body: "Our Sofia team interviews and verifies candidates directly." },
      { icon: "file", title: "Document preparation", body: "Qualifications and experience records prepared for your adviser." },
      { icon: "badge", title: "Registration awareness", body: "We flag regulated occupations that need New Zealand registration." },
    ] },
    timeline: PROCESS, related: SOURCING_RELATED,
    faqs: { items: [
      { q: "What roles suit Bulgaria sourcing?", a: "Technical trades, engineering support, automotive and diesel mechanics, welding and fabrication, and hospitality roles, depending on the brief." },
    ] },
    closing: { title: "Hire from Bulgaria", body: "Send the role and timeframe for a sourcing plan.", primary: GET_STARTED },
  },
  eu: {
    seo: seo("/new-zealand/sourcing/eu"),
    hero: { eyebrow: "Sourcing pool · European Union", title: "Skilled workers from the EU for New Zealand employers", lead: "Access EU-based candidates for specialised and hard-to-fill roles, with the same screening and handover process as our other pools.", primary: GET_STARTED, secondary: { label: "All pools", to: "/new-zealand/sourcing" } },
    features: { title: "When the wider EU makes sense", cols: 3, items: [
      { icon: "compass", title: "Niche skills", body: "When a role needs a specific qualification or experience that is thin elsewhere." },
      { icon: "award", title: "Qualification review", body: "We review and document EU qualifications and experience." },
      { icon: "usercheck", title: "Same vetting standard", body: "Interview, reference checks, English check and skills evidence for every shortlisted candidate." },
      { icon: "file", title: "Document readiness", body: "Files prepared for your adviser." },
      { icon: "badge", title: "Registration awareness", body: "We flag regulated occupations at intake." },
    ] },
    timeline: PROCESS, related: SOURCING_RELATED,
    faqs: { items: [
      { q: "Which EU countries do you cover?", a: "Tell us your brief and we will confirm feasibility for the countries and skills you need." },
    ] },
    closing: { title: "Hire from the EU", body: "Send the role and timeframe for a sourcing plan.", primary: GET_STARTED },
  },

  visa: {
    seo: seo("/new-zealand/visa-pathways-overview", [{
      "@type": "Article", headline: "New Zealand Accredited Employer Work Visa: an overview for employers",
      author: { "@type": "Organization", name: SITE.name }, publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    }]),
    hero: { eyebrow: "Work visa · General information", title: "New Zealand Accredited Employer Work Visa (AEWV): an overview for employers and agencies", lead: "A plain-English overview of how sourcing fits alongside employer accreditation, the Job Check and the visa, not what any individual should do.", primary: GET_STARTED, secondary: BOOK },
    notice: { tone: "warning", title: "General information only, not immigration advice", body: "Recruitly Group is not a licensed immigration adviser and does not provide immigration advice or assistance. Rules, occupation lists, wage settings and fees change regularly. Confirm current requirements with Immigration New Zealand (immigration.govt.nz) and a licensed immigration adviser or New Zealand lawyer." },
    features: { title: "The three AEWV steps", cols: 3, items: [
      { icon: "building", title: "1. Employer accreditation", body: "The employer is accredited by Immigration New Zealand. Accreditation types include standard, high-volume and labour hire." },
      { icon: "clipboard", title: "2. Job Check", body: "The employer shows the job is genuine and pays at least the New Zealand market rate for the role. Immigration New Zealand removed the median-wage requirement for AEWV jobs on 10 March 2025." },
      { icon: "plane", title: "3. Worker visa", body: "The migrant applies with a full-time job offer (at least 30 hours a week) and either 2 years of relevant experience or a qualification at level 4 or higher on the New Zealand Qualifications and Credentials Framework." },
    ] },
    timeline: { title: "Where sourcing fits in an accredited-employer hire", lead: "A simplified view. Your adviser will set the actual steps for your case.", steps: [
      { title: "Role defined", body: "The employer decides the role, pay and whether it fits the Job Check requirements, with their adviser.", icon: "clipboard" },
      { title: "Accreditation position confirmed", body: "The employer confirms or obtains accreditation and arranges the Job Check.", icon: "building", tag: "Employer + adviser" },
      { title: "Candidate sourced and screened", body: "We source, pre-screen and shortlist candidates against the role.", icon: "search", tag: "Recruitly Group" },
      { title: "Evidence and document preparation", body: "Candidates gather experience and qualification evidence and any registration needed. Documents are organised for the adviser.", icon: "file", tag: "Candidate + adviser" },
      { title: "Visa application", body: "Handled by the candidate with the licensed immigration adviser or lawyer.", icon: "scale", tag: "Licensed professional" },
    ] },
    related: { title: "Related pages", items: [
      { label: "For direct employers", to: "/new-zealand/for-employers" },
      { label: "For recruitment agencies", to: "/new-zealand/for-recruitment-agencies" },
      { label: "Sourcing pools", to: "/new-zealand/sourcing" },
      { label: "Skilled trades recruitment", to: "/specializations/skilled-trades-new-zealand" },
    ] },
    faqs: { items: [
      { q: "Do you lodge accreditation, Job Check or visa applications?", a: "No. Those are handled by the employer and their licensed immigration adviser or New Zealand lawyer." },
      { q: "Can you tell me which visa a candidate qualifies for?", a: "No. That is immigration advice, which only a licensed adviser or New Zealand lawyer can give. We can explain the process at a general level." },
      { q: "Does the median wage apply to AEWV jobs?", a: "Immigration New Zealand removed the median-wage requirement for AEWV jobs from 10 March 2025; employers must pay the market rate for the role. The immigration median wage can still matter for other things such as partner visas and residence. Check the current settings with Immigration New Zealand." },
      { q: "Is there an English requirement?", a: "Published guides report that English-language requirements were extended to skill level 3 jobs from 1 June 2026. Confirm what applies to your role with Immigration New Zealand or your adviser." },
      { q: "What are the current fees?", a: "Accreditation, Job Check and visa fees are set by Immigration New Zealand and change, so we do not publish figures here." },
    ] },
    closing: { title: "Planning an accredited-employer hire?", body: "Tell us the roles and timeframe and we will plan the sourcing side to fit your adviser's workflow.", primary: GET_STARTED },
  },
};
