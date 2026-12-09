import type { CountryIntel } from "./types";

// Checked 2026-12-09 against the universities' own pages, the Austrian education ministry and the UN General Assembly decision on Nepal.
// Anything a university does not publish is null. Fees are shown only where the university or ministry states them.
export const AUSTRIA_INTEL: CountryIntel = {
  slug: "austria", name: "Austria", verifiedOn: "2026-12-09",
  notices: [
    {
      title: "Public universities waive tuition for citizens of least developed countries, but only public universities",
      body: "Austria's Education Ministry says tuition at public universities is waived for degree students who are citizens of countries on the Tuition Fee Ordinance list, which is based on the OECD list of least developed countries. Nepal is on that list today, and the UN General Assembly has extended Nepal's graduation from that category to 24 November 2029, so the waiver still applies. You still pay the students' union (ÖH) fee each semester, and the waiver is tuition only. Universities of applied sciences (Fachhochschulen) set their own fees: FH Technikum Wien lists EUR 3,000 a semester for third-country students and mentions no least-developed-country exemption. If your degree runs past 2029, ask the university what happens to the waiver when Nepal leaves the category.",
      sourceUrl: "https://bmbwf.gv.at/en/Topics/Higher-education---universities/Studying/Tuition-fees.html", sourceLabel: "Austrian Education Ministry (BMBWF), tuition fees",
    },
    {
      title: "Medicine in Austria is not a realistic route for most non-EU applicants",
      body: "The joint MedAT admission for the Medical Universities of Vienna, Innsbruck and Graz and the JKU Linz faculty gives non-EU applicants at most 5% of Human Medicine places, and requires German at C1 level. The test and its preparation material are in German only. For the 2027 round the joint site lists online registration on 1 to 31 March 2027 (expected), a EUR 110 fee and a test on 9 July 2027.",
      sourceUrl: "https://www.medizinstudieren.at/allgemeine-informationen/information-in-english/", sourceLabel: "medizinstudieren.at (joint MedAT site)",
    },
  ],
  universities: [
    {
      slug: "university-of-vienna", name: "University of Vienna", city: "Vienna", type: "Public",
      programs: ["Bachelor, diploma and master's programmes (check each programme's language of instruction)"],
      intakes: [
        { label: "Summer semester 2027, bachelor and diploma (non-EU/EEA)", kind: "window", opens: null, deadline: null, opensDate: "2026-11-16", deadlineDate: "2027-01-07", note: "Admission period for completing the procedure runs 11 January to 31 March 2027. Semester starts 1 March.", sourceUrl: "https://studieren.univie.ac.at/en/applying-for-a-programme/deadlines" },
        { label: "Summer semester 2027, master's (non-EU/EEA)", kind: "window", opens: null, deadline: null, opensDate: "2026-11-16", deadlineDate: "2027-01-07", sourceUrl: "https://studieren.univie.ac.at/en/admission/master/external" },
        { label: "Winter semester 2026/27 (for planning; closed)", kind: "window", opens: null, deadline: null, opensDate: "2026-06-22", deadlineDate: "2026-08-03", note: "Non-EU/EEA window this year. The university has not yet published the winter 2027/28 window. Expect a similar summer window and check the page from spring.", sourceUrl: "https://studieren.univie.ac.at/en/applying-for-a-programme/deadlines" },
      ],
      applicationFee: "None listed", applicationFeeNote: "The admission pages list no application fee. Tuition and the students' union fee are paid after admission.",
      tuition: "EUR 726.72 a semester plus the EUR 26.20 students' union fee (EUR 752.92) for non-EU students who are not exempt", tuitionNote: "The university lists an exemption for students from designated developing countries. Confirm in writing how it applies to your citizenship.",
      english: "English-taught master's programmes and two bachelor programmes need English at CEFR B2. German-taught bachelor's programmes need German (C1 for the direct route; applicants with less German go through the Vienna universities' preparation programme).",
      process: ["Check the programme's language and entry requirements.", "Apply in the application window for non-EU/EEA citizens through u:space.", "Wait for the admission letter, then complete the admission procedure within the admission period.", "Pay the students' union fee (and tuition if you are not exempt) to complete admission."],
      notes: ["Programmes with an entrance exam have one application window a year regardless of citizenship (2 March to 4 May 2026 for 2026/27).", "The university may invite you to an online appointment during admission."],
      officialUrl: "https://studieren.univie.ac.at/en/applying-for-a-programme/deadlines", verified: "official",
    },
    {
      slug: "tu-wien", name: "TU Wien", city: "Vienna", type: "Public",
      programs: ["Bachelor's, master's and doctoral programmes in engineering, computer science, architecture and natural sciences"],
      intakes: [
        { label: "Summer semester 2027 (non-EU/EEA application)", kind: "window", opens: null, deadline: null, opensDate: "2026-07-16", deadlineDate: "2027-01-15", note: "Bachelor's general admission period for summer 2027 is 7 January to 12 February 2027. Master's is 7 January to 31 March 2027.", sourceUrl: "https://www.tuwien.at/en/studies/admission/academic-calendar" },
        { label: "Winter semester (non-EU/EEA application, repeats yearly)", kind: "window", opens: "01-16", deadline: "07-15", note: "16 January to 15 July each year, as published for winter 2026/27.", sourceUrl: "https://www.tuwien.at/en/studies/admission/academic-calendar" },
      ],
      applicationFee: "None listed", applicationFeeNote: "The admission pages list no application fee.",
      tuition: "EUR 726.72 a semester for non-EU nationals, plus the students' union fee", tuitionNote: "The university lists a waiver of tuition fees. Ask the admission office whether it applies to your citizenship.",
      english: "English-taught master's programmes need English at CEFR B2 (a legalised copy of the certificate). German-taught programmes need German instead.",
      process: ["Apply online within the application period for non-EU/EEA citizens.", "Submit the required documents and wait for the decision. Programmes with an entrance exam (Computer Science, Architecture, Spatial Planning) have separate registration and ranking-test dates, for winter 2026/27 registration was 1 April to 4 May 2026.", "Complete admission within the admission period and pay the fees."],
      notes: ["The non-EU deadline is much earlier than the general admission period because the residence permit process runs in parallel.", "Applicants who need a German supplementary exam must also watch the University Preparation Programme registration deadlines."],
      officialUrl: "https://www.tuwien.at/en/studies/admission/academic-calendar", verified: "official",
    },
    {
      slug: "university-of-innsbruck", name: "University of Innsbruck", city: "Innsbruck", type: "Public",
      programs: ["Bachelor's, diploma and master's programmes"],
      intakes: [
        { label: "Winter semester (non-EEA application, repeats yearly)", kind: "window", opens: "04-01", deadline: "05-15", note: "The same dates were published for 2025 and 2026. Admission for non-EEA citizens ran 13 July to 5 September 2026.", sourceUrl: "https://www.uibk.ac.at/en/admission-department/application-and-admission-deadlines/" },
        { label: "Summer semester (non-EEA application, repeats yearly)", kind: "window", opens: "09-01", deadline: "10-15", note: "For summer 2027 this window closed on 15 October 2026. Non-EEA admission for summer 2027 runs 11 January to 5 February 2027 for applicants who applied.", sourceUrl: "https://www.uibk.ac.at/en/admission-department/application-and-admission-deadlines/" },
      ],
      applicationFee: "None listed", applicationFeeNote: "The admission pages list no application fee.",
      tuition: "EUR 726.72 a semester for third-country citizens plus the EUR 26.20 students' union fee (2026/27)", tuitionNote: "The university says degree students from developing countries (LDC) are exempted from tuition automatically and need not apply. A change of citizenship must be reported at once.",
      english: "English-taught programmes need English at B2 at the time of application, for example TOEFL iBT 72, IELTS 5.5 or PTE Academic 59, not older than two years.",
      process: ["Apply online in the non-EEA application period.", "Complete the admission procedure in the admission period.", "Pay the students' union fee; tuition is waived automatically for students from the listed developing countries."],
      notes: ["Programmes with a selection procedure follow a separate admission procedures page."],
      officialUrl: "https://www.uibk.ac.at/en/admission-department/application-and-admission-deadlines/", verified: "official",
    },
    {
      slug: "fh-technikum-wien", name: "FH Technikum Wien (university of applied sciences)", city: "Vienna", type: "Private",
      programs: ["Bachelor's and master's programmes (see the university's programme list)"],
      intakes: [
        { label: "2027 intake, applicants with non-EU school or degree", kind: "deadline", opens: null, deadline: null, deadlineDate: "2027-03-31", note: "Whether you count as EU or non-EU depends on the country where you obtained your school or university degree.", sourceUrl: "https://www.technikum-wien.at/en/student-guide/admission-deadlines/" },
        { label: "2027 intake, applicants with EU school or degree", kind: "deadline", opens: null, deadline: null, deadlineDate: "2027-05-31", sourceUrl: "https://www.technikum-wien.at/en/student-guide/admission-deadlines/" },
      ],
      applicationFee: "None listed", applicationFeeNote: "The admission pages list no application fee.",
      tuition: "EUR 3,000 a semester for third-country students with a student residence permit, plus the EUR 26.20 students' union fee", tuitionNote: "The tuition page lists exempt groups (long-term residents, scholarship holders, holders of Austrian or EU/EEA credentials and others) and does not mention a least-developed-country exemption. Ask before you apply.",
      english: "English-taught programmes need English at level B2 only.",
      process: ["Apply online before the deadline for your category.", "Contact the InfoCenter if you want to apply for a summer-semester entry (it needs a relevant HTL diploma or verifiable achievements)."],
      notes: ["Universities of applied sciences set their own fees, which is why the cost differs sharply from the public universities above."],
      officialUrl: "https://www.technikum-wien.at/en/student-guide/admission-deadlines/", verified: "partial",
    },
  ],
};
