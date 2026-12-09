import type { CountryIntel } from "./types";

// Checked 2026-12-09 against the universities' own international-admission pages. Dates and fees the universities
// do not publish on those pages are not shown as facts; the pages say who to ask instead.
export const INDIA_INTEL: CountryIntel = {
  slug: "india", name: "India", verifiedOn: "2026-12-09",
  notices: [
    {
      title: "Medicine (MBBS, BDS) in India is allocated by NEET rank and counselling",
      body: "Manipal states that all general, foreign and NRI admissions to MBBS and BDS are based on the rank in NEET and on online counselling and seat allotment. There is no direct-admission route, so a foreign applicant must sit NEET and join the counselling process. Plan for the exam date and registration window before you promise a student a place.",
      sourceUrl: "https://manipal.edu/mu/admission/international-students.html", sourceLabel: "Manipal Academy of Higher Education, international students",
    },
    {
      title: "Foreign-national seats are limited, and tourist visas are not accepted",
      body: "Manipal reserves 15% of seats in each programme for the Foreign / NRI category, and Symbiosis reserves 20% of the intake of each programme for international students. Manipal does not admit students who are on a tourist visa, and requires international students to register online with the foreigners' registration office within 14 days of arrival. Check with us how these rules apply to a Nepali citizen before you apply.",
      sourceUrl: "https://manipal.edu/mu/admission/international-students/who-can-apply.html", sourceLabel: "Manipal, Foreign / NRI category: who can apply",
    },
  ],
  universities: [
    {
      slug: "vit-vellore", name: "Vellore Institute of Technology (VIT)", city: "Vellore", type: "Private",
      programs: ["B.Tech across VIT Vellore, Chennai, Andhra Pradesh and Bhopal", "Non-engineering undergraduate programmes", "Integrated and postgraduate programmes"],
      intakes: [
        { label: "B.Tech, foreign applicants (repeats yearly)", kind: "deadline", opens: null, deadline: "07-15", note: "The last date on the 2025/26 page was 15 July 2025. We have not seen the 2027 date, so confirm it. VIT gives direct admission to foreign applicants with no entrance exam.", sourceUrl: "https://admissions.vit.ac.in/ugforeignapplication" },
        { label: "Non-engineering undergraduate programmes, foreign applicants (repeats yearly)", kind: "deadline", opens: null, deadline: "08-31", note: "The last date to apply online was 31 August in both 2025 and 2026.", sourceUrl: "https://admissions.vit.ac.in/non-engg-ug-foreign-applications/login" },
        { label: "Integrated M.Tech (5 year), foreign applicants (repeats yearly)", kind: "deadline", opens: null, deadline: "06-30", note: "From the 2026 integrated-programmes page. Confirm the 2027 date.", sourceUrl: "https://vit.ac.in/admissions/international/integrated" },
      ],
      applicationFee: "About USD 50", applicationFeeNote: "Listed by an education portal, not on the VIT pages we read. Confirm on the application form.",
      tuition: "Ask your counsellor for the current foreign-student fee sheet", tuitionNote: "VIT publishes the fee structure on its international fee page, which we could not read. We will add the confirmed 2026/27 figure.",
      english: "Applicants must show English proficiency, usually through English-medium schooling.",
      process: ["Choose the campus and programme.", "Apply on the foreign-student portal before the programme's last date.", "Upload the qualification documents; foreign boards follow VIT's equivalence rules.", "Receive the admission decision and report with original documents, passport and visa copies."],
      notes: ["Admission is direct and merit-based, and seats are allotted first come, first served, so apply early."],
      officialUrl: "https://vit.ac.in/admissions/international/overview/", verified: "partial",
    },
    {
      slug: "manipal-academy-of-higher-education", name: "Manipal Academy of Higher Education (MAHE)", city: "Manipal", type: "Private",
      programs: ["MBBS, BDS", "B.Tech and other engineering programmes", "Health science, management, design and law programmes"],
      intakes: [
        { label: "Foreign / NRI category admission", kind: "rolling", opens: null, deadline: null, note: "Medical programmes follow the NEET counselling calendar. Other programmes follow MAHE's published admission calendar for the year. The dates were not on the international pages we read, so confirm them with the admissions office.", sourceUrl: "https://www.manipal.edu/admissions/student-categories/international-admissions" },
      ],
      applicationFee: "About INR 800", applicationFeeNote: "Listed by an education portal, not on the MAHE pages we read. Confirm on the application form.",
      tuition: "Ask your counsellor for the current Foreign / NRI fee sheet", tuitionNote: "MAHE publishes fees and refund rules on its Fees and Refunds page. We will add the confirmed 2026/27 figures.",
      english: "Set by programme; see the eligibility page for the programme you want.",
      process: ["Check the eligibility for your programme and qualification (foreign boards have an equivalence table).", "Apply online under the Foreign / NRI category.", "For MBBS and BDS, register for NEET and take part in counselling.", "On arrival, hold a student visa where one is required and register with the foreigners' registration office within 14 days."],
      notes: ["MAHE encourages international students to also look at the Government of India's Study in India and DASA schemes."],
      officialUrl: "https://www.manipal.edu/admissions/student-categories/international-admissions", verified: "partial",
    },
    {
      slug: "symbiosis-international", name: "Symbiosis International (Deemed University)", city: "Pune", type: "Private",
      programs: ["BBA, BCA and other undergraduate programmes", "Engineering and law programmes", "Postgraduate programmes"],
      intakes: [
        { label: "International admission through the Symbiosis Centre for International Education", kind: "rolling", opens: null, deadline: null, note: "Foreign nationals are exempt from the SET and SITEEE tests and apply through SCIE. SCIE publishes its own dates; we could not read them, so confirm them before you quote a deadline.", sourceUrl: "https://www.set-test.org/index.php/international-students" },
      ],
      applicationFee: "Ask your counsellor", applicationFeeNote: "Not stated on the pages we read.",
      tuition: "Ask your counsellor for the current international fee sheet", tuitionNote: "Fees are published by SCIE per programme. We will add the confirmed 2026/27 figures.",
      english: "Set by programme; check SCIE's eligibility page.",
      process: ["Choose the programme and institute.", "Apply on the SCIE online portal (not the SET portal).", "Submit the academic documents and the equivalence certificate if your board is a foreign board.", "Receive the offer and complete admission with the original documents."],
      notes: ["SCIE earmarks 20% of each programme's intake for international students."],
      officialUrl: "https://www.set-test.org/index.php/international-students", verified: "partial",
    },
  ],
};
