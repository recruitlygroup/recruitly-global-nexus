// Partner-sponsored internship destinations: Hong Kong, Vietnam, France, USA.
// Source data came from the partner's brochures ("advertised"). Official rules were checked against the sources listed on each page.
// Anything not confirmed is written as "To be confirmed" rather than guessed. Dates and fees are reviewed on `lastReviewed`.
import type { InternCountry } from "./internCountries";

const TBC = "To be confirmed";
const PARTNER_FEE_NOTE = "These are the partner's advertised prices, shown so you can see the full cost before you apply. They are provisional until confirmed in your written offer.";

const partnerProcess = [
  { t: "Check eligibility", b: "Message a counsellor. We check your institution, course, age and English level against the programme and visa rules." },
  { t: "Apply and interview", b: "We prepare your profile. The partner and the host interview you online before any offer is made." },
  { t: "Offer and costs in writing", b: "You receive the offer, the fee schedule and what is included. Nothing is paid until you have read them." },
  { t: "Visa, travel and arrival", b: "We guide the visa file, insurance and travel, and stay in contact during the placement." },
];

const hosts = (names: string[]) => names.map((name) => ({ name }));

export const INTERN_PROGRAMS: InternCountry[] = [
  /* ───────────────────────── Hong Kong ───────────────────────── */
  {
    slug: "hong-kong",
    name: "Hong Kong",
    flag: "🇭🇰",
    status: "enquire",
    statusLabel: "Enquire",
    card: {
      category: "Hospitality internship · 6 months",
      summary: "Six-month hotel internship in Hong Kong with a monthly allowance, meals on shift and airport pickup.",
      highlights: ["HKD 7,000 monthly allowance (advertised)", "Front office, F&B, culinary, housekeeping, events, spa", "Hosted by Sheraton and Renaissance hotels (advertised)"],
    },
    eyebrow: "Partner programme · 6 months",
    title: "Hospitality internship in Hong Kong",
    subtitle: "A six-month placement in a Hong Kong hotel for students of hospitality, hotel, tourism, culinary and cruise-line courses. This page shows what the partner advertises and what Hong Kong immigration requires.",
    metaDescription: "Hospitality internship in Hong Kong: 6 months, HKD 7,000 monthly allowance, hotel departments, eligibility, training visa rules, fees and how to apply from Nepal.",
    lastReviewed: "9 December 2026",
    heroNote: "Partner programme fees are shown on this page",
    overview: [
      "This programme places enrolled hospitality students in hotels in Hong Kong for six months. Interns rotate through one department and receive a monthly allowance, shift meals, a uniform and airport transfers.",
      "Hong Kong treats any on-the-job internship as training that needs a visa or entry permit, whether paid or unpaid. The host company applies to the Immigration Department, and the decision is theirs, so we never promise an outcome.",
    ],
    keyFacts: [
      { label: "Duration", value: "6 months" },
      { label: "Allowance", value: "HKD 7,000 per month (advertised)" },
      { label: "Who can apply", value: "18+, enrolled in a hospitality course" },
      { label: "Visa", value: "Hong Kong training visa or entry permit" },
    ],
    positions: {
      heading: "Available internship positions",
      items: ["Front office and guest services", "Food and beverage", "Culinary", "Housekeeping", "Events and banqueting", "Spa and recreation"],
      fields: {
        heading: "Accepted fields of study",
        items: ["Hospitality management", "Hotel management", "Tourism management", "Hotel and restaurant management", "Culinary arts", "Cruise line operations"],
      },
    },
    hosts: {
      heading: "Host hotels",
      intro: "The partner advertises these three hotels. We confirmed the two Tung Chung hotels on the Marriott site. A placement at a named hotel is confirmed only in your written offer.",
      items: [
        { name: "Sheraton Hong Kong Tung Chung Hotel", place: "Tung Chung, Lantau Island" },
        { name: "Four Points by Sheraton Hong Kong, Tung Chung", place: "Tung Chung, Lantau Island" },
        { name: "Renaissance Hong Kong Harbour View Hotel", place: "Hong Kong Island", note: "Not independently verified in this review. To be confirmed." },
      ],
      footnote: "Hotel names are advertised by the partner. We do not claim a current agreement with any hotel until it is confirmed for your intake.",
    },
    terms: {
      heading: "Allowance, duration and conditions",
      rows: [
        { label: "Duration", value: "6 months" },
        { label: "Monthly allowance", value: "HKD 7,000", note: "Advertised by the partner. Whether this is gross or net is " + TBC.toLowerCase() + " in the offer." },
        { label: "Accommodation", value: "Available at a cost", note: "Monthly cost: " + TBC },
        { label: "Meals", value: "Complimentary during shifts" },
        { label: "Intake dates", value: TBC, note: "Dates are agreed with the host for each intake." },
        { label: "Working hours", value: TBC, note: "Set by the host and written in the offer." },
      ],
      footnote: "Hong Kong has a statutory minimum wage (HKD 43.1 per hour from 1 May 2026) with exemptions for certain student interns. Which rule applies to your placement is confirmed with the host before an offer.",
    },
    benefits: {
      heading: "Benefits",
      items: ["Monthly allowance", "Accommodation available at a cost", "Uniform", "Complimentary meals during shifts", "Daily transportation to the MTR station", "Minor outpatient medical coverage", "Airport pickup and transfers"],
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "Age 18 or older.",
        "Conversational English.",
        "Currently enrolled in a hospitality-related diploma or degree, in one of the fields listed above.",
        "These are the partner's conditions. Hong Kong immigration decides separately whether to grant the training visa.",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "A person entering Hong Kong for on-the-job training, secondment or an internship in an employment relationship needs a training visa or entry permit, whether the internship is paid or unpaid.",
        "Training entry is for a limited period, not more than 12 months. This programme is 6 months.",
        "The host company in Hong Kong sponsors and submits the application to the Immigration Department.",
        "Approval is at the discretion of the Immigration Department. We prepare a complete file and tell you early if it looks weak.",
      ],
      footnote: "Processing time and visa fees are " + TBC.toLowerCase() + " for each intake.",
    },
    fees: [
      {
        heading: "Programme fees (advertised)",
        intro: PARTNER_FEE_NOTE,
        columns: ["Item", "Amount", "Status"],
        rows: [
          ["Registration fee", "USD 300", "Currency to be confirmed"],
          ["Programme fee", "USD 2,200", "Currency to be confirmed"],
        ],
        footnote: "Not confirmed as included or excluded: visa costs, airfare, insurance beyond the minor outpatient cover, accommodation cost and personal expenses. We list each one in writing before you accept.",
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Proof of current enrolment from your institution", "Academic transcripts", "CV and passport photographs", "Evidence of English level", "Any further documents the host or the Immigration Department asks for. The final list is confirmed per intake."],
    },
    process: partnerProcess,
    videos: [],
    faqs: [
      { q: "How much will I receive each month?", a: "The partner advertises an allowance of HKD 7,000 per month. Whether this is gross or net, and what you pay for accommodation, is confirmed in your written offer." },
      { q: "Is accommodation free?", a: "No. Accommodation is advertised as available at a cost. Meals are provided during your shifts." },
      { q: "Do I need a visa?", a: "Yes. Hong Kong requires a training visa or entry permit for an internship, sponsored by the host company." },
      { q: "What do I pay to apply?", a: "The partner advertises a registration fee of USD 300 and a programme fee of USD 2,200. The currency is being confirmed. See the fee table and ask us for the written breakdown." },
      { q: "Can you guarantee the visa or a place at a named hotel?", a: "No. The Immigration Department decides the visa and the host decides the placement." },
    ],
    sources: [
      { label: "Hong Kong Immigration Department: entry for training FAQ", url: "https://www.immd.gov.hk/eng/faq/training.html" },
      { label: "Hong Kong Immigration Department: entry for training", url: "https://www.immd.gov.hk/eng/services/visas/training.html" },
      { label: "Labour Department: statutory minimum wage", url: "https://labour.gov.hk/eng/public/content2_smw.htm" },
      { label: "Hong Kong Government: minimum wage rate from 1 May 2026", url: "https://www.info.gov.hk/gia/general/202605/01/P2026043000261.htm" },
      { label: "Sheraton Hong Kong Tung Chung Hotel", url: "https://www.marriott.com/hotels/travel/HKGSC-sheraton-hong-kong-tung-chung-hotel" },
      { label: "Four Points by Sheraton Hong Kong, Tung Chung", url: "https://www.marriott.com/hotels/travel/hkgfp-four-points-hong-kong-tung-chung" },
    ],
  },

  /* ───────────────────────── Vietnam ───────────────────────── */
  {
    slug: "vietnam",
    name: "Vietnam",
    flag: "🇻🇳",
    status: "enquire",
    statusLabel: "Enquire",
    card: {
      category: "Resort internship · 3 to 12 months",
      summary: "Three or six month internships in Phu Quoc resorts, with free shared accommodation and meals on shift.",
      highlights: ["Up to USD 300 monthly allowance (advertised)", "Free shared accommodation", "Phu Quoc resorts (advertised)"],
    },
    eyebrow: "Partner programme · 3 to 6 months",
    title: "Hospitality internship in Vietnam",
    subtitle: "Resort internships on Phu Quoc island for students of hospitality courses, with shared accommodation, meals on shift and an allowance. Advertised prices and the Vietnamese rules are set out below.",
    metaDescription: "Hospitality internship in Vietnam: Phu Quoc resorts, 3 or 6 months, up to USD 300 allowance, free shared housing, fees, visa and work permit rules for Nepalese students.",
    lastReviewed: "9 December 2026",
    heroNote: "Partner programme fees are shown on this page",
    overview: [
      "This programme places enrolled hospitality students in resorts on Phu Quoc island. Interns work in one department, live in shared accommodation provided by the host and eat on shift.",
      "Vietnam has no internship-specific work visa. How a student enters and which paperwork the host files depends on the stay and the visa type, so we confirm the route with the host for every intake before a student pays anything.",
    ],
    keyFacts: [
      { label: "Duration", value: "3 or 6 months, extendable by 6" },
      { label: "Allowance", value: "Up to USD 300 per month (advertised)" },
      { label: "Accommodation", value: "Free, shared" },
      { label: "Location", value: "Phu Quoc island" },
    ],
    positions: {
      heading: "Available internship positions",
      items: ["Front office", "Food and beverage", "Culinary", "Housekeeping", "Events and banquet"],
    },
    hosts: {
      heading: "Host resorts",
      intro: "The partner advertises these six properties on Phu Quoc. We confirmed that each of the first five exists and operates under the brand shown. A placement is confirmed only in your written offer.",
      items: [
        { name: "Wyndham Grand Phu Quoc", place: "Bai Dai, Phu Quoc" },
        { name: "JW Marriott Phu Quoc Emerald Bay Resort & Spa", place: "Khem Beach, Phu Quoc" },
        { name: "Regent Phu Quoc", place: "Long Beach, Phu Quoc" },
        { name: "Sheraton Phu Quoc Long Beach Resort", place: "Bai Dai area, Phu Quoc" },
        { name: "La Veranda Phu Quoc", place: "Phu Quoc", note: "Listed under the MGallery collection." },
        { name: "Mercury Phu Quoc Resort & Villas", place: "Phu Quoc", note: "Not independently verified. To be confirmed." },
      ],
      footnote: "Hotel names are advertised by the partner. We do not claim a current agreement with any property until it is confirmed for your intake.",
    },
    terms: {
      heading: "Allowance, duration and conditions",
      rows: [
        { label: "Duration", value: "3 or 6 months", note: "An extension of up to a further 6 months is advertised. Extension depends on the host and the visa." },
        { label: "Monthly allowance", value: "Up to USD 300", note: "Advertised as a maximum. The amount for your placement and whether it is gross or net is confirmed in the offer." },
        { label: "Accommodation", value: "Free shared accommodation" },
        { label: "Meals", value: "Complimentary during shifts" },
        { label: "Transport", value: "Daily transportation provided, plus airport pickup and drop-off" },
        { label: "Intake dates", value: TBC },
      ],
    },
    benefits: {
      heading: "Benefits",
      items: ["Free shared accommodation", "Uniform", "Complimentary meals during shifts", "Daily transportation", "Airport pickup and drop-off", "Domestic flight tickets, as advertised. Which sectors are covered is to be confirmed."],
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "Age 18 or older.",
        "Conversational English.",
        "Currently enrolled in a hospitality-related diploma or degree.",
      ],
    },
    visa: {
      heading: "Visa and work authorisation",
      points: [
        "Vietnam has no trainee-specific work authorisation category. Interns generally enter on a visa type that matches the host's invitation and the length of stay, and the stay for each visa type is limited.",
        "Decree 219/2025 (in force from 7 August 2025) lists foreign students and trainees with an internship agreement or an invitation from a Vietnamese employer among those who do not need a work permit. The host may still need to obtain a work permit exemption confirmation.",
        "The 30-day visa exemption for Phu Quoc and the tourist e-visa are for tourism. They are not a basis for a 3 or 6 month internship.",
        "Which visa and which exemption paperwork apply to a 3, 6 or 12 month stay is confirmed with the host's legal team for each intake. We do not assume it.",
      ],
      footnote: "Vietnam changed its foreign-worker rules in 2025. We recheck them before each intake.",
    },
    fees: [
      {
        heading: "Programme fees (advertised)",
        intro: PARTNER_FEE_NOTE,
        columns: ["Duration", "Programme fee", "Currency"],
        rows: [
          ["Up to 3 months", "1,450", "USD"],
          ["Up to 6 months", "1,900", "USD"],
          ["Up to 12 months", "2,300", "USD"],
          ["Registration fee", "300", "USD. Whether it is charged on top of the programme fee is to be confirmed"],
        ],
        footnote: "Not confirmed as included or excluded: visa and exemption costs, international airfare, insurance and personal expenses. We list each one in writing before you accept.",
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Proof of current enrolment from your institution", "Academic transcripts", "CV and passport photographs", "Evidence of English level", "Internship agreement and any documents the host needs for the visa. The final list is confirmed per intake."],
    },
    process: partnerProcess,
    videos: [],
    faqs: [
      { q: "Is accommodation free?", a: "Yes. Free shared accommodation is advertised for this programme. Meals are provided during your shifts." },
      { q: "How much will I be paid?", a: "The partner advertises an allowance of up to USD 300 a month. The exact amount and whether it is gross or net is stated in your offer." },
      { q: "Can I stay longer than 3 or 6 months?", a: "An extension of up to 6 months is advertised. It depends on the host and on the visa that applies to your stay, so it is not guaranteed." },
      { q: "Can I just enter Phu Quoc visa-free?", a: "The Phu Quoc visa exemption is a 30-day tourist exemption. It does not cover a longer internship, so the correct visa route is confirmed with the host." },
      { q: "What does it cost?", a: "The advertised programme fee is USD 1,450 for up to 3 months, USD 1,900 for up to 6 months and USD 2,300 for up to 12 months, plus a USD 300 registration fee that may be charged separately. We confirm the written breakdown before you accept." },
    ],
    sources: [
      { label: "Vietnam Government news: Decree 219/2025 work permit exemptions", url: "https://en.baochinhphu.vn/fresh-regulations-on-work-permit-issuance-to-foreign-workers-111250808104813884.htm" },
      { label: "Decree 219/2025/ND-CP, English text", url: "https://english.luatvietnam.vn/decree-no-219-2025-nd-cp-dated-august-07-2025-of-the-government-on-foreign-workers-in-vietnam-407607-doc1.html" },
      { label: "Fragomen: Vietnam internships and traineeships", url: "https://www.fragomen.com/countries/vietnam.html?audience_type=117181" },
      { label: "Vietnam Tourism: visa requirements and the Phu Quoc exemption", url: "https://vietnam.travel/index.php/plan-your-trip/visa-requirements" },
      { label: "JW Marriott Phu Quoc Emerald Bay Resort & Spa", url: "https://www.marriott.com/hotels/hotel-reviews/pqcjw" },
      { label: "Sheraton Phu Quoc Long Beach Resort", url: "https://marriott.com/pqcsr" },
    ],
  },

  /* ───────────────────────── France ───────────────────────── */
  {
    slug: "france",
    name: "France",
    flag: "🇫🇷",
    status: "enquire",
    statusLabel: "Enquire",
    card: {
      category: "Hotel internship · 6 months",
      summary: "Six-month hospitality internship in France under a formal internship agreement, with shared housing and meals on shift.",
      highlights: ["Up to EUR 680 monthly allowance (advertised)", "Relais & Châteaux and Accor groups (advertised)", "Long-stay trainee visa required"],
    },
    eyebrow: "Partner programme · 6 months",
    title: "Hotel internship in France",
    subtitle: "A six-month internship in a French hotel for students of hospitality, tourism and culinary courses. French law treats this as a study placement, not a job, and the rules for it are set out below.",
    metaDescription: "Hotel internship in France for hospitality students: 6 months, allowance up to EUR 680, stagiaire visa and internship agreement rules, fees and how to apply from Nepal.",
    lastReviewed: "9 December 2026",
    heroNote: "Partner programme fees are shown on this page",
    overview: [
      "In France an internship (stage) is a period of study in a workplace. It is arranged by a three-party agreement between the student, the student's institution and the host, and it does not give the intern the status of an employee.",
      "Because of that, only students who are enrolled at an institution that signs the agreement can take part. Recent graduates without an institution behind them generally cannot.",
    ],
    keyFacts: [
      { label: "Duration", value: "6 months" },
      { label: "Allowance", value: "Up to EUR 680 per month (advertised)" },
      { label: "Legal minimum", value: "EUR 4.50 per hour in 2026" },
      { label: "Visa", value: "Long-stay visa, mention trainee (stagiaire)" },
    ],
    positions: {
      heading: "Available internship positions",
      items: ["Hospitality and hotel operations", "Tourism", "Culinary and kitchen"],
    },
    hosts: {
      heading: "Partner hotel groups",
      intro: "The partner advertises placements in these groups. The properties, cities and current agreements are not yet confirmed, so no named hotel is listed.",
      items: [
        { name: "Relais & Châteaux", note: "Member properties. Specific hotels to be confirmed." },
        { name: "Accor Hotels, including Mercure and Novotel", note: "Specific hotels to be confirmed." },
      ],
      footnote: "A placement is confirmed only in your written offer and in the signed internship agreement.",
    },
    terms: {
      heading: "Allowance, duration and conditions",
      rows: [
        { label: "Duration", value: "6 months" },
        { label: "Monthly allowance", value: "Up to EUR 680", note: "Advertised as a maximum. French law sets a minimum of EUR 4.50 per hour for internships longer than two months, about EUR 630 a month on a 35-hour week." },
        { label: "Accommodation", value: "Shared accommodation with laundry facilities", note: "Cost to the intern: " + TBC },
        { label: "Meals", value: "Complimentary during shifts" },
        { label: "Airport transfer", value: "Provided" },
        { label: "Intake dates", value: TBC },
      ],
      footnote: "The allowance is called a gratification. It is not a salary, and the internship agreement sets it out.",
    },
    benefits: {
      heading: "Benefits",
      items: ["Shared accommodation with laundry facilities", "Complimentary meals during shifts", "Airport transfer", "Allowance set out in the internship agreement"],
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "The partner advertises ages 18 to 35. This is the partner's condition, not a French legal limit.",
        "Enrolled in a relevant hospitality, tourism or culinary diploma or degree, at an institution willing to sign the internship agreement.",
        "English proficiency. French is helpful but not required, according to the partner.",
        "Able to show the resources and housing that the visa file asks for.",
      ],
    },
    visa: {
      heading: "Visa and internship rules",
      points: [
        "An internship of more than three months needs a long-stay visa valid as a residence permit (VLS-TS), with the mention trainee (stagiaire). A shorter internship needs a short-stay visa.",
        "The internship agreement is signed by the student, the institution abroad and the host in France. It cannot give the intern the status of an employee. The administration reviews it before the visa is issued, so the host starts this at least two months before the internship.",
        "The initial duration of an internship may not exceed 12 months.",
        "You must show a minimum level of resources and proof of housing in France.",
        "This is different from an employment visa. An intern does not have a work contract, and the internship cannot replace a regular employee.",
      ],
      footnote: "The visa fee and processing time are " + TBC.toLowerCase() + ". France-Visas shows the current fee for your situation. French authorities decide every visa.",
    },
    fees: [
      {
        heading: "Programme fees (advertised)",
        intro: PARTNER_FEE_NOTE,
        columns: ["Item", "Amount", "Currency"],
        rows: [
          ["Registration fee", "400", "USD"],
          ["Placement fee", "1,700", "USD"],
          ["Programme fee", "1,000", "USD"],
          ["Total advertised", "3,100", "USD"],
        ],
        footnote: "Not confirmed as included or excluded: visa fee, airfare, insurance, housing cost and personal expenses. We list each one in writing before you accept.",
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Proof of current enrolment", "Academic transcripts", "Internship agreement signed by you, your institution and the host", "Proof of resources and housing in France", "CV, photographs and English evidence", "Any further documents on the France-Visas checklist"],
    },
    process: partnerProcess,
    videos: [],
    faqs: [
      { q: "Is this a job or an internship?", a: "An internship. Under French law it is a study placement under a three-party agreement and does not make you an employee." },
      { q: "What visa do I need?", a: "For more than three months, a long-stay visa valid as a residence permit with the mention trainee (stagiaire). For a shorter stay, a short-stay visa." },
      { q: "Can a recent graduate apply?", a: "Usually not. The internship agreement needs an institution that you are enrolled at. Ask us about your case before you pay anything." },
      { q: "How much will I receive?", a: "The partner advertises up to EUR 680 a month. The legal minimum in 2026 is EUR 4.50 per hour, and your agreement states the exact amount." },
      { q: "Do I need to speak French?", a: "The partner says French is helpful but not required. English is required." },
    ],
    sources: [
      { label: "Service-Public: foreign intern in France, long-stay visa", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F17312?lang=en" },
      { label: "Justice.fr: stagiaire étranger, visa de long séjour", url: "https://www.justice.fr/fiche/stagiaire-etranger-france-visa-long-sejour-carte-sejour" },
      { label: "France-Visas: student trainee", url: "https://france-visas.gouv.fr/en/stagiaire-etudiant" },
      { label: "Entreprendre Service-Public: minimum internship gratification", url: "https://entreprendre.service-public.gouv.fr/vosdroits/F32131" },
    ],
  },

  /* ───────────────────────── New Zealand ───────────────────────── */
  {
    slug: "new-zealand",
    name: "New Zealand",
    flag: "🇳🇿",
    status: "enquire",
    statusLabel: "Enquire",
    card: {
      category: "Study-linked internship · up to 6 months",
      summary: "Practical work placements for students whose course requires them, under the New Zealand Student and Trainee Work Visa.",
      highlights: ["Visa stay of up to 6 months", "Paid placements must meet NZ minimum wage", "Hosts, fees and intakes to be confirmed"],
    },
    eyebrow: "Pathway page · programme details in preparation",
    title: "Internship in New Zealand for hospitality students",
    subtitle: "New Zealand allows overseas students to do practical work experience that their own course requires. This page explains the visa route and pay rules. We have no confirmed host list, fee or intake dates for it yet, so those are marked to be confirmed.",
    metaDescription: "Internship in New Zealand for overseas students: the Student and Trainee Work Visa, 6-month limit, minimum wage rules and what must be confirmed before you apply.",
    lastReviewed: "9 December 2026",
    heroNote: "No fee is charged until a written offer is confirmed",
    overview: [
      "New Zealand has no general internship visa. An overseas student who needs practical work experience as part of their study or training can apply for a Student and Trainee Work Visa, and the experience must be directly related to the course.",
      "That makes this a study-linked route. It is not open to anyone who only wants work experience, and it depends on your institution confirming that the placement is a course requirement.",
    ],
    keyFacts: [
      { label: "Visa", value: "Student and Trainee Work Visa" },
      { label: "Maximum stay", value: "Up to 6 months for student practical training" },
      { label: "Pay if paid", value: "At least NZD 23.95 per hour (adult minimum)" },
      { label: "Hosts, fees, intakes", value: TBC },
    ],
    terms: {
      heading: "Pay, duration and conditions",
      rows: [
        { label: "Duration", value: "Up to 6 months", note: "This is the visa limit for a student doing practical training. The length of your placement is set by your course and the host." },
        { label: "Paid internship", value: "At least the minimum wage", note: "A paid internship needs a written fixed-term employment agreement. The adult minimum wage is NZD 23.95 per hour from 1 April 2026. A lower training or starting-out rate of NZD 19.16 applies only to eligible workers." },
        { label: "Unpaid internship", value: "Not treated as employment", note: "Volunteers and unpaid interns are not covered by employment law. Whether an unpaid placement is allowed on your visa, and whether it is fair, is checked case by case." },
        { label: "Accommodation and meals", value: TBC },
        { label: "Host employers", value: TBC },
        { label: "Intake dates", value: TBC },
      ],
      footnote: "If an employer deducts accommodation or meals from pay, the deduction and the minimum wage rules apply. We never accept an arrangement that breaks them.",
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "A student whose home course makes practical work experience a requirement. Your institution must be able to confirm this in writing.",
        "The work must be directly related to your study. A hospitality student is placed in a hospitality role, not in unrelated work.",
        "A written offer of practical work experience from the New Zealand host.",
        "Enough money to live on during the stay, or an acceptable sponsor.",
        "Health and character requirements, as for any New Zealand visa.",
        "Age, English level and other partner conditions: " + TBC.toLowerCase() + ".",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "The Student and Trainee Work Visa lets a student stay for up to 6 months to do practical work experience that completes a study or training requirement.",
        "The host or education provider supports the application with a written employment agreement or letter of offer, and the work must be relevant to the student's study.",
        "The visa is for students whose course requires the placement. It is a different route from the Working Holiday Visa, which is limited to citizens of eligible countries.",
        "Immigration New Zealand decides every application. We prepare the file and do not promise approval.",
      ],
      footnote: "Visa fee and processing time: " + TBC.toLowerCase() + ". Immigration New Zealand publishes the current figures.",
    },
    fees: [
      {
        heading: "Costs",
        intro: "We have no partner fee schedule for New Zealand, so nothing is advertised here. Costs are listed in writing before you accept an offer.",
        columns: ["Item", "Amount", "Status"],
        rows: [
          ["Recruitly or partner programme fee", TBC, "Not yet set"],
          ["Visa application fee", TBC, "Set by Immigration New Zealand"],
          ["Airfare, insurance and personal expenses", TBC, "Vary by traveller"],
        ],
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "Letter from your institution confirming the placement is a course requirement", "Academic transcripts", "Written offer or employment agreement from the New Zealand host", "Proof of funds or a sponsor", "Medical and police certificates if asked", "CV and English evidence"],
    },
    process: [
      { t: "Check your course", b: "Send us your course outline. We check whether practical work experience is a requirement and can be confirmed by your institution." },
      { t: "Host match", b: "When a confirmed New Zealand host is available for your field, we put you forward for interview." },
      { t: "Offer and costs in writing", b: "You receive the offer, the pay terms and every cost before you commit." },
      { t: "Visa and travel", b: "We guide the visa file and travel. Immigration New Zealand decides the visa." },
    ],
    videos: [],
    faqs: [
      { q: "Is there an open New Zealand internship I can join now?", a: "Not yet confirmed. We have no verified host list or intake dates for New Zealand, so we take enquiries and tell you when a placement is confirmed." },
      { q: "How long can I stay?", a: "The Student and Trainee Work Visa allows up to 6 months for a student doing practical training." },
      { q: "Do I need to be paid?", a: "A paid internship must meet at least the minimum wage, which is NZD 23.95 per hour from 1 April 2026, with a written fixed-term agreement. Unpaid interns are not employees, and whether an unpaid placement suits your visa is checked case by case." },
      { q: "Can I come as a graduate?", a: "The visa route is for students whose study or training requires the placement. A graduate would need a different route, so ask us before you pay anything." },
      { q: "Can you guarantee the visa?", a: "No. Immigration New Zealand decides every application." },
    ],
    sources: [
      { label: "Immigration New Zealand: Student and Trainee Work Visa", url: "https://www.immigration.govt.nz/new-zealand-visas/apply-for-a-visa/visa-factsheet/student-and-trainee-work-visa" },
      { label: "Immigration New Zealand: visas for working in New Zealand", url: "https://immigration.govt.nz/work/visas-for-working-in-new-zealand" },
      { label: "Employment New Zealand: volunteers, internships and studentships", url: "https://www.employment.govt.nz/starting-employment/types-of-worker/volunteers-internships-and-studentships" },
      { label: "Employment New Zealand: minimum wage from 1 April 2026", url: "https://www.employment.govt.nz/news-and-updates/minimum-wage-is-increasing-on-1-april-2026" },
    ],
  },

  /* ───────────────────────── USA ───────────────────────── */
  {
    slug: "usa",
    name: "United States",
    flag: "🇺🇸",
    status: "enquire",
    statusLabel: "Multiple J-1 programmes",
    card: {
      category: "J-1 Intern and J-1 Trainee",
      summary: "Two J-1 categories, with hospitality placements in several US states. Check which one fits you.",
      highlights: ["J-1 Intern: students and graduates within 12 months", "J-1 Trainee: professionals with experience", "Hospitality, business, IT, engineering and more"],
    },
    eyebrow: "J-1 exchange visitor programmes",
    title: "J-1 internships and traineeships in the USA",
    subtitle: "The United States runs two exchange categories for work-based learning: the J-1 Intern for students and recent graduates, and the J-1 Trainee for people with professional experience. Hospitality placements are advertised below.",
    metaDescription: "J-1 internship and J-1 trainee USA for international students: eligibility, 12 and 18 month limits, hospitality placements, SEVIS and visa fees, and how to apply from Nepal.",
    lastReviewed: "9 December 2026",
    heroNote: "Partner programme fees are shown on this page",
    overview: [
      "Both categories are exchange programmes run under the US State Department. Both need a US sponsor organisation that issues the DS-2019 form, and a signed training plan (DS-7002) that sets out what you will learn. Neither is a way to take an ordinary job.",
      "An internship is education-led: it gives a student practical experience in their field of study. A traineeship is professional training for someone who already has a degree and work experience, to build skills they will use back home.",
    ],
    keyFacts: [
      { label: "J-1 Intern", value: "Up to 12 months" },
      { label: "J-1 Trainee", value: "Up to 18 months" },
      { label: "Hospitality limit", value: "12 months for both" },
      { label: "Sponsor", value: "A State Department designated sponsor" },
    ],
    comparison: {
      heading: "J-1 Intern or J-1 Trainee: which fits you",
      columns: ["", "J-1 Intern", "J-1 Trainee"],
      rows: [
        ["Who it is for", "Currently enrolled at a foreign post-secondary institution, or graduated from one no more than 12 months before the programme start date", "A foreign degree or professional certificate plus at least one year of related work experience outside the USA, or five years of related work experience outside the USA"],
        ["Purpose", "Practical experience that fits your field of study", "Structured training that builds on your existing experience"],
        ["Maximum duration", "Generally 12 months", "Generally 18 months"],
        ["Hospitality and tourism", "12 months at most, per sponsors", "12 months at most, per sponsors"],
        ["Training plan", "DS-7002 signed by you, the host and the sponsor", "DS-7002 signed by you, the host and the sponsor"],
        ["What is not allowed", "Unskilled or casual labour, childcare, elder care, patient care, and more than 20 percent clerical work", "Unskilled or casual labour, childcare, elder care, patient care, and more than 20 percent clerical work"],
      ],
      footnote: "Training must not duplicate your past experience, and trainees cannot fill positions that would otherwise be full-time or part-time jobs. Sponsors may set stricter rules than the State Department.",
    },
    positions: {
      heading: "Fields advertised by the partner",
      items: ["Hospitality and tourism", "Business and marketing", "Finance and accounting", "Design", "Engineering", "Information technology"],
    },
    programmes: {
      heading: "Advertised hospitality placements",
      intro: "Each card is a separate employer offer from the partner's advertisements. Pay, housing and dates belong to that offer only and are not combined. Where start dates have passed, the card says so. Ask us for the next intake.",
      items: [
        {
          id: "front-office",
          title: "Front office internship",
          status: "passed",
          statusLabel: "Advertised start passed",
          summary: "Front office roles at Best Western hotels in Minnesota and Wisconsin.",
          facts: [
            { label: "Advertised start", value: "November 2026" },
            { label: "Incentive", value: "USD 500 for experienced applicants", note: "Advertised. Conditions " + TBC.toLowerCase() + "." },
            { label: "Pay and housing", value: TBC },
          ],
          hosts: [
            { name: "Best Western Plus Chelsea Hotel", place: "Monticello, Minnesota" },
            { name: "Best Western Plus Wausau Tower Inn", place: "Wausau, Wisconsin" },
            { name: "Best Western Derby Inn", place: "Eagle River, Wisconsin" },
            { name: "Best Western Plus Jefferson", place: "Jefferson, Wisconsin" },
            { name: "Best Western Northwoods Lodge", place: "Siren, Wisconsin" },
          ],
        },
        {
          id: "culinary",
          title: "Culinary internship",
          status: "passed",
          statusLabel: "Advertised starts passed",
          summary: "Kitchen placements at resorts and restaurants in six states.",
          facts: [
            { label: "Advertised starts", value: "July to November 2026" },
            { label: "Pay and housing", value: TBC },
          ],
          hosts: [
            { name: "Hyatt Regency Chesapeake Bay", place: "Maryland" },
            { name: "The Greenbrier Resort", place: "West Virginia" },
            { name: "Hyatt Regency Atlanta", place: "Georgia" },
            { name: "Chatham Inn, Relais & Châteaux", place: "Massachusetts" },
            { name: "Whitefish Mountain Resort", place: "Montana" },
            { name: "LPM Boston", place: "Massachusetts", note: "Name as advertised by the partner." },
          ],
        },
        {
          id: "bridgeusa-6-6",
          title: "BridgeUSA 6+6 internship",
          status: "enquire",
          statusLabel: "Advertised 2027 starts",
          summary: "Two seasonal resort placements in 2027. Each is advertised as a 6 month placement.",
          facts: [
            { label: "Grand Hotel, Mackinac Island, Michigan", value: "Culinary USD 16 per hour, F&B USD 16 per hour", note: "Advertised start April 2027, 6 months. Affordable dormitory housing." },
            { label: "Stein Collection, Park City, Utah", value: "Culinary USD 21 per hour, F&B USD 11 per hour plus tips", note: "Advertised start November 2027, 6 months. Affordable shared housing." },
            { label: "Travel reimbursement", value: "USD 500 for successful participants", note: "Advertised. Conditions " + TBC.toLowerCase() + "." },
          ],
          notes: [
            "The partner calls this a 6+6 programme. We have not yet confirmed with the sponsor what the second 6 months means, or what conditions apply to it. Until we do, treat each placement as 6 months. It is not a guaranteed 12-month placement.",
            "Hourly rates are the host's advertised rates before tax. Hours are set by the host and are not guaranteed.",
          ],
        },
        {
          id: "general-hospitality",
          title: "General hospitality internship",
          status: "enquire",
          statusLabel: "Enquire for intake",
          summary: "A 12-month hospitality internship at hosts in several states. Each host sets its own pay, housing and start date.",
          facts: [
            { label: "Locations", value: "California, South Carolina, Utah, Wisconsin and Miami, Florida" },
            { label: "Duration", value: "12 months" },
            { label: "Advertised starts", value: "December 2026, February 2027 and as soon as possible, depending on the host" },
            { label: "Meals", value: "Provided during scheduled shifts" },
            { label: "Housing", value: "Availability and cost vary by host" },
          ],
          notes: ["Do not read these as one combined offer. Pay, benefits and placement are confirmed host by host in your written offer."],
        },
      ],
    },
    candidate: {
      heading: "Who can apply",
      points: [
        "Age 18 or older, with English good enough to work and train in a US workplace.",
        "For the J-1 Intern: currently enrolled at a foreign degree or certificate-granting post-secondary institution, or graduated from one no more than 12 months before the programme start date.",
        "For the J-1 Trainee: a foreign degree or professional certificate plus at least one year of related work experience outside the USA, or five years of related work experience outside the USA.",
        "Training in a field that relates to your studies or professional background.",
        "Sponsors can set extra conditions, such as a completed year of study for interns.",
      ],
    },
    visa: {
      heading: "Visa and immigration",
      points: [
        "You apply for a J-1 visa at a US embassy or consulate with the DS-2019 form from your sponsor, proof that the SEVIS fee is paid, and your training plan.",
        "J-1 medical insurance is required during the programme. Either the sponsor or you arrange it, depending on the programme.",
        "US entry restrictions by nationality change often. We check your passport country against the current rules before you pay any fee, and we do not promise a visa.",
        "The consular officer decides every visa. A refused visa does not make the sponsor's fees refundable unless the offer says so.",
      ],
      footnote: "The US official fees below are separate from the partner's fees.",
    },
    fees: [
      {
        heading: "Hospitality: advertised partner fees",
        intro: PARTNER_FEE_NOTE,
        columns: ["Duration", "Registration", "Programme fee", "SEVIS (as advertised)"],
        rows: [
          ["Up to 5 months", "USD 100", "USD 2,800", "USD 220"],
          ["5.1 to 8 months", "USD 100", "USD 3,300", "USD 220"],
          ["8.1 to 12 months", "USD 100", "USD 4,075", "USD 220"],
        ],
      },
      {
        heading: "Other professional fields: advertised partner fees",
        intro: PARTNER_FEE_NOTE,
        columns: ["Duration", "Registration", "Programme fee", "SEVIS (as advertised)"],
        rows: [
          ["Up to 5 months", "USD 100", "USD 2,900", "USD 220"],
          ["5.1 to 8 months", "USD 100", "USD 3,950", "USD 220"],
          ["8.1 to 12 months", "USD 100", "USD 4,650", "USD 220"],
          ["12.1 to 18 months", "USD 100", "USD 5,150", "USD 220"],
        ],
        footnote: "The 12.1 to 18 month band applies to trainee programmes outside hospitality, since hospitality is limited to 12 months.",
      },
      {
        heading: "Official US costs, checked separately",
        intro: "These are set by US agencies, not by Recruitly or the partner. We checked them on 9 December 2026.",
        columns: ["Cost", "Amount", "Note"],
        rows: [
          ["SEVIS I-901 fee, J-1 intern or trainee", "USD 220", "Paid to the Department of Homeland Security. The reduced USD 35 fee is for au pair, camp counselor and summer work travel only."],
          ["Visa application (MRV) fee", "USD 185", "Paid per applicant to the US embassy system. Non-refundable. Valid for use for one year."],
          ["Visa integrity fee", "USD 250", "Enacted for most non-immigrant visas and reported as being collected at some posts in 2026. Confirm with the US Embassy before you pay."],
          ["J-1 medical insurance", "Varies by plan", "Required during the programme."],
          ["Airfare, housing deposit, personal expenses", "Not included", "Vary by host and city."],
        ],
        footnote: "Do not assume the brochure's USD 220 SEVIS figure applies to every participant. The category and the date decide it.",
      },
    ],
    documents: {
      heading: "Documents you will need",
      items: ["Valid passport", "For interns: proof of enrolment or a degree dated within the last 12 months, and transcripts", "For trainees: degree or professional certificate and proof of work experience", "CV and English evidence", "Training plan (DS-7002) and DS-2019 from the sponsor", "SEVIS fee receipt and visa fee receipt", "Proof of J-1 insurance"],
    },
    process: [
      { t: "Choose Intern or Trainee", b: "Message a counsellor. We check your studies, graduation date and work experience against both categories." },
      { t: "Match with a host", b: "The sponsor and host interview you. A training plan is written and signed by you, the host and the sponsor." },
      { t: "Costs and DS-2019", b: "You receive the written fee schedule. After payment, the sponsor issues the DS-2019." },
      { t: "Visa interview and travel", b: "You pay the SEVIS and visa fees, attend the consular interview, and we help with insurance and travel." },
    ],
    videos: [],
    faqs: [
      { q: "What is the difference between a J-1 Intern and a J-1 Trainee?", a: "An intern is a current student or a graduate of the last 12 months, doing practical experience in their field. A trainee has a degree plus a year of related work, or five years of experience, and does professional training. Interns can stay up to 12 months, trainees up to 18, but hospitality is capped at 12 for both." },
      { q: "Can I extend my hospitality placement beyond 12 months?", a: "No. Sponsors apply a 12-month limit to hospitality and tourism programmes in both categories." },
      { q: "Is the brochure's SEVIS fee of USD 220 correct?", a: "It matches the current official fee for J-1 interns and trainees. A lower fee applies only to au pair, camp counselor and summer work travel participants." },
      { q: "Is the 6+6 programme a 12-month placement?", a: "Not yet confirmed. We are checking with the sponsor what the second 6 months means. Until then, treat each placement as 6 months." },
      { q: "Can you guarantee a J-1 visa?", a: "No. A US consular officer decides each visa, and US entry rules by nationality can change." },
    ],
    sources: [
      { label: "US State Department: J-1 Intern programme", url: "https://j1visa.state.gov/programs/intern" },
      { label: "US State Department: J-1 Trainee programme", url: "https://j1visa.state.gov:443/programs/trainee" },
      { label: "22 CFR 62.22: trainees and interns (eCFR)", url: "https://www.ecfr.gov/current/title-22/chapter-I/subchapter-G/part-62/subpart-B/section-62.22" },
      { label: "ICE: SEVIS I-901 fee rule, USD 220 for J exchange visitors", url: "https://ice.gov/news/releases/new-increased-fees-international-students-exchange-visitors-sevp-certified-schools" },
      { label: "US visa application (MRV) fee information", url: "https://ais.usvisa-info.com/en-gb/iv/information/fee" },
      { label: "Boston University ISSO: visa integrity fee, May 2026", url: "https://www.bu.edu/isso/2026/05/19/visa-integrity-fee/" },
      { label: "Marriott: J-1 hospitality programme limits", url: "https://careers.marriott.com/visa-programs/" },
      { label: "NAFSA: Proclamation 10998 travel restrictions", url: "https://www.nafsa.org/regulatory-information/proclamation-december-16-2025-travel-ban-effective-january-1-2026" },
    ],
  },
];
