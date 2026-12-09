import type { CountryIntel } from "./types";

// Checked 2026-12-09 against the universities' own admission pages. Anything a university does not publish is null.
// Tuition is shown only where the university states it, with the academic year it names.
export const LITHUANIA_INTEL: CountryIntel = {
  slug: "lithuania", name: "Lithuania", verifiedOn: "2026-12-09",
  notices: [],
  universities: [
    {
      slug: "vilnius-university", name: "Vilnius University", city: "Vilnius", type: "Public",
      programs: ["Bachelor's, integrated and master's programmes taught in English (70+)"],
      intakes: [
        { label: "Autumn 2027, applicants from non-EU/EFTA countries", kind: "deadline", opens: null, deadline: null, opensDate: "2026-12-01", deadlineDate: "2027-05-01", note: "One intake a year. The 2027/28 admissions round opens on 1 December 2026.", sourceUrl: "https://www.vu.lt/en/studies" },
        { label: "Autumn 2027, EU/EFTA citizens and non-EU/EFTA applicants with an unused 90-day visa-free period", kind: "deadline", opens: null, deadline: null, opensDate: "2026-12-01", deadlineDate: "2027-07-01", note: "The faculty pages also list citizens of Armenia, Azerbaijan, China, Kazakhstan, Türkiye and Uzbekistan in this group.", sourceUrl: "https://www.evaf.vu.lt/testas12" },
      ],
      applicationFee: "EUR 100", applicationFeeNote: "Per application, with up to three programme choices in one application. Non-refundable, and the application is processed only after the fee arrives.",
      tuition: "2026/27 confirmed, per year for non-EU students: Economics and Investment EUR 3,540; Software Engineering EUR 4,560; Career Education (master's) EUR 5,770", tuitionNote: "Prices differ by programme. We will update when the university publishes 2027/28 prices.",
      english: "A B2 certificate: IELTS Academic 6.5, TOEFL iBT 81, PTE Academic 59, Duolingo 120 or LanguageCert IESOL B2. Exempt if your previous studies were in English or English is your first language. Some programmes set their own level.",
      process: ["Choose up to three programmes and check their requirements.", "Prepare the documents; official transcripts may need to be sent directly to the Office of International Admissions.", "Pay the application fee and submit the application on apply.vu.lt.", "The application is assessed (the university says within 30 calendar days of receiving all documents). Confirm acceptance within 7 working days.", "Pay the annual tuition fee within 15 calendar days of the offer, then receive help with the temporary residence permit and arrival."],
      notes: ["Non-EU/EFTA applicants: the gap between your last secondary or higher qualification and your application may not exceed 5 years, and work experience does not cover the gap.", "Medicine and Dentistry students must take the Lithuanian language course for 6 consecutive semesters."],
      officialUrl: "https://www.vu.lt/en/studies", verified: "official",
    },
    {
      slug: "lithuanian-university-of-health-sciences", name: "Lithuanian University of Health Sciences (LSMU)", city: "Kaunas", type: "Public",
      programs: ["Medicine (6 years)", "Odontology (5 years)", "Pharmacy (5 years)", "Veterinary Medicine (6 years)", "Health-science bachelor's and master's programmes in English"],
      intakes: [
        { label: "2027 intake: application and entrance tests", kind: "deadline", opens: null, deadline: null, opensDate: "2026-11-01", deadlineDate: "2027-07-06", exam: "Online tests and motivational interviews from 12 Jan to 15 Jul 2027 (Medicine tests 21 Jan, 25 Feb, 18 Mar, 8 Apr and 29 Apr 2027)", note: "The online system closes on 6 July 2027 at 00:00. Studies start on 1 September. Apply early: tests are held on fixed dates and places fill in order.", sourceUrl: "https://lsmu.lt/en/?p=12860" },
      ],
      applicationFee: "EUR 150", applicationFeeNote: "Non-refundable. After you receive the offer letter an invoice for a non-refundable EUR 250 registration fee follows.",
      tuition: "Medicine EUR 12,800 a year for years I to III and EUR 13,300 for years IV to VI (2026/27 price list)", tuitionNote: "For non-EU citizens in Medicine, Odontology, Pharmacy and Veterinary Medicine the deposit after acceptance is half of the yearly tuition.",
      english: "A certificate (for example IELTS, PTE or Duolingo) or the university's own English test if you have none.",
      process: ["Apply at apply.lsmuni.lt and upload the documents: school-leaving certificate with legalisation (apostille or double legalisation) and an English translation, transcripts showing Biology and Chemistry, English proof, motivation letter, passport, a 3x4 cm photo and the fee receipt.", "Sit the online entrance test (90 minutes: 30 Biology and 30 Chemistry questions) and the motivational interview.", "Receive the offer letter, then pay the registration fee and deposit and sign the study contract.", "Arrive for registration week, a week before studies start on 1 September."],
      notes: ["The tests can be skipped by applicants with qualifying A-Level, IB, UCAT or MCAT results listed on the page.", "The LSMU medicine page labels this calendar the 2026/2027 cycle but its dates run to July 2027, so we list it as the 2027 intake. Confirm with the admissions office."],
      officialUrl: "https://lsmu.lt/en/?p=12860", verified: "official",
    },
    {
      slug: "kaunas-university-of-technology", name: "Kaunas University of Technology (KTU)", city: "Kaunas", type: "Public",
      programs: ["50+ English-taught bachelor's and master's programmes in engineering, informatics, business and more"],
      intakes: [
        { label: "Autumn intake (international applicants, repeats yearly)", kind: "window", opens: "10-15", deadline: "06-01", note: "As published for the 2026/27 intake: 15 October 2025 to 1 June 2026, studies start 1 September. We have not seen the dates for 2027/28 on the page, so confirm them.", sourceUrl: "https://admissions.ktu.edu/bachelor/" },
      ],
      applicationFee: "Charged per application (amount on your invoice)", applicationFeeNote: "Non-refundable once the application is registered. KTU issues a personal invoice with the amount and a reference number after you apply. The EUR 100 figure on its page is for transfer applications.",
      tuition: "2026/27: Business, Economics, Communication and similar EUR 3,250 a year; Engineering, Technology, Informatics and sciences EUR 4,201 a year; Architecture EUR 5,676 a year", tuitionNote: "The first year (60 credits) must be paid before arrival in Lithuania. Later years can be paid per semester.",
      english: "CEFR B2, or IELTS 5.5 overall (no part below 5.5), or TOEFL iBT 75, taken within two years. Without a certificate KTU may give a free online exam.",
      process: ["Apply at apply.ktu.edu with up to three programme choices.", "Upload the documents: passport, photo, school-leaving certificate and supplement, English certificate if you have one, and the Lithuanian equivalence (SKVC) certificate if you already have it.", "Pay the application fee using the reference on your invoice.", "Results come after the application period closes and all applications are reviewed."],
      notes: ["Every applicant is automatically considered for a partial tuition waiver. No separate application or deadline is stated.", "Entry requires secondary education with more than 60% in each entry subject plus an accepted exam or the KTU entrance exam."],
      officialUrl: "https://admissions.ktu.edu/bachelor/", verified: "official",
    },
    {
      slug: "vilnius-tech", name: "VILNIUS TECH (Vilnius Gediminas Technical University)", city: "Vilnius", type: "Public",
      programs: ["Bachelor's and master's programmes in English: engineering, IT, business, architecture, transport"],
      intakes: [
        { label: "Autumn intake, applicants from non-EU countries (repeats yearly)", kind: "deadline", opens: null, deadline: "06-15", note: "From the university's English-programmes page, which is labelled 2025/26. Confirm the 2027 date.", sourceUrl: "https://vilniustech.lt/for-international-students/admission/application-procedure/9598" },
        { label: "Autumn intake, applicants from EU countries (repeats yearly)", kind: "deadline", opens: null, deadline: "08-01", sourceUrl: "https://vilniustech.lt/for-international-students/admission/application-procedure/9598" },
      ],
      applicationFee: "EUR 100", applicationFeeNote: "Non-refundable. A EUR 200 registration fee is paid with the first tuition payment after the acceptance letter.",
      tuition: "Non-EU bachelor's: Business and related EUR 3,950; Engineering, IT and Technologies EUR 4,950; Architecture years 1 to 4 EUR 6,250. Master's: Engineering, IT and Technologies EUR 6,450", tuitionNote: "The fee page's text and its listing label disagree about the academic year (2026/27 or 2027/28), so confirm the figure for your intake. First-year non-EU students are invoiced before the residence permit application.",
      english: "IELTS Academic 5.5 (no section below 5.5), TOEFL iBT 70, FCE 160 or CAE grade C. Exempt if your previous studies were fully in English.",
      process: ["Apply online and pay the EUR 100 application fee.", "Receive the acceptance letter and pay the EUR 200 registration fee with the first tuition payment.", "Pay the first-year tuition invoice before you start the temporary residence permit application."],
      notes: ["The university offers tuition-free and 50% or 25% partial scholarships for first-year bachelor's and master's applicants. For 2026/27 the scholarship deadline was 20 April 2026, much earlier than the application deadline.", "Continuing students pay before 15 September (autumn) and 15 February (spring)."],
      officialUrl: "https://vilniustech.lt/for-international-students/admission/application-procedure/9598", verified: "partial",
    },
  ],
};
