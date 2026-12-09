import type { CountryIntel } from "./types";

// Checked 2026-12-09 against the universities' own call-for-enrolment documents (2026/27) and, for Nova Gorica, its 2027/28 page.
// Slovenia runs one national eVS application system, so first-cycle windows are almost identical at the public universities.
export const SLOVENIA_INTEL: CountryIntel = {
  slug: "slovenia", name: "Slovenia", verifiedOn: "2026-12-09",
  notices: [
    {
      title: "The 2027/28 call is not published yet",
      body: "The University of Ljubljana says the application periods for 2026/27 have closed and the first period for 2027/28 is expected to open in February 2027. The dates below for Ljubljana, Maribor and Primorska are the published 2026/27 dates, which repeat year to year; we update them when each university publishes its 2027/28 call. Nova Gorica has already published its 2027/28 rounds.",
      sourceUrl: "https://www.uni-lj.si/en/study/doctoral-study/call-for-enrolment/call-text-by-programmes", sourceLabel: "University of Ljubljana, calls for enrolment",
    },
    {
      title: "Non-EU applicants may be interviewed, and tuition depends on your citizenship",
      body: "The University of Maribor says citizens of countries with higher migration risk, meaning countries whose citizens need an EU visa, must be interviewed before admission. Tuition is set by each faculty, and citizens of countries that have a bilateral higher-education agreement with Slovenia do not pay. Ask us or the university whether Nepal is covered before you budget.",
      sourceUrl: "https://moja.um.si/en/future-students/SiteAssets/Strani/enrolment/Admission_req_non_EU_citizens_2026_27_Final_KM.pdf", sourceLabel: "University of Maribor, admission requirements for non-EU citizens 2026/27",
    },
  ],
  universities: [
    {
      slug: "university-of-ljubljana", name: "University of Ljubljana", city: "Ljubljana", type: "Public",
      programs: ["Bachelor's and single-cycle master's programmes (most in Slovene; a smaller set in English)", "Master's programmes in English"],
      intakes: [
        { label: "First application period, bachelor's and single-cycle master's (non-EU)", kind: "window", opens: "02-18", deadline: "03-18", note: "As published for 2026/27: 18 February to 18 March 2026, with entrance tests 24 June to 8 July and results by 28 August. Enrolment by 30 September. The 2027/28 period is expected to open in February 2027.", sourceUrl: "https://www.uni-lj.si/assets/Visokosolska-prijavno-informacijska-sluzba/2026-ANG/Timeline_NON-EU2025_26.pdf" },
        { label: "Second application period, remaining places only (non-EU)", kind: "window", opens: "09-02", deadline: "09-03", note: "2 to 3 September 2026. Open only to certain groups, mainly applicants whose foreign-diploma recognition decision was issued in the first period and who were not enrolled.", sourceUrl: "https://www.uni-lj.si/assets/Visokosolska-prijavno-informacijska-sluzba/2026-ANG/Timeline_NON-EU2025_26.pdf" },
      ],
      applicationFee: "Ask your counsellor", applicationFeeNote: "The call documents we read state no application fee. The recognition of a foreign secondary diploma is a separate procedure.",
      tuition: "Set by each faculty; non-EU students pay unless a bilateral agreement exempts their citizenship", tuitionNote: "We could not confirm a Nepal-specific amount. Ask us for the faculty price list for your programme.",
      english: "Depends on the programme. English-taught programmes set their own proof of English; Slovene-taught programmes need Slovene (for example B2 by 31 July).",
      process: ["Check the programme and its language of instruction.", "Start recognition of your secondary school certificate in Slovenia (recognition decisions are needed to apply).", "Apply electronically in the first application period through the university's application service and upload the documents.", "Sit entrance tests where the programme has them.", "Receive the decision by late August and enrol by 30 September."],
      notes: ["Applicants from countries needing an EU visa must attend a direct interview; the institutions announce details after the deadline."],
      officialUrl: "https://www.uni-lj.si/en/study/international-students", verified: "official",
    },
    {
      slug: "university-of-maribor", name: "University of Maribor", city: "Maribor", type: "Public",
      programs: ["Undergraduate and master's programmes, including selected English-taught programmes (for example in Tourism and Logistics)"],
      intakes: [
        { label: "First application period, undergraduate (non-EU)", kind: "window", opens: "02-18", deadline: "03-18", note: "As published for 2026/27: 18 February to 18 March 2026. Applicants for English-taught programmes may apply either as non-EU candidates or under the English deadline, not both. For English programmes selection ended by 6 July, decisions by 14 July and enrolment closed 31 August 2026.", sourceUrl: "https://moja.um.si/en/future-students/SiteAssets/Strani/enrolment/Admission_req_non_EU_citizens_2026_27_Final_KM.pdf" },
        { label: "Second application period, undergraduate (non-EU)", kind: "window", opens: "09-03", deadline: "09-04", note: "3 to 4 September 2026. Remaining places are published on 3 September.", sourceUrl: "https://moja.um.si/en/future-students/SiteAssets/Strani/enrolment/Admission_req_non_EU_citizens_2026_27_Final_KM.pdf" },
        { label: "Master's, first application period (non-EU)", kind: "window", opens: "03-31", deadline: "04-30", note: "As published for 2026/27: 31 March to 30 April 2026. A second period opened 24 August 2026 for non-EU candidates. Applications go through the eVS portal.", sourceUrl: "https://feri.um.si/en/news/call-for-enrolment-in-postgraduate-study-programmes-of-the-university-of-maribor-in-the-2026-2027-academic-year/" },
      ],
      applicationFee: "Ask your counsellor", applicationFeeNote: "The admission requirements page lists no application or recognition fee.",
      tuition: "Faculty of Tourism, English-taught programme: EUR 4,690 per academic year (2026/27). Other faculties set their own fees", tuitionNote: "Tuition is paid at enrolment for one full-time year. Citizens of countries with a bilateral higher-education agreement with Slovenia do not pay.",
      english: "B2, or an English matura or previous education in English, as named for the Faculty of Logistics. Other English-taught programmes set their own proof.",
      process: ["Choose a programme and check it is taught in English.", "Get your secondary school certificate recognised.", "Apply in the first non-EU period through the eVS portal with your passport page, certificates with translation, a short education history and the recognition decision.", "Attend the interview if you need an EU visa.", "Pay the first-year tuition at enrolment."],
      notes: ["Interviews for the first period run until about 10 April and for the second period until about 11 September at some faculties."],
      officialUrl: "https://moja.um.si/en/future-students/", verified: "official",
    },
    {
      slug: "university-of-primorska", name: "University of Primorska", city: "Koper", type: "Public",
      programs: ["Bachelor's and master's programmes in Mathematics, Computer Science, Bioinformatics, Conservation Biology and others, many offered in English (UP FAMNIT)"],
      intakes: [
        { label: "Bachelor's, first application term (non-EU)", kind: "window", opens: "02-18", deadline: "03-18", note: "As published for 2026/27: 18 February to 18 March 2026. 88 places for non-EU applicants, 74 of them full-time.", sourceUrl: "https://www.famnit.upr.si/wp-content/uploads/2026/07/Prijavni-roki-EN-2026-27.pdf" },
        { label: "Bachelor's, second application term (non-EU)", kind: "window", opens: "07-20", deadline: "07-27", sourceUrl: "https://www.famnit.upr.si/wp-content/uploads/2026/07/Prijavni-roki-EN-2026-27.pdf" },
        { label: "Master's, first application term (non-EU)", kind: "window", opens: "04-08", deadline: "06-03", sourceUrl: "https://www.famnit.upr.si/wp-content/uploads/2026/07/Prijavni-roki-EN-2026-27.pdf" },
        { label: "Master's, second application term (non-EU)", kind: "window", opens: "08-20", deadline: "08-27", sourceUrl: "https://www.famnit.upr.si/wp-content/uploads/2026/07/Prijavni-roki-EN-2026-27.pdf" },
      ],
      applicationFee: "Ask your counsellor", applicationFeeNote: "The UP price list shows several fees for recognition and administration, but its layout was not readable enough to assign them reliably.",
      tuition: "Non-EU tuition is charged per year; the 2025/26 price list shows amounts of about EUR 3,150 to EUR 5,100 depending on the programme group", tuitionNote: "That list was unclear on which amount applies to which programme, so treat it as a range and confirm the exact fee for your programme. We will update it with the 2026/27 list.",
      english: "Set by each English-taught programme. Candidates for master's programmes are invited to an interview.",
      process: ["Choose a programme taught in English.", "Get your secondary or bachelor's qualification recognised.", "Apply through the eVS portal in a published term.", "Attend the interview if invited.", "Pay tuition when enrolling."],
      notes: ["Western Balkan nationals have separate terms."],
      officialUrl: "https://www.famnit.upr.si/en/education/enrolment", verified: "partial",
    },
    {
      slug: "university-of-nova-gorica", name: "University of Nova Gorica", city: "Nova Gorica", type: "Public",
      programs: ["Physics and Astrophysics (bachelor's)", "Digital Arts and Practices (bachelor's)", "Viticulture and Enology (bachelor's)", "Master's and doctoral programmes in sciences"],
      intakes: [
        { label: "2027/28 bachelor's, round 1 (non-EU)", kind: "window", opens: null, deadline: null, opensDate: "2027-02-18", deadlineDate: "2027-03-18", note: "Attachments due 18 March or 30 July.", sourceUrl: "https://ung.si/en/admissions/first-level-admissions/how-to-apply/" },
        { label: "2027/28 bachelor's, round 2 (non-EU)", kind: "window", opens: null, deadline: null, opensDate: "2027-04-01", deadlineDate: "2027-06-01", sourceUrl: "https://ung.si/en/admissions/first-level-admissions/how-to-apply/" },
        { label: "2027/28 bachelor's, round 3 (non-EU)", kind: "window", opens: null, deadline: null, opensDate: "2027-08-01", deadlineDate: "2027-09-01", note: "Attachments due 1 or 24 September. If too many candidates apply in a round, the next round stays closed.", sourceUrl: "https://ung.si/en/admissions/first-level-admissions/how-to-apply/" },
        { label: "2027/28 bachelor's, final round (non-EU)", kind: "window", opens: null, deadline: null, opensDate: "2027-09-10", deadlineDate: "2027-09-24", note: "Closes at 10:00.", sourceUrl: "https://ung.si/en/admissions/first-level-admissions/how-to-apply/" },
      ],
      applicationFee: "Ask your counsellor", applicationFeeNote: "No application fee is stated on the bachelor admission page.",
      tuition: "Set per programme for foreign citizens; no tuition for citizens of the EU, Serbia, North Macedonia, Montenegro, Kosovo and Bosnia and Herzegovina on full-time bachelor's programmes", tuitionNote: "We could not read the current price per programme. Ask us for the figure for your programme.",
      english: "Not every programme has courses in English, so check the programme. No test score is stated on the page.",
      process: ["Check the entry requirements for your programme.", "Apply electronically through the eVS portal in one of the rounds.", "Upload: certificate of education (and a translation if required), report cards or transcripts, a short education history, a motivation letter, a CV and the Slovenian recognition decision for a foreign certificate."],
      notes: ["Bachelor's programmes are small and specialised, so check that the programme fits before applying."],
      officialUrl: "https://ung.si/en/admissions/first-level-admissions/", verified: "partial",
    },
  ],
};
