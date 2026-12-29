// Copy for the New Zealand employer hub (conversion-focused). No statistics, fees or guarantees beyond what src/data/nzFacts.ts supplies.
export const NZ_HIRING_TYPES = [
  { value: "permanent", label: "Permanent" },
  { value: "contract", label: "Contract / temp" },
  { value: "project", label: "Bulk / project hiring" },
  { value: "aewv", label: "International / AEWV" },
] as const;

export const NZ_SECTORS = [
  { id: "construction", name: "Construction & trades", icon: "hardhat", note: "Electrical, plumbing and gasfitting, and restricted building work need New Zealand registration or licensing; we flag this at intake.",
    roles: ["Carpenter / builder", "Concreter", "Scaffolder", "Roofer", "Painter / plasterer", "Electrician", "Plumber / gasfitter", "Civil / site labourer"] },
  { id: "logistics", name: "Logistics & commercial drivers", icon: "truck", note: "Drivers need the right New Zealand licence class for the vehicle.",
    roles: ["Truck driver (Class 2, 4 and 5)", "Courier / delivery driver", "Forklift operator", "Warehouse / distribution", "Machinery operator"] },
  { id: "healthcare", name: "Healthcare & aged care", icon: "stethoscope", note: "Nurses and other regulated health roles need New Zealand professional registration.",
    roles: ["Caregiver / support worker", "Healthcare assistant", "Aged care assistant", "Kitchen and care-home support"] },
  { id: "hospitality", name: "Hospitality & tourism", icon: "utensils", note: "",
    roles: ["Chef / cook", "Kitchen hand", "Barista", "Housekeeping / room attendant", "Food and beverage attendant"] },
  { id: "manufacturing", name: "Manufacturing & engineering", icon: "factory", note: "",
    roles: ["Welder / fabricator", "CNC machinist", "Fitter-turner", "Diesel / auto mechanic", "Maintenance technician", "Production operator"] },
  { id: "agri", name: "Agriculture, dairy & horticulture", icon: "wheat", note: "",
    roles: ["Dairy farm assistant", "Farm hand / stock", "Orchard and vineyard worker", "Packhouse operator"] },
  { id: "beauty", name: "Beauty & nail services", icon: "sparkles", note: "Beauty therapists and nail technicians are skill level 4 roles for visa purposes.",
    roles: ["Nail technician", "Beauty therapist", "Spa therapist"] },
  { id: "corporate", name: "IT & corporate support", icon: "usercheck", note: "",
    roles: ["IT support", "Software developer", "Accounts / bookkeeping", "Administration / customer support"] },
] as const;

export const NZ_REGIONS = [
  "Auckland", "Wellington", "Canterbury (Christchurch)", "Waikato", "Bay of Plenty", "Otago", "Northland", "Manawatū-Whanganui", "Taranaki",
  "Hawke's Bay", "Nelson / Tasman / Marlborough", "Southland", "Other / multiple regions",
] as const;

export const NZ_URGENCY = ["Immediate", "Within 30 days", "1–3 months", "Planning ahead"] as const;

export const NZ_STEPS = [
  { title: "Vacancy brief and workforce consultation", body: "You tell us the role, numbers, location, pay range and start window. We confirm feasibility and the best sourcing pool.", icon: "clipboard" },
  { title: "Targeted sourcing and practical vetting", body: "We search our Nepal, Bulgaria and EU pools and screen on experience, practical skills, English and qualifications.", icon: "search" },
  { title: "Shortlist and video / in-person interviews", body: "You receive complete candidate files and practical-skills videos, then interview the people you want to meet.", icon: "video" },
  { title: "Offer, visa readiness and mobilisation", body: "Your accreditation team or licensed adviser handles the Job Check and visa. We prepare candidate documents and coordinate travel and arrival.", icon: "scale" },
  { title: "Post-placement support and guarantee", body: "We stay in touch through settling in, with a replacement guarantee if the placement does not work out in the first 90 days.", icon: "badge" },
] as const;

