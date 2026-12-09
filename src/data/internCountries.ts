import { INTERN_PROGRAMS } from "./internPrograms";
import { INTERN_PATHWAYS } from "./internPathways";

// One entry per internship destination page: /intern-recruitment/:slug.
// To add a country, add an entry here (and its slug to scripts/generate-sitemap.mjs). The page template renders every section that has content.
// Legal facts on a page were checked against the primary source named in `sources`; "per our immigration lawyer" marks what is not yet checked.

export interface InternSource { label: string; url: string }
export interface InternVideo { id: string; title: string }
export interface InternHotelTier { tier: string; beds: string; note: string }
export interface InternLaw { law: string; covers: string }
export interface InternFaq { q: string; a: string }
export type InternStatus = "open" | "upcoming" | "enquire";
export interface InternFact { label: string; value: string; note?: string }
export interface InternHost { name: string; place?: string; note?: string }
/** A table such as a fee schedule. Every cell is a plain string so it can show "To be confirmed". */
export interface InternTable { heading: string; intro?: string; columns: string[]; rows: string[][]; footnote?: string }
/** One placement offer inside a country page, e.g. one USA hotel advertisement. Never merge offers from different employers. */
export interface InternProgramme {
  id: string;
  title: string;
  /** "passed" = the advertised start dates are over; shown as a past intake, never as a vacancy. */
  status: InternStatus | "passed";
  statusLabel: string;
  summary: string;
  facts: InternFact[];
  hosts?: InternHost[];
  notes?: string[];
}

export interface InternCountry {
  slug: string;
  name: string;
  flag: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  metaDescription: string;
  lastReviewed: string;
  /** Directory card: availability is only "open" or "upcoming" when verified. Otherwise "enquire". */
  status: InternStatus;
  statusLabel: string;
  card: { category: string; summary: string; highlights: string[] };
  /** Line under the hero buttons. */
  heroNote: string;
  /** Show the "Request interns as a hotel" button. Only Greece is run as a host-led programme today. */
  hotelCta?: boolean;
  ctaTitle?: string;
  overview: string[];
  /** Short facts shown as tiles under the hero. */
  keyFacts: { label: string; value: string }[];
  /** Section order on the page is fixed by the template; each block renders only when present. */
  positions?: { heading: string; items: string[]; fields?: { heading: string; items: string[] } };
  hosts?: { heading: string; intro: string; items: InternHost[]; footnote?: string };
  terms?: { heading: string; rows: InternFact[]; footnote?: string };
  benefits?: { heading: string; items: string[] };
  programmes?: { heading: string; intro: string; items: InternProgramme[] };
  comparison?: InternTable;
  visa?: { heading: string; points: string[]; footnote?: string };
  fees?: InternTable[];
  documents?: { heading: string; items: string[] };
  candidate?: { heading: string; points: string[] };
  hotelTiers?: { heading: string; intro: string; rows: InternHotelTier[]; footnote: string };
  hostRules?: { heading: string; points: string[] };
  laws?: InternLaw[];
  hostDossier?: string[];
  candidateDossier?: string[];
  process: { t: string; b: string }[];
  videos: InternVideo[];
  videoPlaylistUrl?: string;
  faqs: InternFaq[];
  sources: InternSource[];
}



