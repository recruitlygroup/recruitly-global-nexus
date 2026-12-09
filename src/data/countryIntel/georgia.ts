import type { CountryIntel } from "./types";

// Checked 2026-12-09 against the universities' own pages and Georgian news reports of the government's announcements.
// Anything a university does not publish is null. Tuition is only shown where the university itself states it.
export const GEORGIA_INTEL: CountryIntel = {
  slug: "georgia", name: "Georgia", verifiedOn: "2026-12-09",
  notices: [
    {
      title: "State universities are being closed to most foreign students",
      body: "Georgia's Education Minister announced in December 2025 that, from the next academic year, state universities will not admit foreign students except in exceptional cases, and that foreign students will study at private universities. A July 2026 report says a cap of 5% of the annual admission quota was mentioned. We have not found the final legal text, so treat Ilia State University (a state university) as uncertain and confirm with the university in writing before you pay anything.",
      sourceUrl: "https://georgiatoday.ge/education-minister-foreign-students-will-no-longer-be-admitted-to-state-universities/", sourceLabel: "Georgia Today, 5 Dec 2025",
    },
  ],
  universities: [
    {
      slug: "ilia-state-university", name: "Ilia State University", city: "Tbilisi", type: "Public", programs: ["MBBS (Medicine)"],
      intakes: [
        { label: "Fall intake", kind: "deadline", opens: null, deadline: "07-30", note: "Fall 2026 application forms are published on the university's international page.", sourceUrl: "https://international.iliauni.edu.ge/international-students/how-to-apply/" },
        { label: "Spring intake", kind: "deadline", opens: null, deadline: "12-15", sourceUrl: "https://international.iliauni.edu.ge/international-students/how-to-apply/" },
      ],
      applicationFee: "USD 150", applicationFeeNote: "Non-refundable. Paid after preliminary approval. Waived if the applicant handles translation and recognition of documents personally.",
      tuition: "Medicine about USD 6,200 a year", tuitionNote: "Listed by education portals; Ilia's own fee page did not show the figure when we checked. Confirm the amount in your admission agreement. We will update it when the university confirms 2027.",
      english: "CEFR B2: an international certificate, a letter confirming English was the language of instruction, or the university's online B2 test. Applicants from mainly English-speaking countries are exempt.",
      process: ["Check the entry requirements for your programme.", "Prepare the documents and meet the English requirement.", "Submit the online application before the deadline.", "If invited, take the online entrance exam on Zoom.", "After preliminary approval, pay the application fee unless you handle recognition yourself."],
      notes: ["State university: see the Georgia notice above about foreign-student admission.", "Older pages on the same site show earlier deadlines (30 June and 30 November). We list the current ones; confirm with admissions@iliauni.edu.ge.", "The university's May 2026 admission rule for foreign citizens states no quota and gives review times of 5 to 10 working days."],
      officialUrl: "https://international.iliauni.edu.ge/", verified: "official",
    },
    {
      slug: "university-of-georgia", name: "University of Georgia (UG)", city: "Tbilisi", type: "Private", programs: ["MBBS (Medicine)", "BDS (Dentistry)", "BSc Nursing"],
      intakes: [
        { label: "Fall enrolment", kind: "window", opens: "08-15", deadline: "10-31", sourceUrl: "https://ug.edu.ge/how-to-apply" },
        { label: "Spring enrolment", kind: "window", opens: "02-01", deadline: "03-15", sourceUrl: "https://ug.edu.ge/how-to-apply" },
      ],
      applicationFee: "USD 170", applicationFeeNote: "Waived if you provide a Georgian translation of your documents plus a 250 GEL receipt for the national quality-enhancement centre (NCEQE).",
      tuition: "Medicine about USD 5,500 a year, Dentistry about USD 4,500 a year", tuitionNote: "From Alte's March 2024 announcement, which is the latest we could confirm; programme prices are not on its current pages. A part payment of at least USD 1,000 is needed for the embassy invitation letter, the full first year is due after arrival, and instalments are possible from year two. A sibling discount of 5% is listed.",
      english: "B2 or equivalent. Native speakers need no certificate. Otherwise the university gives an English placement test.",
      process: ["Fill in the application form and send the documents (passport copy, school certificate with translation and notarisation, application fee receipt).", "Registration can take up to two months.", "The university issues the acceptance and invitation letters and a document list for the consulate.", "Pay the part payment for the invitation letter, then apply for the D3 student visa."],
      notes: ["UG's FAQ says applications can be sent at any time and that tuition for the academic year is due by 15 June; its how-to-apply page gives the enrolment windows listed here.", "Fall and spring starting dates are in the academic calendar on ug.edu.ge."],
      officialUrl: "https://ug.edu.ge/how-to-apply", verified: "official",
    },
    {
      slug: "alte-university", name: "Alte University", city: "Tbilisi", type: "Private", programs: ["MBBS (Medicine)", "BDS (Dentistry)"],
      intakes: [
        { label: "Fall and Spring intakes", kind: "rolling", opens: null, deadline: null, note: "Alte's international admission page gives no fixed deadline. It announces each intake on its news page, for example Fall 2025 admission opened on 12 February 2025.", sourceUrl: "https://alte.edu.ge/en/for-international-students" },
      ],
      applicationFee: "USD 250", applicationFeeNote: "Non-refundable, for direct applicants, after registration is confirmed by email.",
      tuition: "Medicine USD 5,500 a year; Dentistry USD 4,500 a year", tuitionNote: "From Alte's announcement for the Spring 2025 intake (March 2024). Fees change, so confirm the current figure with Alte.",
      english: "B2 or above if you have a certificate. Applicants without one take an internal English test.",
      process: ["Collect the documents: valid passport, 3x4 photo, signed and stamped school certificate, English certificate if available, completed application form.", "Email the PDF scans to applications@alte.edu.ge with the payment instructions.", "Take a short interview (about 5 minutes) and, if needed, the internal English test.", "Receive a conditional acceptance letter with an invoice.", "NCEQE results usually take 2 to 3 weeks once payment is started; invitation letters follow within 3 business days."],
      notes: ["Students from countries that are not visa-free need a D3 student visa. Alte lists the rules at alte.edu.ge/en/visa-and-immigration.", "Applicants who come through a partner agency should follow that agency's guidelines."],
      officialUrl: "https://alte.edu.ge/en/for-international-students", verified: "official",
    },
    {
      slug: "georgian-national-university-seu", name: "Georgian National University SEU", city: "Tbilisi", type: "Private", programs: ["MBBS (Medicine)", "BDS (Dentistry)", "BSc Nursing"],
      intakes: [],
      applicationFee: "Ask your counsellor", tuition: "Ask your counsellor for the current fee schedule", english: "Confirmed with the admissions office at application time.",
      process: ["Ask your Recruitly counsellor for the current SEU intake dates and fee schedule."],
      notes: ["We could not read an official SEU admissions page during this check, so we publish no dates or fees for SEU. We will add them once we have verified them from SEU itself."],
      officialUrl: "https://www.seu.edu.ge/", verified: "unverified",
    },
  ],
};