export const NZ_MODELS = [
  { icon: "badge", title: "Permanent placement", body: "A skilled worker hired into a permanent role in your business. Best for ongoing vacancies in trades and technical roles." },
  { icon: "layers", title: "Volume / project recruitment", body: "Multiple workers for a project, seasonal peak or new site, sourced and screened as one pipeline with a single coordinator." },
  { icon: "clock", title: "Contract staffing", body: "Skilled workers for a defined contract period. Tell us the term and we confirm what is feasible." },
] as const;

export const NZ_FAQS = [
  { q: "How fast can you supply shortlisted candidates?", a: "It depends on the role, the number of workers and the pool. After your brief we tell you a realistic timeline for the first shortlist, and we update you at each stage. Visa and accreditation timing is set by Immigration New Zealand and your adviser, not by us." },
  { q: "Do we need AEWV accreditation before contacting you?", a: "No. You can submit a vacancy and start the sourcing conversation first. To employ someone on an Accredited Employer Work Visa you need Immigration New Zealand accreditation and an approved Job Check, so we help you plan around that with your adviser." },
  { q: "How do you verify trade skills and qualifications?", a: "We review work history, references and certificates, run an interview and a working-English check, and collect a practical-skills video for trade roles. For regulated trades we flag the New Zealand registration or licensing that applies." },
  { q: "How do your recruitment fees and replacement guarantees work?", a: "Fees depend on the engagement model and the role, and we confirm them in writing after your brief and before any commitment. Submitting a vacancy carries no obligation. Our replacement guarantee covers the first 90 days after placement, and the full conditions are set out in your service agreement." },
  { q: "What happens if a candidate does not work out during probation?", a: "Tell us as soon as there is a concern. Within the guarantee period and under the terms of your service agreement, we work with you to source a replacement. We also help where we can with early check-ins during settling in." },
  { q: "Do you handle the visa for us?", a: "No. We are not licensed immigration advisers. Employer accreditation, Job Checks and visa applications are handled by you and your licensed immigration adviser or New Zealand lawyer. We prepare candidates and their documents and coordinate with your adviser." },
  { q: "Which roles and sectors do you cover?", a: "Construction and trades, logistics and commercial drivers, healthcare and aged care, hospitality, beauty and nail services, manufacturing and engineering, agriculture and horticulture, and IT and corporate support. Send us the role if yours is not listed." },
] as const;

/** Content of the unlocked guide. Verified general process points only; wage benchmarks are deliberately not included. */
export const NZ_GUIDE = {
  title: "New Zealand Employer Hiring & AEWV Readiness Checklist",
  intro: "A practical checklist for New Zealand employers considering skilled workers from overseas. General information, not immigration advice: confirm current rules with Immigration New Zealand (immigration.govt.nz) and a licensed immigration adviser or New Zealand lawyer.",
  groups: [
    { title: "1. Employer position", items: ["Are you an accredited employer, applying, or not yet started? (Standard, high-volume and labour hire accreditation types exist.)", "Is the role genuine, full-time (at least 30 hours a week) and paid at least the New Zealand market rate for the role?", "Do you have, or will you appoint, a licensed immigration adviser or New Zealand lawyer?"] },
    { title: "2. The role and the worker", items: ["Written position description: duties, hours, pay, location, start window.", "Experience the work needs: AEWV candidates generally need around 2 years' relevant experience or a qualification at level 4 or higher on the New Zealand Qualifications and Credentials Framework.", "Is the occupation regulated in New Zealand (electrical, plumbing, gasfitting, restricted building work, nursing)? If so, plan for registration or licensing.", "Working-English expectations for the role and site safety."] },
    { title: "3. Candidate documents to prepare", items: ["Passport and identity documents", "Qualification certificates and transcripts", "Experience letters and references", "Police certificates and health information as Immigration New Zealand requires (your adviser will confirm exactly what)", "Practical-skills evidence for trades, such as a short work video"] },
    { title: "4. Planning the timeline", items: ["Accreditation and Job Check timing are set by Immigration New Zealand; build that into your start date.", "Allow time for document gathering, interviews and offer acceptance.", "Agree who coordinates with the adviser and the candidate at each step."] },
    { title: "5. Arrival and onboarding", items: ["Accommodation for the first weeks and transport from the airport", "IRD number and bank account support", "Site induction, safety training and any tickets or licences you will arrange", "A named buddy or supervisor and a 30/60/90-day check-in plan"] },
  ],
} as const;
