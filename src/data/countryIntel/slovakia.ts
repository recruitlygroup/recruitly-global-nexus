import type { CountryIntel } from "./types";

// Checked 2026-12-09 against the faculties' own admission pages for the 2027/28 intake (STU: 2027/28 programme page).
// Anything a faculty does not publish is null. Tuition is shown only where the faculty states it.
export const SLOVAKIA_INTEL: CountryIntel = {
  slug: "slovakia", name: "Slovakia", verifiedOn: "2026-12-09",
  notices: [],
  universities: [
    {
      slug: "comenius-university-faculty-of-medicine", name: "Comenius University, Faculty of Medicine (Bratislava)", city: "Bratislava", type: "Public",
      programs: ["General Medicine (6 years)", "Dentistry (5 years)"],
      intakes: [
        { label: "IB Diploma route (no entrance exam)", kind: "window", opens: null, deadline: null, opensDate: "2026-11-19", deadlineDate: "2026-12-31", note: "Only for holders of an eligible International Baccalaureate Diploma.", sourceUrl: "https://www.fmed.uniba.sk/en/study/for-applicants/admission-process" },
        { label: "March entrance exam", kind: "window", opens: null, deadline: null, opensDate: "2027-01-01", deadlineDate: "2027-02-21", exam: "General Medicine 15 Mar 2027, Dentistry 16 Mar 2027 (online)", note: "Documents and the admission fee must be received by the deadline.", sourceUrl: "https://www.fmed.uniba.sk/en/study/for-applicants/admission-process" },
        { label: "August entrance exam", kind: "window", opens: null, deadline: null, opensDate: "2027-03-17", deadlineDate: "2027-07-25", exam: "General Medicine 16 Aug 2027, Dentistry 17 Aug 2027 (online or in person in Bratislava)", sourceUrl: "https://www.fmed.uniba.sk/en/study/for-applicants/admission-process" },
      ],
      applicationFee: "EUR 85", applicationFeeNote: "Per application, non-refundable. Applying to both programmes means two payments. You are admitted to the exam only after the fee is registered.",
      tuition: "General Medicine EUR 13,500 a year; Dentistry EUR 15,900 a year (2027/28)", tuitionNote: "Fixed for the standard length of study. Paid in full by the enrolment date, in instalments if you wish.",
      english: "No English certificate required.",
      process: ["Choose the exam sitting and register in the online application.", "Upload a passport scan, your secondary school diploma (or an official school letter) and proof of the admission fee.", "Sit the entrance exam. Results are published within 30 days.", "The Dean's Admissions Committee meets at the end of March (March exam) or end of August (August exam).", "If admitted, pay the tuition and enrol in September 2027. By enrolment day provide a notarised Slovak translation of your birth certificate, a medical fitness certificate, proof of hepatitis B vaccination and a recognition (nostrification) statement."],
      notes: ["Earlier faculty pages showed a EUR 99 application fee for the 2026 intake. The 2027/28 page says EUR 85.", "If you choose an in-person August exam you must say so in the e-application, otherwise you are placed in the online group."],
      officialUrl: "https://www.fmed.uniba.sk/en/study/for-applicants/admission-process", verified: "official",
    },
    {
      slug: "jessenius-faculty-of-medicine-martin", name: "Comenius University, Jessenius Faculty of Medicine (Martin)", city: "Martin", type: "Public",
      programs: ["General Medicine (6 years, in English)"],
      intakes: [
        { label: "Test sitting 1", kind: "window", opens: null, deadline: null, opensDate: "2026-12-01", deadlineDate: "2027-02-28", exam: "20 Mar 2027 (online)", note: "A second version of this page shows the window ending 6 March 2027. Apply by 28 February to be safe.", sourceUrl: "https://www.jfmed.uniba.sk/en/study/applicants/application-process" },
        { label: "Test sitting 2", kind: "window", opens: null, deadline: null, opensDate: "2027-03-01", deadlineDate: "2027-06-13", exam: "26 Jun 2027 (online)", sourceUrl: "https://www.jfmed.uniba.sk/en/study/applicants/application-process" },
        { label: "Test sitting 3", kind: "window", opens: null, deadline: null, opensDate: "2027-06-14", deadlineDate: "2027-07-24", exam: "6 Aug 2027", note: "The faculty says the August and September sittings are for applicants who do not need a national visa or residence permit, or already hold one.", sourceUrl: "https://www.jfmed.uniba.sk/en/study/applicants/application-process" },
        { label: "Test sitting 4", kind: "window", opens: null, deadline: null, opensDate: "2027-08-01", deadlineDate: "2027-08-31", exam: "2 Sep 2027 (in person only)", sourceUrl: "https://www.jfmed.uniba.sk/en/study/applicants/application-process" },
      ],
      applicationFee: "EUR 70", applicationFeeNote: "Payable when you submit the application.",
      tuition: "EUR 11,500 a year", tuitionNote: "Paid by bank transfer from a payment order generated in the application system, before the semester starts in mid-September 2027.",
      english: "The faculty publishes no English test requirement.",
      process: ["Submit the online application in the faculty's application system.", "Upload a passport or ID scan and proof of the EUR 70 payment (plus an IB Diploma copy only if you want bonus points).", "Sit the admission test in biology and chemistry.", "Results are posted by your e-application number, and the written decision follows within 30 days of the test.", "Provide the end-of-secondary-education certificate and a medical fitness certificate, then pay the tuition before the semester starts."],
      notes: ["Jessenius is one of two Comenius University faculties teaching General Medicine in English.", "The faculty's page says testing is online in March, June and August, and also that it is in person only for the September sitting. Confirm the format for your sitting with the faculty."],
      officialUrl: "https://www.jfmed.uniba.sk/en/study/applicants/application-process", verified: "official",
    },
    {
      slug: "upjs-faculty-of-medicine-kosice", name: "P. J. Šafárik University, Faculty of Medicine (Košice)", city: "Košice", type: "Public",
      programs: ["General Medicine (6 years)", "Dental Medicine (5 years)"],
      intakes: [
        { label: "June entrance exam", kind: "deadline", opens: null, deadline: null, deadlineDate: "2027-06-02", exam: "16 Jun 2027 (Košice)", note: "Deadline is for applicants without a representative; the postmark date counts. With a representative the deadline follows the contract.", sourceUrl: "https://www.upjs.sk/lekarska-fakulta/en/applicants/entrance-examination/" },
        { label: "August entrance exam", kind: "deadline", opens: null, deadline: null, deadlineDate: "2027-08-10", exam: "24 Aug 2027 (Košice)", note: "Same rules as the June sitting.", sourceUrl: "https://www.upjs.sk/lekarska-fakulta/en/applicants/entrance-examination/" },
      ],
      applicationFee: "EUR 30", applicationFeeNote: "Entrance exam fee, non-refundable, for every applicant.",
      tuition: "General Medicine EUR 13,000 a year and Dental Medicine EUR 13,500 a year for students admitted in 2025/26 and 2026/27", tuitionNote: "From the 2026/27 fee decision. We will update when the 2027/28 decision is published. Paid in two instalments (for 2026/27: 31 August 2026 and 1 March 2027).",
      english: "The programme is taught in English and the faculty asks for a good command of English. No certificate is listed; the entrance test is the written Biology and Chemistry exam.",
      process: ["Fill in the application electronically (e-prihlaska.upjs.sk), print and sign it.", "Post the signed form with: the attachment, a medical fitness certificate (dated within 3 months), a passport or ID copy, proof of fee payment, and your school leaving certificate with grades, apostilled and with a notarised Slovak translation.", "Documents must reach the Study Department in Košice by the deadline. Late applications are not accepted.", "Sit the written test: 200 multiple-choice questions, 100 biology and 100 chemistry, 2.5 hours, no negative marking. The usual pass mark is 75%."],
      notes: ["The faculty page does not state the academic year in its text. The attached form is named 2027_2028, so we list these dates for the 2027/28 intake. Confirm with the faculty.", "Places listed: 210 in General Medicine and 30 in Dental Medicine."],
      officialUrl: "https://www.upjs.sk/lekarska-fakulta/en/applicants/entrance-examination/", verified: "official",
    },
    {
      slug: "stu-bratislava-fiit", name: "Slovak University of Technology, FIIT (Bratislava)", city: "Bratislava", type: "Public",
      programs: ["Informatics (BSc, 3 years, in English)"],
      intakes: [
        { label: "Bachelor Informatics, 2027/28", kind: "deadline", opens: null, deadline: null, deadlineDate: "2027-02-28", exam: "Online maths test 12 Mar 2027; online interview 15 to 17 Mar 2027", note: "The page does not state when the e-application opens.", sourceUrl: "https://www.fiit.stuba.sk/en/bc/2229" },
      ],
      applicationFee: "EUR 60", applicationFeeNote: "Admission fee, paid by bank transfer or postal order.",
      tuition: "EUR 4,000 tuition plus EUR 3,500 administrative fee a year (2027/28)", tuitionNote: "For the 2026/27 intake the same faculty listed EUR 7,500 a year.",
      english: "CEFR B2 or higher, for example IELTS Academic 5.5 or TOEFL 4.0 or an equivalent certificate.",
      process: ["Complete the electronic application in the university's academic information system.", "Pay the admission fee.", "Sit the mandatory online mathematics test and the online interview. Applicants are ranked by score and there are no subject or GPA prerequisites.", "The admissions committee decides. Planned intake is 50 students."],
      notes: ["STU has several faculties. Fees and deadlines differ by faculty and programme, and some English-language master's programmes are published as free of tuition. Ask us which faculty page applies to your course.", "Only the FIIT bachelor's programme is verified here."],
      officialUrl: "https://www.fiit.stuba.sk/en/bc/2229", verified: "partial",
    },
  ],
};
