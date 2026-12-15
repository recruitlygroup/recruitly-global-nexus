// Pathway pages: Cyprus, Australia, Japan, India. These explain the official visa route and rules only.
// We hold no confirmed host list, allowance or intake dates for them, so those are marked "To be confirmed".
import type { InternCountry } from "./internCountries";

const TBC = "To be confirmed";

const pathwayProcess = [
  { t: "Check eligibility", b: "Message a counsellor with your course, year and experience. We check them against the visa route and the partner's conditions." },
  { t: "Host match", b: "When a confirmed host is available for your field, we put you forward for interview. Until then we take enquiries only." },
  { t: "Offer and costs in writing", b: "You receive the written offer, the pay terms and every cost before you commit." },
  { t: "Visa and travel", b: "We guide the visa file and travel. The immigration authority decides the visa, and we do not promise approval." },
];

const base = { status: "enquire" as const, statusLabel: "Enquire", heroNote: "Zero placement fee to students", lastReviewed: "9 December 2026", videos: [], process: pathwayProcess };

export const INTERN_PATHWAYS: InternCountry[] = [
  /* ───────────────────────── Cyprus ───────────────────────── */
  {
    ...base,
    slug: "cyprus",
    name: "Cyprus",
    flag: "🇨🇾",
    card: {
      category: "European hospitality traineeship",
      summary: "Cyprus admits non-EU students and recent graduates for traineeships under an EU directive. Hosts and 2027 season dates are to be confirmed.",
      highlights: ["Open to current students and graduates of up to 2 years", "Host must cover subsistence and accommodation responsibility", "Hosts and intakes to be confirmed"],
    },
    eyebrow: "Pathway page · programme details in preparation",
    title: "Traineeship in Cyprus for hospitality students",
    subtitle: "Cyprus allows non-EU students and recent graduates to complete a training programme there. This page explains the route. We have no confirmed host list, allowance or season dates yet, so those are marked to be confirmed.",
    metaDescription: "Traineeship in Cyprus for non-EU students and graduates: who is eligible, the host's responsibilities, how the entry permit works and what is still to be confirmed.",
    overview: [
      "Cyprus applies EU Directive 2016/801 to training programmes longer than 90 days. A non-EU national who is studying for a higher education degree, or who graduated no more than two years ago, can be admitted for a traineeship.",
      "The application is made through the host and the Civil Registry and Migration Department, and it cannot be made from inside Cyprus on a tourist visa. We are preparing hotel placements for the 2027 season and will list them here only when they are confirmed.",
    ],
    keyFacts: [
      { label: "Who", value: "Students, or graduates of up to 2 years" },
      { label: "Route", value: "Trainee entry and residence permit (EU Directive 2016/801)" },
      { label: "Apply from", value: "Outside Cyprus, or on a valid residence permit" },
      { label: "Hosts and 2027 dates", value: TBC },
    ],
    terms: {
      heading: "Pay, duration and conditions",
      rows: [
        { label: "Duration", value: TBC, note: "The permit is for the length of the training programme. Seasonal hotel placements are planned, and the length is agreed with the host." },
        { label: "Allowance or wage", value: TBC, note: "Paid placements need the host to apply for permission to employ. Unpaid traineeships follow a separate permit procedure. We confirm which applies before you accept." },
        { label: "Accommodation and meals", value: TBC },
        { label: "Host employers", value: TBC },
        { label: "Season dates", value: TBC },
      ],
      footnote: "The host must show that it accepts responsibility for the trainee's subsistence and accommodation during the stay, and that the trainee has enough resources to cover training costs.",
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "A student enrolled in a higher education degree outside the EU, or a graduate of up to 2 years.",
        "A training agreement with a Cyprus host that sets out the programme.",
        "Proof of enough money for living costs, as the authorities require.",
        "Health insurance and a clean police record.",
        "Age, English level and partner conditions: " + TBC.toLowerCase() + ".",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "Training programmes longer than 90 days follow the EU trainee rules, which Cyprus transposed into national law.",
        "A traineeship application is submitted and examined either while you are outside Cyprus or while you hold a valid residence permit. It cannot be submitted if you are in Cyprus on a tourist or visitor visa.",
        "The host takes responsibility for your subsistence and accommodation during the stay.",
        "The Civil Registry and Migration Department decides every application. We prepare the file and do not promise approval.",
      ],
      footnote: "Permit fees and processing time: " + TBC.toLowerCase() + ". Check the Civil Registry and Migration Department for current figures.",
    },
    fees: [
      {
        heading: "Costs",
        intro: "Official costs are set by the authorities. Anything else is listed in writing before you accept an offer.",
        columns: ["Item", "Amount", "Status"],
        rows: [
          ["Visa or entry permit and residence permit", TBC, "Set by the Cyprus authorities"],
          ["Airfare, insurance and personal expenses", TBC, "Vary by traveller"],
        ],
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Proof of enrolment or graduation certificate", "Signed training agreement with the host", "Proof of sufficient funds", "Health insurance", "Police certificate", "Medical certificate if required"],
    },
    faqs: [
      { q: "Is there an open Cyprus placement I can join now?", a: "Not yet confirmed. We are preparing 2027 season hotel placements and will confirm hosts and dates before taking any commitment from you." },
      { q: "Can graduates apply?", a: "Yes, under the EU trainee rules a graduate of up to two years can be admitted, as long as the training programme and host meet the requirements." },
      { q: "Can I arrive as a tourist and sort the permit out there?", a: "No. A traineeship application cannot be submitted by someone who is in Cyprus on a tourist or visitor visa." },
      { q: "Is the traineeship paid?", a: TBC + ". Paid and unpaid placements follow different permit procedures, and we confirm which applies in writing before you accept." },
      { q: "Can you guarantee the visa?", a: "No. The Cyprus authorities decide every application." },
    ],
    sources: [
      { label: "EU Immigration Portal: trainee in Cyprus", url: "https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/trainee-cyprus_en" },
      { label: "Civil Registry and Migration Department: training programme for third-country nationals", url: "https://moi.gov.cy/moi/CRMD/crmd.nsf/All/84C79ED61731413BC2258920003CD9D3" },
    ],
  },

  /* ───────────────────────── Australia ───────────────────────── */
  {
    ...base,
    slug: "australia",
    name: "Australia",
    flag: "🇦🇺",
    card: {
      category: "Training visa placement",
      summary: "Australia has no general internship visa. Structured workplace training can run under the Training visa (subclass 407) with an approved sponsor and a training plan.",
      highlights: ["Subclass 407, stay up to 2 years", "Needs an approved sponsor and a written training plan", "Hosts and intakes to be confirmed"],
    },
    eyebrow: "Pathway page · programme details in preparation",
    title: "Workplace training in Australia: the Training visa (subclass 407)",
    subtitle: "Australia has no general internship visa. This page explains the Training visa route and what a host must prepare. We have no confirmed host list or intake dates yet, so those are marked to be confirmed.",
    metaDescription: "Workplace training in Australia on the Training visa (subclass 407): sponsor and training plan requirements, stay length and what is still to be confirmed.",
    overview: [
      "The Training visa (subclass 407) lets a person stay in Australia for structured, workplace-based occupational training or professional development. It is not a general work visa, and the main purpose must be training.",
      "The Australian host first becomes an approved temporary activities sponsor, then nominates the trainee with a written training plan. That makes this a host-led route. We take enquiries and will list placements here only when a host is confirmed.",
    ],
    keyFacts: [
      { label: "Visa", value: "Training visa (subclass 407)" },
      { label: "Maximum stay", value: "Up to 2 years, matching the approved training" },
      { label: "Needed", value: "Approved sponsor, nomination and training plan" },
      { label: "Hosts and intakes", value: TBC },
    ],
    terms: {
      heading: "Pay, duration and conditions",
      rows: [
        { label: "Duration", value: "Up to 2 years", note: "The stay matches the training plan the Department of Home Affairs approves. Some state it should be a minimum of 30 hours a week with at least 70 per cent workplace-based, so check the current rules for your type of training." },
        { label: "Allowance or wage", value: TBC },
        { label: "Accommodation and meals", value: TBC },
        { label: "Host employers", value: TBC },
        { label: "Intake dates", value: TBC },
      ],
      footnote: "A training plan that describes work indistinguishable from ordinary employment is a common reason for refusal. We only support placements built around real training.",
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "Aged 18 or over when the visa decision is made.",
        "Sponsored by an approved Australian temporary activities sponsor, with a current approved nomination where the sponsor is not a government agency.",
        "A training plan that fits the type of occupational training: to meet registration or professional requirements, to improve skills in your occupation or field of study, or for capacity building overseas.",
        "Health and character requirements, as for any Australian visa.",
        "Age range, English level and partner conditions: " + TBC.toLowerCase() + ".",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "The Training visa (subclass 407) is granted for the duration of the approved training, generally up to two years.",
        "The host applies to be an approved temporary activities sponsor. An approved sponsorship lasts up to five years.",
        "Since 11 March 2026 the sponsorship and the nomination must both be approved before a visa application can be lodged.",
        "From 12 November 2026 applicants must be outside Australia when they apply and when the visa is granted.",
        "The sponsor then nominates you with a detailed training plan covering objectives, content, duration and who trains you.",
        "The Department of Home Affairs decides every application. We prepare the file and do not promise approval.",
      ],
      footnote: "Plan well ahead. Migration advisers report that nomination takes months and that, in August 2026, the visa stage alone was 50% decided within 11 months and 90% within 18 months. The Department of Home Affairs publishes current processing times.",
    },
    fees: [
      {
        heading: "Costs",
        intro: "Official costs are set by the authorities. Anything else is listed in writing before you accept an offer.",
        columns: ["Item", "Amount", "Status"],
        rows: [
          ["Visa application charge (main applicant)", "AUD 535", "2026-27 charge as reported from Home Affairs pricing data; confirm before lodging"],
          ["Sponsorship application (host)", "About AUD 420", "Reported figure; usually paid by the host"],
          ["Nomination (host, per trainee)", "About AUD 170", "Reported figure; usually paid by the host"],
          ["Airfare, insurance and personal expenses", TBC, "Vary by traveller"],
        ],
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Academic transcripts and certificates", "Evidence of work experience in your field", "Written training plan from the host", "English language evidence", "Police certificate", "Health examination if required"],
    },
    faqs: [
      { q: "Is there an open Australian placement I can join now?", a: "Not yet confirmed. The host has to be an approved sponsor with a training plan, and we have no confirmed host or intake dates to list." },
      { q: "Is the Training visa the same as the Working Holiday visa?", a: "No. The Working Holiday and Work and Holiday visas are for citizens of eligible countries and are not an internship route. The Training visa needs an approved sponsor and a training plan." },
      { q: "How long can I stay?", a: "The visa is granted for the length of the approved training, generally up to two years." },
      { q: "How long does the process take?", a: "Long. The host's sponsorship and the nomination must be approved first, and the visa can only be lodged after that. Migration advisers report nomination taking months and the visa stage taking up to 18 months for most applicants, so do not plan around a short timeline." },
      { q: "Can I apply from inside Australia?", a: "Not from 12 November 2026. Applicants must be outside Australia when they apply and when the visa is granted." },
      { q: "Can I just do work experience instead of training?", a: "The main purpose of the visa must be training. A plan that looks like ordinary employment can be refused." },
      { q: "Can you guarantee the visa?", a: "No. The Department of Home Affairs decides every application." },
    ],
    sources: [
      { label: "Department of Home Affairs: Training visa (subclass 407)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/training-407" },
      { label: "Department of Home Affairs: occupational training types", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/training-407/occupational-training-types" },
      { label: "Fragomen: stricter application requirements for the Training visa", url: "https://www.fragomen.com/insights/australia-stricter-application-requirements-introduced-for-training-visa.html" },
      { label: "WIDEN Migration: Training (407) visa charges 2026-27", url: "https://www.widen.com.au/visa-fees/407/" },
      { label: "Australian National University: Training visa (subclass 407) for applicants", url: "https://services.anu.edu.au/human-resources/recruit/training-visa-subclass-407-and-temporary-activity-visa-subclass-408/visa-applicants-training-visa-subclass-407" },
    ],
  },

  /* ───────────────────────── Japan ───────────────────────── */
  {
    ...base,
    slug: "japan",
    lastReviewed: "15 December 2026",
    name: "Japan",
    flag: "🇯🇵",
    card: {
      category: "Technical intern training (TITP), Ikusei Shuro and student internship",
      summary: "The main route is work-based training through an approved sending organisation: TITP now, replaced by the 3-year Ikusei Shuro system on 1 April 2027. You do not need to be at university. A student internship is a separate, smaller option.",
      highlights: ["No university enrolment needed for the work routes", "Ikusei Shuro: up to 3 years, A1 Japanese before work", "Approved sending organisations only. Hosts to be confirmed"],
    },
    eyebrow: "Pathway page · programme details in preparation",
    title: "Internship and technical intern training in Japan",
    subtitle: "Most Nepalis who ask about an \"internship in Japan\" mean the technical intern route, a work-and-training status. It is open to people who are not enrolled at a university. This page explains TITP, the new 3-year Ikusei Shuro system from April 2027, the path to SSW and the separate student internship. We have no confirmed approved sending partner or intake dates yet.",
    metaDescription: "Internship and technical intern training in Japan for Nepalis: TITP, the 3-year Ikusei Shuro system from April 2027, language levels, the path to SSW, who can apply without a university, costs and scams.",
    overview: [
      "Option A, the work-based route. The Technical Intern Training Program (TITP) brings people from partner countries to work and learn at a Japanese employer. It is a work status with an employer and a contract, not a study placement. You do not need to be enrolled at a university. Nepal and Japan signed a Memorandum of Cooperation on TITP on 1 January 2024, and Japan accepts trainees from Nepal only if they are sent by a sending organisation approved by Nepal's labour ministry.",
      "TITP runs in stages: No. 1 for the first year, No. 2 for the second and third years, and No. 3 for the fourth and fifth, up to 5 years in total. Japan has decided to replace TITP with Employment for Skill Development (Ikusei Shuro) from 1 April 2027: up to 3 years of work and training, with a route to Specified Skilled Worker (SSW) status afterwards.",
      "Option B, the student internship. A university student interns with a Japanese company under a formal agreement between the host and the student's own university. Only this option requires university enrolment.",
    ],
    keyFacts: [
      { label: "Option A: TITP", value: "Work and training, up to 5 years in stages. Open to people who are not university students" },
      { label: "Option A: Ikusei Shuro (from 1 April 2027)", value: "Up to 3 years, A1 Japanese (JLPT N5 or equivalent) before work, route to SSW (i)" },
      { label: "Option B: student internship", value: "Only for university students, with a university agreement" },
      { label: "Sending", value: "Only through organisations approved by Nepal's labour ministry" },
      { label: "Hosts and intakes", value: TBC },
    ],
    comparison: {
      heading: "Which Japan route is which",
      intro: "Compare the routes before you pay anyone. Rules change, so confirm each with the Japanese authorities.",
      columns: ["", "TITP (until March 2027)", "Ikusei Shuro (from April 2027)", "SSW (i)", "Student internship"],
      rows: [
        ["Purpose", "Skills transfer through work", "Developing and securing workers", "Skilled work in shortage fields", "Study placement linked to a degree"],
        ["University enrolment needed", "No", "No", "No", "Yes"],
        ["Maximum stay", "Up to 5 years: No. 1 (year 1), No. 2 (years 2 to 3), No. 3 (years 4 to 5)", "Up to 3 years", "Up to 5 years", "Up to 1 year if paid"],
        ["Japanese", "Depends on field and programme", "A1 or higher (for example JLPT N5) or an equivalent course, before starting work", "JFT-Basic or JLPT N4 in most fields, plus a field skills test", TBC],
        ["Changing employer", "Not allowed in principle", "Allowed in the same field after conditions", "Allowed within the same field", "Not applicable"],
        ["Family", "No", "No", "No (SSW (ii) allows family)", "No"],
      ],
      footnote: "From Japan's Immigration Services Agency and labour ministry. Moving from Ikusei Shuro to SSW (i) needs Grade 3 of the Trade Skill Test or the SSW (i) evaluation test plus Japanese at A2 or above (for example JLPT N4). SSW (ii) needs B1 or above. People can also take the SSW tests abroad and enter SSW (i) without going through Ikusei Shuro. See our separate guide to SSW for Nepalis.",
    },
    terms: {
      heading: "Pay, duration and conditions",
      rows: [
        { label: "Duration: TITP", value: "Up to 5 years in stages", note: "Technical Intern Training No. 1 covers the first year (about 11 months of training at the employer), No. 2 the second and third years, and No. 3 the fourth and fifth." },
        { label: "Duration: Ikusei Shuro", value: "Up to 3 years", note: "The development plan runs within 3 years. Workers who pass the SSW (i) tests can move on to SSW (i) for up to 5 more years. Those who fail a transition test may stay up to one more year to retake it." },
        { label: "Duration: student internship", value: "Up to 1 year if paid", note: "A paid internship under Designated Activities is limited to one year and to half of the study period. Unpaid stays of more than 90 days fall under Cultural Activities, and up to 90 days under Temporary Visitor." },
        { label: "Wage and allowance", value: TBC },
        { label: "Accommodation", value: TBC },
        { label: "Host employers", value: TBC },
        { label: "Intake dates", value: TBC },
      ],
      footnote: "Japanese labour law protects technical interns as workers from the first day. Age, education and experience limits are set by the field and by the approved sending organisation. We do not list them until we have confirmed them for a specific placement.",
    },
    laws: [
      { law: "TITP Memorandum of Cooperation, Nepal and Japan (1 January 2024)", covers: "Japan accepts trainees only from sending organisations approved by Nepal's labour ministry. A sending organisation must never promise a job you cannot see in writing." },
      { law: "Employment for Skill Development (Ikusei Shuro), from 1 April 2027", covers: "Replaces TITP. Up to 3 years of work and training, then a route to SSW (i). Japanese at A1 or higher is needed before work starts. Voluntary change of employer is allowed in the same field after conditions such as 1 to 2 years at one employer, a skills test and Japanese at N5 or above. In principle workers come only from countries with a signed Memorandum of Cooperation." },
      { law: "Nepal and Japan worker-movement procedures", covers: "Travel, lodging and equipment costs are borne 100 percent by the employer. A charge that conflicts with this should be refused." },
    ],
    candidate: {
      heading: "Who can apply",
      points: [
        "Option A (TITP now, Ikusei Shuro from April 2027): adults who want to work and train in Japan. You do not need to be a university student. You do need a placement through an approved sending organisation, to meet the field's health and skills conditions, and to reach A1 Japanese before work under the new system.",
        "Option B (student internship): a student enrolled at a university that will sign an agreement with the host.",
        "Candidates who have not studied Japanese: plan time for Japanese classes. We recommend starting early.",
        "Age, education, experience and partner conditions: " + TBC.toLowerCase() + ".",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "Option A: the Japanese employer and supervising organisation file for a Certificate of Eligibility with Japanese immigration. You then apply for the visa at the Japanese embassy. TITP uses the Technical Intern Training status of residence (No. 1, No. 2 or No. 3). Ikusei Shuro will have its own status from 1 April 2027.",
        "Nepal also requires a labour permit from the Department of Foreign Employment before you leave. See our SSW guide for the steps.",
        "Option B: the host or the university applies for the Certificate of Eligibility with the internship agreement, proof of enrolment and university approval attached.",
        "The Japanese immigration authorities decide every application. We prepare the file and do not promise approval.",
      ],
      footnote: "Visa fee and processing time: " + TBC.toLowerCase() + ". Check the Japanese embassy that serves you for current figures.",
    },
    fees: [
      {
        heading: "Costs",
        intro: "Official costs are set by the authorities. Under the Nepal–Japan procedures, travel, lodging and equipment are paid by the employer. Anything else is listed in writing before you accept an offer.",
        columns: ["Item", "Amount", "Status"],
        rows: [
          ["Travel, lodging and equipment", "Paid by the employer", "Per Nepal–Japan worker-movement procedures"],
          ["Japanese language classes and test", TBC, "Set by the school or test provider"],
          ["Visa fee", TBC, "Set by the Japanese authorities"],
          ["Placement fee to candidates", "None charged by us", "Zero placement fee to students"],
        ],
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Education and identity documents", "Medical certificate", "Japanese language test result or course certificate (A1 or higher for Ikusei Shuro)", "Skills test result where the field requires one", "Written contract from the Japanese employer", "Certificate of Eligibility once issued", "For the student internship only: proof of enrolment and the internship agreement"],
    },
    faqs: [
      { q: "Can someone who is not at university apply?", a: "Yes. TITP and Ikusei Shuro are work routes and do not require university enrolment. Only the student internship does." },
      { q: "Is there a 3-year option?", a: "Yes. Ikusei Shuro, from 1 April 2027, lasts up to 3 years and leads towards SSW (i). TITP's first stages, No. 1 and No. 2, also cover the first 3 years of its up-to-5-year structure." },
      { q: "Is TITP the same as an internship?", a: "No. The word \"intern\" in TITP is a legal term. It is work and training with an employer and a salary, not a study placement linked to a degree." },
      { q: "Do I need Japanese?", a: "Under Ikusei Shuro you need A1 or higher (for example JLPT N5) or an equivalent course before starting work. For SSW (i) most fields need JFT-Basic or JLPT N4." },
      { q: "Can I change employer?", a: "Under TITP, not in principle. Under Ikusei Shuro, in the same field after conditions such as 1 to 2 years at one employer, a skills test and Japanese at N5 or above." },
      { q: "Do you send workers to Japan?", a: "Not yet. We have no confirmed approved sending partner or host list for Japan, so we take enquiries and tell you when a placement is confirmed. We will refer you only to approved organisations." },
      { q: "Can you guarantee the visa?", a: "No. The Japanese immigration authorities decide every application." },
    ],
    sources: [
      { label: "Japan MHLW: Memorandum of Cooperation on TITP with Nepal", url: "https://www.mhlw.go.jp/content/11800000/001423239.pdf" },
      { label: "Japan Immigration Services Agency: Employment for Skill Development outline", url: "https://www.moj.go.jp/isa/content/001437138.pdf" },
      { label: "Japan Immigration Services Agency: ESD language and skill conditions", url: "https://www.moj.go.jp/isa/content/001424354.pdf" },
      { label: "Immigration Services Agency and MHLW: Technical Intern Training Program overview", url: "https://www.moj.go.jp/content/001223972.pdf" },
      { label: "Intercultural Manpower Management: flow and outline of TITP", url: "https://imm.or.jp/en/program/flow.html" },
      { label: "Japan Foundation: JFT-Basic assesses A1 and A2.1 from August 2026", url: "https://www.jpf.go.jp/jft-basic/e/notice/" },
      { label: "Nepal Japan worker movement procedures (NJ-FERI) workflow", url: "https://jp-mirai.org/wp-content/uploads/NJ-FERI_WorkFlow_en.pdf" },
      { label: "New Business Age: Nepal prepares to send workers under Japan's new ESD system", url: "https://newbusinessage.com/news/46773/govt-begins-preparations-to-send-nepali-workers-to-japan-under-new-esd-system" },
      { label: "Ministry of Foreign Affairs of Japan: long-stay visas", url: "https://www.mofa.go.jp/j_info/visit/visa/long/index.html" },
      { label: "Study in Japan (Japanese government): internships", url: "https://www.studyinjapan.go.jp/en/work-in-japan/internships/index.html" },
    ],
  },

  /* ───────────────────────── India ───────────────────────── */
  {
    ...base,
    slug: "india",
    name: "India",
    flag: "🇮🇳",
    card: {
      category: "Industry internship",
      summary: "India has a dedicated Intern visa for internships with Indian companies, educational institutions and NGOs. Hosts and dates are to be confirmed.",
      highlights: ["Intern visa for up to 1 year, not extendable", "Cannot be converted to another visa", "Hosts and intakes to be confirmed"],
    },
    eyebrow: "Pathway page · programme details in preparation",
    title: "Internship in India: the Intern visa",
    subtitle: "India has a dedicated Intern visa. This page explains the rules published by Indian missions. We have no confirmed host list, allowance or intake dates yet, so those are marked to be confirmed.",
    metaDescription: "Internship in India for foreign students and graduates: how the Intern visa works, validity, restrictions, registration and what is still to be confirmed.",
    overview: [
      "India introduced an Intern visa in 2017 for foreigners who intend to intern with Indian companies, educational institutions or NGOs. Before that, interns needed an employment or business visa.",
      "The visa is for a genuine, time-limited internship. It is granted for the length of the internship or one year, whichever is shorter, and it cannot be converted into any other visa.",
    ],
    keyFacts: [
      { label: "Visa", value: "Intern visa" },
      { label: "Validity", value: "Internship length or 1 year, whichever is shorter" },
      { label: "Extension or conversion", value: "Not permitted" },
      { label: "Hosts and intakes", value: TBC },
    ],
    terms: {
      heading: "Pay, duration and conditions",
      rows: [
        { label: "Duration", value: "Up to 1 year", note: "The visa cannot be extended inside India. You must leave before it expires." },
        { label: "Allowance or wage", value: "Minimum applies at companies", note: "Indian missions state a minimum remuneration for interns at a company, and the figure differs by mission: INR 3.6 lakh a year on some pages and INR 7.8 lakh a year on others. There is no minimum for internships at educational institutions, NGOs and foreign missions. Earnings are subject to Indian income tax. We confirm the figure with your mission before any offer." },
        { label: "Accommodation and meals", value: TBC },
        { label: "Host employers", value: TBC },
        { label: "Intake dates", value: TBC },
      ],
      footnote: "Interns cannot take up employment in India straight after the internship. The visa cannot be converted into an employment visa, so a later job requires applying from outside India.",
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "A foreign national with a confirmed internship at an Indian company, educational institution or NGO.",
        "A host that gives an undertaking about the intern's departure.",
        "Not a national of a country barred from the category: Pakistani nationals cannot be granted an Intern visa.",
        "Prior clearance from the Ministry of Home Affairs may be needed for some nationalities and for NGO internships.",
        "Interns are not granted visas for certain strategic sectors such as defence, space and telecom.",
        "Age, English level and partner conditions: " + TBC.toLowerCase() + ".",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "The Intern visa is for internships with Indian companies, educational institutions and NGOs.",
        "It is valid for the internship duration or one year, whichever is shorter, and cannot be extended or converted.",
        "Your passport must normally be valid for at least six months, and Indian missions publish a document checklist.",
        "Register with the Foreigners Regional Registration Office within 14 days of arrival where the stay exceeds 180 days. Wording varies by mission, so check yours.",
        "Indian authorities decide every application. We prepare the file and do not promise approval.",
      ],
      footnote: "Visa fee and processing time: " + TBC.toLowerCase() + ". Check the Indian mission that serves you for current figures. Processing for NGO internships is reported to be longer.",
    },
    fees: [
      {
        heading: "Costs",
        intro: "Official costs are set by the authorities. Anything else is listed in writing before you accept an offer.",
        columns: ["Item", "Amount", "Status"],
        rows: [
          ["Visa fee", TBC, "Set by the Indian mission"],
          ["Airfare, insurance and personal expenses", TBC, "Vary by traveller"],
        ],
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Passport valid for at least six months", "Internship offer letter from the Indian host", "Host undertaking on departure", "Academic transcripts", "Proof of financial support", "Passport photos meeting the online application rules"],
    },
    faqs: [
      { q: "Is there an open India placement I can join now?", a: "Not yet confirmed. We have no verified host list or intake dates for India, so we take enquiries and tell you when a placement is confirmed." },
      { q: "Can I extend the Intern visa or switch to a work visa in India?", a: "No. It cannot be extended in India or converted into another visa. You would have to leave and apply again for a different visa category." },
      { q: "Can I take a job with the same company after the internship?", a: "Not straight after. Interns cannot take up employment in India immediately after completing the internship programme." },
      { q: "Does the intern have to be paid?", a: "For an internship at a company, Indian missions require a minimum remuneration, and the stated figure differs by mission (INR 3.6 lakh or INR 7.8 lakh a year). Internships at educational institutions and NGOs have no minimum. Check the figure with the mission that serves you." },
      { q: "Are all sectors open?", a: "No. Some strategic sectors are excluded, and NGO internships need extra clearance." },
      { q: "Can you guarantee the visa?", a: "No. Indian authorities decide every application." },
    ],
    sources: [
      { label: "Embassy of India, Netherlands: Intern visa", url: "https://www.indianembassynetherlands.gov.in/page/intern-visa/" },
      { label: "Consulate General of India, San Francisco: internship visas", url: "https://www.cgisf.gov.in/page/internship-visas/" },
      { label: "High Commission of India, Kuala Lumpur: Intern visa", url: "https://www.hcikl.gov.in/home/Visa-Consular/VISA-Information-Visa-Services/Intern-Visa" },
      { label: "Embassy of India, Brussels: Intern visa checklist", url: "https://www.indianembassybrussels.gov.in/pdf/Checkct%20list%20for%20Student%20(Intern%20Visa).pdf" },
      { label: "Consulate General of India, Milan: visa fees and intern rules", url: "https://cgimilan.gov.in/page/v-fee" },
      { label: "Consulate General of India, Shanghai: Intern visa", url: "https://www.cgishanghai.gov.in/InternVisa" },
    ],
  },
];
