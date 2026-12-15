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
      category: "University internship and technical intern training (TITP)",
      summary: "Two different routes: a university-linked internship for students, and the technical intern training programme (TITP), which is being replaced by a new employment system in April 2027. Hosts and dates are to be confirmed.",
      highlights: ["Student route needs a university and host agreement", "TITP is a work route through approved sending organisations", "TITP is replaced by Ikusei Shuro on 1 April 2027"],
    },
    eyebrow: "Pathway page · programme details in preparation",
    title: "Internship in Japan: student internships and the TITP route",
    subtitle: "\"Internship\" in Japan can mean two very different things: a university-linked student internship, or the Technical Intern Training Program (TITP), which is a work and training route. This page explains both, and what changes in April 2027. We have no confirmed host list or intake dates yet.",
    metaDescription: "Internship in Japan explained: the university-linked student internship, the Technical Intern Training Program (TITP) for Nepalis, the new Ikusei Shuro system from April 2027, language levels, costs and scams.",
    overview: [
      "Route 1: the student internship. A university student interns with a Japanese company under a formal agreement between the host and the student's own university. Route 2: the Technical Intern Training Program (TITP). This is a work-and-training status for people who are usually not university students, sent through approved sending organisations. The two have different rules, so check which one you mean before paying anyone.",
      "Nepal and Japan signed a Memorandum of Cooperation on TITP on 1 January 2024. Under such memoranda Japan accepts trainees only if they are sent by a sending organisation approved by the home country's ministry. Japan has decided to replace TITP with a new system, Employment for Skill Development (Ikusei Shuro), from 1 April 2027. Nepal has started preparing guidelines for it.",
      "In Japan an internship is generally a structured programme run as part of a university's curriculum. There has to be a formal agreement between the host company and the student's own university.",
      "The visa category depends on whether the internship is paid and how long it lasts. It can fall under Designated Activities, Cultural Activities or the short-stay temporary visitor status. Japan's Ministry of Foreign Affairs lists paid internships among the Designated Activities long-stay visas.",
    ],
    keyFacts: [
      { label: "Student internship", value: "University students, with a university agreement" },
      { label: "TITP", value: "Work and training status through an approved sending organisation. Ends for new entrants on 1 April 2027" },
      { label: "Ikusei Shuro (from April 2027)", value: "Up to 3 years, A1 Japanese (JLPT N5 or equivalent) before work, route into SSW" },
      { label: "Visa", value: "Depends on pay and length of stay" },
      { label: "Paid internships", value: "Up to one year, and no more than half of your study period" },
      { label: "Hosts and intakes", value: TBC },
    ],
    terms: {
      heading: "Pay, duration and conditions",
      rows: [
        { label: "Duration", value: "Up to 1 year for a paid internship", note: "Under the Designated Activities route (Notification No. 9) a paid internship is limited to one year and to no longer than half of the total study period at the university. Unpaid internships of more than 90 days fall under Cultural Activities, and unpaid stays of up to 90 days under Temporary Visitor." },
        { label: "Allowance or wage", value: TBC },
        { label: "Accommodation and meals", value: TBC },
        { label: "Host employers", value: TBC },
        { label: "Intake dates", value: TBC },
      ],
      footnote: "Where the internship is not part of the university's credit-earning curriculum, it generally falls under the summer-job type of Designated Activities instead, so the exact route is decided case by case.",
    },
    comparison: {
      heading: "Which Japan route is which",
      intro: "Compare the routes before you pay anyone. Rules change, so confirm each with the Japanese authorities.",
      columns: ["", "Student internship", "TITP (until March 2027)", "Ikusei Shuro (from April 2027)", "SSW (i)"],
      rows: [
        ["Purpose", "Study placement linked to a degree", "Skills transfer through work", "Workforce development and recruitment", "Skilled work in shortage fields"],
        ["Who", "University students", "Workers sent by approved sending organisations", "Workers sent through the new system", "Workers who pass skills and language tests"],
        ["Maximum stay", "Up to 1 year if paid", "Up to 5 years in stages", "Up to 3 years", "Up to 5 years"],
        ["Language", TBC, "Depends on the programme and field", "A1 (JLPT N5 or equivalent) before starting work", "JFT-Basic or JLPT N4 in most fields"],
        ["Changing employer", "Not applicable", "Not allowed in principle", "Allowed within the same field after 1 to 2 years, with tests", "Allowed within the same field"],
        ["Family", "No", "No", "No", "No (SSW (ii) allows family)"],
      ],
      footnote: "TITP and Ikusei Shuro details are from Japan's Immigration Services Agency and the Japan Foundation. Some figures, such as the order of transfer conditions, are still being finalised. See our separate guide to SSW for Nepalis.",
    },
    laws: [
      { law: "TITP Memorandum of Cooperation, Nepal and Japan (1 January 2024)", covers: "Japan accepts trainees only from sending organisations approved by Nepal's labour ministry. A sending organisation should never promise a job you cannot see in writing." },
      { law: "Employment for Skill Development (Ikusei Shuro), from 1 April 2027", covers: "Replaces TITP. Up to 3 years of work and training, then a route to SSW (i). A Japanese language level at or above A1 is needed before work starts, and employer changes are allowed in the same field after conditions such as 1 to 2 years at one employer, a skills test and Japanese at N5 or higher." },
      { law: "Employer cost-sharing rules", covers: "Under the Nepal Japan worker-movement procedures, travel, lodging and equipment costs are borne 100 percent by the employer. A charge that conflicts with these rules should be refused." },
    ],
    candidate: {
      heading: "Who can apply",
      points: [
        "A student enrolled at a university whose institution is willing to sign an internship agreement with the host.",
        "A placement that fits your field of study.",
        "A written offer and programme description from the Japanese host.",
        "Health and character requirements, as for any Japanese visa.",
        "Language level, age and partner conditions: " + TBC.toLowerCase() + ".",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "A foreign national must hold a status of residence that matches the purpose of the internship before starting it.",
        "The three main categories are Designated Activities, Cultural Activities and Temporary Visitor (short stay). Which one applies depends on pay and duration.",
        "The host (or the university) applies for a Certificate of Eligibility at the regional immigration bureau, with the internship agreement, proof of enrolment and university approval attached. The visa is then issued on that certificate.",
        "The Immigration Services Agency decides every application. We prepare the file and do not promise approval.",
      ],
      footnote: "Visa fee and processing time: " + TBC.toLowerCase() + ". Check the Japanese embassy that serves you for current figures.",
    },
    fees: [
      {
        heading: "Costs",
        intro: "Official costs are set by the authorities. Anything else is listed in writing before you accept an offer.",
        columns: ["Item", "Amount", "Status"],
        rows: [
          ["Visa fee", TBC, "Set by the Japanese authorities"],
          ["Airfare, insurance and personal expenses", TBC, "Vary by traveller"],
        ],
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Proof of university enrolment", "Internship agreement between your university and the host", "Programme description and offer from the host", "Certificate of Eligibility once issued", "Proof of funds", "Health insurance"],
    },
    faqs: [
      { q: "What is the TITP route?", a: "The Technical Intern Training Program is a Japanese government programme that brings workers to Japan to learn skills at an employer, through sending organisations approved by their home country. Japan has decided to replace it with Ikusei Shuro (Employment for Skill Development) from 1 April 2027." },
      { q: "Can I still go to Japan on TITP from Nepal?", a: "TITP runs only through approved sending organisations, and Japan has announced that Ikusei Shuro replaces it from 1 April 2027. Japan began accepting applications for some Ikusei Shuro fields from April 2026. Ask any agency for its approval in writing and check it with Nepal's Department of Foreign Employment before paying." },
      { q: "Is TITP the same as an internship?", a: "No. The word \"intern\" in TITP is a legal term. It is a work-and-training status with an employer and a salary, not a study internship linked to a degree." },
      { q: "How much should TITP or Ikusei Shuro cost me?", a: "The worker-movement rules put travel and lodging fully on the employer. Do not accept large charges without a written breakdown, and see our guide on checking a manpower agency." },
      { q: "Do you send workers under TITP?", a: "We have no confirmed TITP or Ikusei Shuro placement. If that changes we will say so here with the approved partner's details. We will refer you only to approved organisations." },
      { q: "Is there an open Japan placement I can join now?", a: "Not yet confirmed. We have no verified host list or intake dates for Japan, so we take enquiries and tell you when a placement is confirmed." },
      { q: "Can graduates do an internship in Japan?", a: "The standard route is for current university students with a university agreement. Whether a graduate can qualify depends on the case, so ask us before paying anything." },
      { q: "How long can an internship last?", a: "A paid internship on Designated Activities is limited to one year and to half of your total study period. Shorter stays can fall under other categories." },
      { q: "Do I need Japanese?", a: TBC + ". It depends on the host and the role." },
      { q: "Can you guarantee the visa?", a: "No. The Japanese immigration authorities decide every application." },
    ],
    sources: [
      { label: "Japan MHLW: Memorandum of Cooperation on TITP with Nepal", url: "https://www.mhlw.go.jp/content/11800000/001423239.pdf" },
      { label: "Japan Immigration Services Agency: Employment for Skill Development outline", url: "https://www.moj.go.jp/isa/content/001437138.pdf" },
      { label: "Japan Foundation: JFT-Basic assesses A1 and A2.1 from August 2026", url: "https://www.jpf.go.jp/jft-basic/e/notice/" },
      { label: "Nepal Japan worker movement procedures (NJ-FERI) workflow", url: "https://jp-mirai.org/wp-content/uploads/NJ-FERI_WorkFlow_en.pdf" },
      { label: "CESLAM: Nepali migration to Japan 2026", url: "https://ceslam.org/wp-content/uploads/2026/04/Nepali-Migration-to-Japan-2026.pdf" },
      { label: "New Business Age: Nepal prepares to send workers under Japan's new ESD system", url: "https://newbusinessage.com/news/46773/govt-begins-preparations-to-send-nepali-workers-to-japan-under-new-esd-system" },
      { label: "Ministry of Foreign Affairs of Japan: long-stay visas", url: "https://www.mofa.go.jp/j_info/visit/visa/long/index.html" },
      { label: "Study in Japan (Japanese government): internships", url: "https://www.studyinjapan.go.jp/en/work-in-japan/internships/index.html" },
      { label: "Embassy of Japan in Germany: internships and visas", url: "https://www.de.emb-japan.go.jp/files/100875033.pdf" },
      { label: "ACROSEED Immigration Lawyer's Office: internship visa requirements in Japan", url: "https://hr.visajapan.jp/qa/q_intern5.html" },
      { label: "ACROSEED Immigration Lawyer's Office: international internships and visa Q&A", url: "https://hr.visajapan.jp/qa/q_intern8.html" },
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