export const INTERN_COUNTRIES: InternCountry[] = [
  {
    slug: "greece",
    name: "Greece",
    flag: "🇬🇷",
    status: "open",
    statusLabel: "Flagship · 2027 intake open",
    card: {
      category: "European hospitality internship",
      summary: "Structured hotel internships under Greek internship law, with every file prepared and tracked by us.",
      highlights: ["Qualifying 3 to 5-star and boutique hotels", "Internship permit under Law 5038/2023", "No placement fee to students"],
    },
    heroNote: "Zero placement fee to students",
    hotelCta: true,
    ctaTitle: "Ready for the Greece 2027 intake?",
    eyebrow: "Flagship · 2027 intake open",
    title: "Hospitality internship in Greece",
    subtitle: "Structured hotel internships for hospitality, culinary and tourism students from Nepal, India and the GCC. Placed in qualifying hotels under Greek internship law, with every file prepared and tracked by us.",
    metaDescription: "Internship in Greece for hospitality, culinary and tourism students: which hotels qualify, who can apply, the legal basis, documents and process. Zero placement fee to students.",
    lastReviewed: "9 December 2026",
    overview: [
      "Greece treats an internship as an educational placement, not ordinary seasonal work. That means both the host hotel and the student's institution are checked before a visa file is opened, and the internship must match the student's field of study.",
      "We handle that screening. Hotels receive pre-vetted students they interview and approve. Students pay no placement fee, and any third-party cost, such as a visa fee or insurance, is listed in writing before a student accepts a place.",
    ],
    keyFacts: [
      { label: "Track", value: "Hospitality, culinary, tourism" },
      { label: "Hosts", value: "Qualifying 3 to 5-star and boutique hotels" },
      { label: "Permit", value: "Internship permit, Article 114, Law 5038/2023" },
      { label: "Cost to students", value: "No placement fee" },
    ],
    candidate: {
      heading: "Who can apply",
      points: [
        "Currently enrolled in a higher education programme, or graduated within the last 2 years before the application date (per our immigration lawyer; we confirm this against the current rules for each intake).",
        "The internship role must match the student's degree and specialty, for example hospitality management, culinary arts or tourism studies. Consular officers can refuse a file where the link to the degree is weak.",
        "A three-party internship agreement is signed by the student, the sending institution and the host hotel. It sets out learning objectives, supervision, working hours, duration and legal status.",
        "The sending institution must be state-accredited or licensed.",
      ],
    },
    hotelTiers: {
      heading: "Which hotels can host interns",
      intro: "Not every accommodation business qualifies. Hostels, motels, room rentals and short-term lets are not eligible. A host must be a main hotel establishment with fully operating departments (food and beverage, front office, housekeeping, kitchen) that match the intern's specialty, and must meet one of these:",
      rows: [
        { tier: "5-star hotel", beds: "50 beds or more", note: "All departments operating" },
        { tier: "4-star hotel", beds: "60 beds or more", note: "All departments operating" },
        { tier: "3-star hotel", beds: "110 beds or more", note: "All departments operating" },
        { tier: "4 or 5-star boutique hotel", beds: "No minimum", note: "Needs the official boutique hotel mark from the Hellenic Chamber of Hotels" },
      ],
      footnote: "These criteria come from Joint Ministerial Decision 9319/1.6.2021 of the Ministry of Tourism. Small luxury properties with the boutique mark can qualify even below the bed minimums.",
    },
    hostRules: {
      heading: "Rules hosts must follow",
      points: [
        "Interns may not exceed 17% of the business's staff at any one time, and never more than 40 interns at the same time. This stops trainees replacing regular staff.",
        "Because the 17% is counted against current staff, a hotel applying in winter has a smaller allowance than in peak summer.",
        "The hotel registers every intern, and any later change to the schedule or contract, in the Ministry of Labour's ERGANI II system before the intern's first shift.",
        "The intern works in a department that matches their specialty, under the supervision of a named member of staff.",
      ],
    },
    laws: [
      { law: "Directive (EU) 2016/801", covers: "EU rules on entry and residence of non-EU nationals for research, study, training and voluntary service." },
      { law: "Law 5038/2023 (Migration Code), Article 114", covers: "Internship national entry visa and residence permit (type H.4). Article 115 sets out grounds for refusal or withdrawal." },
      { law: "Presidential Decree 62/2025 (Labour Code), Article 138", covers: "Employers must register interns, and any change, in ERGANI II before the internship starts. The 17% and 40-intern ceiling also appears in this decree and in JMD 9319/2021." },
      { law: "Joint Ministerial Decision 9319/2021 (Ministry of Tourism)", covers: "Which hotels and tourism businesses may host interns, and the training programme they must follow." },
    ],
    hostDossier: [
      "Legal entity registration and tax details",
      "Valid tourism operating licence and star-rating certificate",
      "Proof of bed capacity, or the Hellenic Chamber of Hotels boutique mark",
      "A current ERGANI staff extract, used to check the 17% and 40-intern allowance",
      "Department breakdown, role descriptions and named supervisors",
      "Housing details, if the hotel provides staff accommodation",
    ],
    candidateDossier: [
      "Proof that the sending institution is state-accredited or licensed",
      "Certificate of current enrolment, or degree certificate dated within the last 24 months",
      "Curriculum mapping that shows the internship matches the field of study",
      "Passport, photographs and the documents on the consulate's checklist",
    ],
    process: [
      { t: "Apply and screen", b: "Send us your details. We check your degree, institution and field against the internship rules." },
      { t: "Match and interview", b: "We shortlist you to qualifying hotels. The hotel interviews online and approves the interns it wants." },
      { t: "Agreement and registration", b: "The three-party agreement is signed and the hotel registers the placement in ERGANI II." },
      { t: "Visa and arrival", b: "We prepare the visa file, coordinate travel and insurance, and stay in contact during the placement." },
    ],
    videos: [{ id: "Q4FKkJZg1WQ", title: "Student introduction for the Greece internship" }],
    videoPlaylistUrl: "https://www.youtube.com/playlist?list=PLGaZuhTkaUEQ",
    faqs: [
      { q: "Is the internship paid?", a: "Pay, accommodation and meals are agreed with the host and confirmed in writing before a student is selected. We do not quote a figure until the host has confirmed it." },
      { q: "Do students pay Recruitly a placement fee?", a: "No. Hosts pay an agreed service fee for confirmed placements. Third-party costs such as visa fees, insurance and flights are listed in writing before a student accepts." },
      { q: "Can recent graduates apply, or only current students?", a: "Current students and recent graduates can apply. For graduates we work to a 24-month window from the degree date and confirm it against the current rules for each intake. The internship must match the degree." },
      { q: "Which hotels can host interns?", a: "Qualifying 3, 4 and 5-star main hotels with fully operating departments, plus 4 and 5-star boutique hotels with the Hellenic Chamber of Hotels mark. Hostels and room rentals cannot host." },
      { q: "Can you guarantee a visa?", a: "No. The Greek authorities decide every visa. We prepare complete files and tell you early if a file is weak." },
    ],
    sources: [
      { label: "Law 5038/2023, Migration Code (Government Gazette A 81/2023)", url: "https://www.e-nomothesia.gr/index.php/n-5038-2023.html" },
      { label: "Presidential Decree 62/2025, Labour Code (Government Gazette A 121/2025)", url: "https://www.elinyae.gr/ethniki-nomothesia/pd-622025-fek-121a-1172025" },
      { label: "Ministry of Tourism: host criteria under JMD 9319/2021", url: "https://mintour.gov.gr/prosklisi-toyristikon-epicheiriseon-gia-symmetochi-sto-programma-praktikis-askisis-theroys-2023/" },
      { label: "Ministry of Tourism: general terms, 17% and 40-person ceiling", url: "https://gnto.gov.gr/wp-content/uploads/2025/03/PARARTIMA-I_GENIKOI-OROI-PRAKTIKIS-ASKISIS.pdf" },
      { label: "Hellenic Chamber of Hotels: boutique hotel exception", url: "https://www.grhotels.gr/praktiki-askisi-spoudaston-spoudastrion-kai-katartizomenon-iek-tourismou-ypourgeiou-tourismou-therous-2024/" },
    ],
  },
  ...INTERN_PROGRAMS,
  ...INTERN_PATHWAYS,
];

export const getInternCountry = (slug: string | undefined) =>
  INTERN_COUNTRIES.find((c) => c.slug === (slug ?? "").toLowerCase());
