// Searchable programme list behind /college-guide. Rows come from two sources:
//  - Georgia: Recruitly's "Study in Georgia" partner sheet (tuition per year, application fee, duration in months).
//  - India: Recruitly's own college fee circulars, plus each college's own published foreign-student fee page where linked in `source`.
// Fees change every intake. Leave `tuition` undefined when no verified figure is held; the page then shows "Contact our counsellor for the updated fee".

export type GuideCountry = "Georgia" | "India" | "United Kingdom" | "Ireland" | "New Zealand";
export type GuideLevel = "Bachelor's" | "Master's" | "PhD";

export interface GuideRow {
  country: GuideCountry;
  university: string;
  city?: string;
  program: string;
  level: GuideLevel;
  months?: number;
  currency?: "USD" | "GEL" | "INR" | "GBP" | "EUR" | "NZD";
  /** Tuition per year, in `currency`. */
  tuition?: number;
  /** Whole-programme fee in `currency`, when the college publishes a total instead of a yearly figure. */
  total?: number;
  applicationFee?: number;
  intakes?: string;
  note?: string;
  source?: string;
}

type G = [university: string, program: string, level: GuideLevel, months: number | undefined, intakes: string, app: number, fee: number | undefined, currency?: "USD" | "GEL"];

const GEORGIA: G[] = [
  ["Alte University (AU)", "Computer Science", "Bachelor's", 48, "Spring, Fall", 200, 3500],
  ["Alte University (AU)", "Medical Doctor (Medicine/MBBS)", "Bachelor's", 72, "Spring, Fall", 200, 5500],
  ["Alte University (AU)", "Doctor of Dental Medicine (Dentistry)", "Bachelor's", 60, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Medical Doctor (Medicine/MBBS)", "Bachelor's", 72, "Spring, Fall", 200, 6500],
  ["University of Georgia (UG)", "Doctor of Dental Medicine (Dentistry)", "Bachelor's", 60, "Spring, Fall", 200, 6000],
  ["University of Georgia (UG)", "Nursing", "Bachelor's", 48, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "Pharmacy", "Bachelor's", 48, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Business Administration (BBA), 4 years", "Bachelor's", 48, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "Business Administration (BBA), 3 years", "Bachelor's", 48, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Information Technology (IT)", "Bachelor's", 48, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Computer Engineering", "Bachelor's", 48, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Electrical and Communication Engineering", "Bachelor's", 48, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Civil Engineering", "Bachelor's", 48, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Business Analytics, 3 years", "Bachelor's", 36, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "Business Analytics, 4 years", "Bachelor's", 48, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "English Philology", "Bachelor's", 48, "Spring, Fall", 200, 4000],
  ["Ilia State University (ISU)", "Medical Doctor (Medicine/MBBS)", "Bachelor's", 72, "Spring, Fall", 200, 6200],
  ["Ilia State University (ISU)", "Business Administration in Management (BBA)", "Bachelor's", 48, "Spring, Fall", 200, 3500],
  ["Ilia State University (ISU)", "Computer Engineering", "Bachelor's", 48, "Spring, Fall", 200, 5000],
  ["Ilia State University (ISU)", "Civil Engineering", "Bachelor's", 48, "Spring, Fall", 200, 4000],
  ["Ilia State University (ISU)", "Electrical and Electronic Engineering", "Bachelor's", 48, "Spring, Fall", 200, 4000],
  ["Ilia State University (ISU)", "Computer Science", "Bachelor's", 48, "Spring, Fall", 200, 4500],
  ["Georgian National University SEU", "Medical Doctor (Medicine/MBBS)", "Bachelor's", 72, "Spring, Fall", 300, 5900],
  ["Georgian National University SEU", "Doctor of Dental Medicine (Dentistry)", "Bachelor's", 60, "Spring, Fall", 300, 4900],
  ["Georgian National University SEU", "Nursing", "Bachelor's", 48, "Spring, Fall", 300, 3500],
  ["University of Georgia (UG)", "Business Administration (MBA)", "Master's", 24, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "Information Technology (IT)", "Master's", 24, "Spring, Fall", 200, 4500],
  ["University of Georgia (UG)", "Philology", "Master's", 24, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "International Business Law", "Master's", 24, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "Educational Administration", "Master's", 24, "Spring, Fall", 200, 4000],
  ["University of Georgia (UG)", "Security Studies", "Master's", 24, "Spring, Fall", 200, 3000],
  ["University of Georgia (UG)", "Global Governance", "Master's", 24, "Spring, Fall", 200, 3000],
  ["University of Georgia (UG)", "Pharmaceutical Chemistry", "Master's", 48, "Spring, Fall", 200, 4500],
  ["Ilia State University (ISU)", "Business Administration (MBA)", "Master's", 24, "Spring, Fall", 200, 4000],
  ["Ilia State University (ISU)", "Public Health and Health Policy (MPH)", "Master's", 24, "Spring, Fall", 200, 3200],
  ["Ilia State University (ISU)", "Applied Genetics (MSc)", "Master's", 24, "Spring, Fall", 200, 3200],
  ["Ilia State University (ISU)", "Atmospheric and Near Space Science", "Master's", 24, "Spring, Fall", 200, 3200],
  ["Georgian National University SEU", "Business Administration (MBA), 2 years", "Master's", 24, "Spring, Fall", 300, 13850],
  ["Georgian National University SEU", "Business Analysis, 2 years", "Master's", 24, "Spring, Fall", 300, 13850],
  ["Georgian National University SEU", "Financial Technology", "Master's", 24, "Spring, Fall", 300, 13850],
  ["Georgian National University SEU", "Data Science", "Master's", 24, "Spring, Fall", 300, undefined],
  ["Georgian National University SEU", "Executive Business Administration, 1 year", "Master's", 12, "Spring, Fall", 300, 13850],
  ["Caucasus University (CU)", "Business Administration (MBA)", "Master's", undefined, "Summer, Fall", 300, 5000],
  ["Caucasus University (CU)", "Information Technology Management", "Master's", undefined, "Summer, Fall", 300, 5500],
  ["Caucasus International University (CIU)", "Global Policy and Security", "Master's", 24, "Spring, Fall", 300, 3000],
  ["Georgian Technical University (GTU)", "Design", "Master's", 24, "Spring, Fall", 200, 12000, "GEL"],
  ["Georgian Technical University (GTU)", "Biomedical Engineering", "Master's", 24, "Spring, Fall", 200, 12000, "GEL"],
  ["Georgian Technical University (GTU)", "Business Administration (MBA), 2 years", "Master's", 24, "Spring, Fall", 200, 12000, "GEL"],
  ["Georgian Technical University (GTU)", "Transportation and Mechanical Engineering", "Master's", 24, "Spring, Fall", 200, 12000, "GEL"],
  ["Georgian Technical University (GTU)", "Viticulture and Enology", "Master's", 24, "Spring, Fall", 200, 12000, "GEL"],
  ["Caucasus University (CU)", "Ph.D. in Economics", "PhD", undefined, "Summer, Fall", 300, 5000],
  ["Caucasus University (CU)", "Ph.D. in Management", "PhD", undefined, "Summer, Fall", 300, 5000],
  ["Georgian Technical University (GTU)", "Biomedical Engineering", "PhD", 36, "Spring, Fall", 200, 12000, "GEL"],
  ["Georgian Technical University (GTU)", "Water Engineering", "PhD", 36, "Spring, Fall", 200, 12000, "GEL"],
  ["Georgian Technical University (GTU)", "Transportation and Mechanical Engineering", "PhD", 36, "Spring, Fall", 200, 12000, "GEL"],
  ["Grigol Robakidze University (GRUNI)", "Business Administration", "PhD", 36, "Spring, Fall", 300, 6000],
  ["Grigol Robakidze University (GRUNI)", "Sustainable Business Management", "PhD", 36, "Spring, Fall", 300, 6000],
];

const georgiaRows: GuideRow[] = GEORGIA.map(([university, program, level, months, intakes, applicationFee, tuition, currency]) => ({
  country: "Georgia", university, city: undefined, program, level, months, intakes, applicationFee,
  tuition, currency: currency ?? "USD", note: applicationFee ? `Application fee ${currency ?? "USD"} ${applicationFee}` : undefined,
}));

const NURSING_NOTE = "Fee includes food and accommodation. Extras: university fee ₹10,000, uniform ₹6,000, hostel deposit ₹10,000.";

const indiaRows: GuideRow[] = [
  { country: "India", university: "Bangalore College of Nursing", city: "Chandapura, Bengaluru", program: "BSc Nursing", level: "Bachelor's", months: 48, currency: "INR", tuition: 370000, note: `Year 1 ₹3,70,000 (female) or ₹3,90,000 (male), then ₹1,65,000 or ₹1,75,000 a year. ${NURSING_NOTE}` },
  { country: "India", university: "Gloria Group of Institutions", city: "Electronic City, Bengaluru", program: "BSc Nursing", level: "Bachelor's", months: 48, currency: "INR", tuition: 275000, note: `Year 1 ₹2,75,000, then ₹1,75,000 a year. ${NURSING_NOTE}` },
  { country: "India", university: "Bharati Vidyapeeth College of Nursing", city: "Pune, Maharashtra", program: "BSc Nursing", level: "Bachelor's", months: 48, currency: "USD", tuition: 3550, note: "Foreign/NRI/PIO category fee for 2025-26 as published by the college.", source: "https://bvuniversity.edu.in/consangli/fee-structure" },
  { country: "India", university: "Krupanidhi College of Nursing", city: "Bengaluru, Karnataka", program: "BSc Nursing", level: "Bachelor's", months: 48 },
  { country: "India", university: "Kasturba Medical College, Manipal", city: "Manipal, Karnataka", program: "MBBS", level: "Bachelor's", currency: "USD", total: 197200, note: "Foreign/NRI category, 2026-27 batch, paid in 4 instalments (first instalment USD 49,450 including a USD 200 refundable deposit). NEET required. Check the college's current fee notice.", source: "https://evbab.manipal.edu/content/dam/manipal/mu/documents/Admissions/adm2026/KMC%20Manipal_UG_2026_Web%20Upload.pdf" },
  { country: "India", university: "Kasturba Medical College, Mangalore", city: "Mangalore, Karnataka", program: "MBBS", level: "Bachelor's", currency: "USD", total: 148000, note: "Foreign/NRI category, 2026-27 batch, paid in 4 instalments (first instalment USD 37,150 including a USD 200 refundable deposit). NEET required. Check the college's current fee notice.", source: "https://evbab.manipal.edu/content/dam/manipal/mu/documents/Admissions/adm2026/KMC%20Mangalore_UG_2026_Web%20Upload.pdf" },
  { country: "India", university: "Yenepoya Nursing College", city: "Mangalore, Karnataka", program: "BSc Nursing", level: "Bachelor's", months: 48, currency: "INR", total: 1215000, note: "Girls ₹12,15,000 and boys ₹14,15,000 over 4 years, from the college's 2026-27 Mangalore campus NRI fee sheet. Check the category that applies to Nepali students.", source: "https://www.yenepoya.edu.in/img/pdf/Mangalore%20Campus%20NRI%20Fee%20Structure%202026-27.pdf" },
  { country: "India", university: "Yenepoya Dental College", city: "Mangalore, Karnataka", program: "BDS", level: "Bachelor's", months: 60, note: "NEET required. Fee on request while we confirm the Foreign/NRI table." },
  { country: "India", university: "M S Ramaiah Medical College", city: "Bengaluru, Karnataka", program: "MBBS", level: "Bachelor's", note: "NEET required." },
  { country: "India", university: "JSS Medical College", city: "Mysuru, Karnataka", program: "MBBS", level: "Bachelor's", currency: "USD", tuition: 46000, note: "NRI/Foreign/PIO seats, plus about ₹1,45,100 of first-year charges, as reported from the JSS AHER 2025-26 and 2026 fee notices. NEET required. Confirm the current notice.", source: "https://findurcollege.com/jss-mbbs" },
  { country: "India", university: "Yenepoya Medical College", city: "Mangalore, Karnataka", program: "MBBS", level: "Bachelor's", currency: "USD", total: 194000, note: "Foreign/NRI category, 5.5 years, paid in 5 instalments. The college's 2025-26 table lists USD 64,000 in year 1 and USD 32,500 for each of the next four instalments. NEET required. Confirm the 2026-27 notice.", source: "https://www.ymc.yenepoya.edu.in/img\\pdf\\PG Medical & MBBS Fee Structure 2025-1.pdf" },
  { country: "India", university: "KLE Academy of Higher Education (J N Medical College)", city: "Belagavi, Karnataka", program: "MBBS", level: "Bachelor's", note: "NEET required." },
  { country: "India", university: "SRM Medical College Hospital", city: "Chennai, Tamil Nadu", program: "MBBS", level: "Bachelor's", note: "NEET required." },
  { country: "India", university: "Sharda University", city: "Greater Noida, Delhi NCR", program: "All programmes except MBBS and PhD", level: "Bachelor's", note: "Sharda's international fee page says students from Nepal, Bhutan and Bangladesh pay the same fees as Indian students for these programmes. MBBS and PhD are excluded, so ask us for the MBBS fee.", source: "https://sharda.ac.in/international-programme-fee" },
  { country: "India", university: "Bharati Vidyapeeth Medical College", city: "Pune, Maharashtra", program: "MBBS", level: "Bachelor's", currency: "USD", tuition: 85050, note: "Foreign/NRI fee per year plus ₹1,12,000 a year, revised up 5% annually. Taken from the Bharati Vidyapeeth Sangli 2025-26 joining instructions; the Pune fee list shows the same figure. NEET required.", source: "https://mchsangli.bharatividyapeeth.edu/media/pdf/Joining_Instructions_MBBS_Course_2025-26_180725.pdf" },
  { country: "India", university: "Symbiosis Medical College for Women", city: "Pune, Maharashtra", program: "MBBS", level: "Bachelor's", note: "NEET required." },
];

// United Kingdom: international (overseas) undergraduate fees for 2026/27 as published by each university. Fees are for the first year;
// both universities say the first-year fee stays the same while you stay on the same course.
const LBORO = "https://lboro.ac.uk/study/undergraduate/fees-funding/fees/international-fees-2026-27/";
const SHEF = "https://www.sheffield.ac.uk/registration/tuitionfees/undergraduate_overseas_students";
const ukRows: GuideRow[] = [
  { country: "United Kingdom", university: "University of Sheffield", city: "Sheffield", program: "Medicine", level: "Bachelor's", months: 60, currency: "GBP", tuition: 47575, note: "2026/27 entrants; the university lists £51,380 a year for 2027/28 entry.", source: SHEF },
  { country: "United Kingdom", university: "University of Sheffield", city: "Sheffield", program: "Dentistry", level: "Bachelor's", months: 60, currency: "GBP", tuition: 50925, note: "2026/27 entrants; the university lists £55,000 a year for 2027/28 entry.", source: SHEF },
  { country: "United Kingdom", university: "University of Sheffield", city: "Sheffield", program: "Most other undergraduate courses", level: "Bachelor's", currency: "GBP", tuition: 25000, note: "Fees run from £25,000 to £32,100 a year depending on the course (2026/27). The figure shown is the lowest.", source: SHEF },
  { country: "United Kingdom", university: "Loughborough University", city: "Loughborough", program: "Computer Science", level: "Bachelor's", currency: "GBP", tuition: 30700, note: "BSc/MSci, 2026/27 entry.", source: LBORO },
  { country: "United Kingdom", university: "Loughborough University", city: "Loughborough", program: "Mechanical Engineering", level: "Bachelor's", currency: "GBP", tuition: 30700, note: "BEng/MEng, 2026/27 entry.", source: LBORO },
  { country: "United Kingdom", university: "Loughborough University", city: "Loughborough", program: "Psychology", level: "Bachelor's", currency: "GBP", tuition: 30700, note: "BSc, 2026/27 entry.", source: LBORO },
  { country: "United Kingdom", university: "Loughborough University", city: "Loughborough", program: "Accounting and Finance", level: "Bachelor's", currency: "GBP", tuition: 25950, note: "BSc, 2026/27 entry.", source: LBORO },
  { country: "United Kingdom", university: "Loughborough University", city: "Loughborough", program: "Management", level: "Bachelor's", currency: "GBP", tuition: 25950, note: "BSc, 2026/27 entry.", source: LBORO },
  { country: "United Kingdom", university: "Loughborough University", city: "Loughborough", program: "Law", level: "Bachelor's", currency: "GBP", tuition: 24700, note: "LLB, 2026/27 entry.", source: LBORO },
  { country: "United Kingdom", university: "Keele University", city: "Keele, Staffordshire", program: "Medicine (MBChB)", level: "Bachelor's", months: 60, currency: "GBP", tuition: 46700, note: "2026/27 entry, set outside Keele's standard fee bands.", source: "https://www.keele.ac.uk/media/courseinformationdocuments/Undergraduate%20International%20Course%20fees%202026-27%20entry.pdf" },
  { country: "United Kingdom", university: "University of Leicester", city: "Leicester", program: "Medicine (MBChB)", level: "Bachelor's", months: 60, currency: "GBP", tuition: 30150, note: "2026/27 entry: £30,150 a year in Years 1 and 2, then £48,900 a year in Years 3 to 5.", source: "https://le.ac.uk/study/undergraduates/fees-funding/tuition-fees" },
  { country: "United Kingdom", university: "University of Manchester", city: "Manchester", program: "Dentistry (BDS)", level: "Bachelor's", months: 60, currency: "GBP", tuition: 38300, note: "2026/27: £38,300 for the pre-clinical Year 1; the clinical Years 2 to 5 are priced at £60,900 a year for those entering Year 2 in 2026.", source: "https://www.manchester.ac.uk/study/undergraduate/courses/2027/00398/bds-dentistry-first-year-entry/application-and-selection/" },
  { country: "United Kingdom", university: "University of Bristol", city: "Bristol", program: "Dentistry (BDS)", level: "Bachelor's", months: 60, currency: "GBP", tuition: 49700, note: "2026/27 entry. Bristol charges the same fee in every year of Dentistry, Medicine and Veterinary Sciences.", source: "https://www.bristol.ac.uk/students/support/finances/tuition-fees/ug/overseas/26-27/2026-starters/" },
];

// Ireland: non-EU (international) undergraduate fees as published by each university. UCC publishes 2027/28 totals (tuition plus
// capitation), which is the year a student applying now would enter; UL's list is for 2026/27. Other Irish universities are added once read from their own pages.
const UCC = "https://www.ucc.ie/en/financeoffice/fees/schedules/internationalundergraduatefees202728/";
const TCD = "https://tcd.ie/academicregistry/assets/PDF/fees-and-payments/ug-25-26.pdf";
const UL = "https://www.ul.ie/gaeilge/group/152/content/100139";
const ucc = (program: string, months: number, tuition: number, note = ""): GuideRow => ({ country: "Ireland", university: "University College Cork (UCC)", city: "Cork", program, level: "Bachelor's", months, currency: "EUR", tuition, note: `Total annual non-EU fee for 2027/28 entry, including capitation.${note ? " " + note : ""}`, source: UCC });
const ieRows: GuideRow[] = [
  ucc("Medicine", 60, 54414),
  ucc("Dentistry", 60, 55214, "Bench fees apply on top."),
  ucc("Nursing (General)", 48, 25614),
  ucc("Pharmacy", 60, 23314),
  ucc("Computer Science", 48, 28314),
  ucc("Commerce", 48, 22814),
  { country: "Ireland", university: "University of Limerick (UL)", city: "Limerick", program: "Nursing (General)", level: "Bachelor's", months: 48, currency: "EUR", tuition: 29000, note: "Non-EU fee for 2026/27 as listed by the university; the same fee is listed for Intellectual Disability and Mental Health nursing.", source: UL },
  ...([
    ["Medicine", 60, 57000, "Listed as a maximum of €57,000."],
    ["Dental Science", 60, 57000, "Listed as a maximum of €57,000."],
    ["Nursing (General)", 48, 24890, ""],
    ["Computer Science", 48, 28900, ""],
    ["Law", 48, 22070, ""],
    ["Pharmacy", 60, 20750, ""],
  ] as [string, number, number, string][]).map(([program, months, tuition, n]): GuideRow => ({ country: "Ireland", university: "Trinity College Dublin", city: "Dublin", program, level: "Bachelor's", months, currency: "EUR", tuition, note: `Non-EU tuition for 2025/26 new entrants, the latest list the university publishes here; confirm the figure for your intake.${n ? " " + n : ""}`, source: TCD })),
  ...([
    ["Nursing (General)", 48, 30050],
    ["Computer Science and Information Technology", 48, 29550],
    ["Commerce", 36, 20650],
  ] as [string, number, number][]).map(([program, months, tuition]): GuideRow => ({ country: "Ireland", university: "University of Galway", city: "Galway", program, level: "Bachelor's", months, currency: "EUR", tuition, note: "International (non-EU) fee for 2027/28 as listed by the university. Galway's Medicine and Pharmacy rows show an obvious error (EUR 350), so ask us for those.", source: "https://www.universityofgalway.ie/courses/fees-and-funding/fees" })),
  ...([
    ["Dublin City University (DCU)", "Dublin", "Nursing (General)", 48],
    ["Dublin City University (DCU)", "Dublin", "Computer Science", 48],
    ["University College Dublin (UCD)", "Dublin", "Medicine", 60],
    ["University College Dublin (UCD)", "Dublin", "Nursing", 48],
    ["University College Dublin (UCD)", "Dublin", "Computer Science", 48],
    ["University of Galway", "Galway", "Medicine (MB BCh BAO)", 60],
    ["University of Galway", "Galway", "Pharmacy", 48],
  ] as [string, string, string, number][]).map(([university, city, program, months]): GuideRow => ({ country: "Ireland", university, city, program, level: "Bachelor's", months, note: "Contact our counsellor for the updated international fee." })),
];

// New Zealand: 2027 estimated annual international tuition (full-time, 120 points) from each university's own fee page.
// Both universities charge a separate compulsory Student Services Fee (Auckland: NZ$1,158 for 2027).
const AKL = "https://www.auckland.ac.nz/en/study/fees-and-money-matters/tuition-fees/international-student-fees/undergraduate-international-fees.html";
const akl = (program: string, tuition: number, note = ""): GuideRow => ({ country: "New Zealand", university: "University of Auckland", city: "Auckland", program, level: "Bachelor's", currency: "NZD", tuition, note: `Estimated 2027 tuition for a full year (120 points), before the Student Services Fee of about NZ$1,158.${note ? " " + note : ""}`, source: AKL });
const nzRows: GuideRow[] = [
  akl("Bachelor of Nursing", 44959, "Shown rounded to the dollar."),
  akl("Bachelor of Health Sciences", 44959),
  akl("Bachelor of Engineering (Honours)", 60910, "Shown rounded to the dollar."),
  akl("Bachelor of Commerce", 51020, "Shown rounded to the dollar."),
  akl("Bachelor of Laws", 49578),
  akl("Bachelor of Architectural Studies", 54755, "Shown rounded to the dollar."),
  akl("Bachelor of Arts", 42236, "Shown rounded to the dollar. Performance and science-based Arts courses cost more."),
  akl("Bachelor of Science", 49582, "Shown rounded to the dollar; the fee runs up to NZ$60,910 depending on the subjects."),
  { country: "New Zealand", university: "University of Otago", city: "Dunedin", program: "Health Sciences First Year (HSFY)", level: "Bachelor's", months: 12, currency: "NZD", tuition: 45415, intakes: "Semester 1", note: "2027 annual fee for 126 points, as listed by the university. Medicine, Dentistry and other degrees are priced separately; ask us.", source: "https://www.otago.ac.nz/courses/fees/international-tuition-fees/health-sciences" },
  { country: "New Zealand", university: "University of Otago", city: "Dunedin", program: "Medicine (MBChB)", level: "Bachelor's", note: "Contact our counsellor for the updated international fee. Places for international students are limited." },
  { country: "New Zealand", university: "University of Otago", city: "Dunedin", program: "Dentistry (BDS)", level: "Bachelor's", note: "Contact our counsellor for the updated international fee." },
];

export const GUIDE_ROWS: GuideRow[] = [...georgiaRows, ...indiaRows, ...ukRows, ...ieRows, ...nzRows];
export const GUIDE_PROGRAMS = Array.from(new Set(GUIDE_ROWS.map((r) => r.program.replace(/, \d years?$/, "")))).sort();

export const formatFee = (r: GuideRow): string =>
  r.total !== undefined ? `${r.currency} ${r.total.toLocaleString("en-US")} total`
    : r.tuition === undefined ? "Contact our counsellor for the updated fee"
    : r.currency === "INR" ? `₹${r.tuition.toLocaleString("en-IN")} (year 1)`
    : `${r.currency} ${r.tuition.toLocaleString("en-US")} / year`;
