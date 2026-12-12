// Internship in Nepal: INBOUND page for foreign (mostly European) students whose course requires an internship outside Europe.
// Rules: no invented fees, hosts, results or visa promises. Anything not confirmed says "confirmed at enquiry" / "confirmed per case".
import type { PageSpec } from "@/components/blocks/spec";

export const INTERN_NEPAL_PAGES: Record<string, PageSpec> = {
  "intern-in-nepal": {
    seo: { title: "Internship in Nepal for European Students | NGO, Hotel & Business Placements", description: "Need an internship in South Asia for your master's or bachelor's? Recruitly Group places students with NGOs, INGOs, hotels and private companies in Nepal, with housing and a signed internship agreement." },
    hero: {
      eyebrow: "Internship in Nepal", title: "Do your required internship in Nepal",
      lead: "Some European master's and bachelor's programmes require an internship outside Europe. We match you with an NGO, INGO, hotel or private company in Nepal, sign your university's internship agreement with the host and arrange your housing.",
      primary: { label: "Apply for a placement", to: "/intern-in-nepal#apply-internship" }, secondary: { label: "How it works", to: "/intern-in-nepal#process" },
      journey: { title: "Your path", steps: ["Apply", "Match with a host", "Agreement signed", "Visa and travel", "Internship in Nepal"] },
    },
    notice: { tone: "info", title: "Visa and fee: confirmed per case", body: "Nepal tourist visas are limited to 150 days in a calendar year, and the right visa for an internship depends on its activity and length. We confirm the correct route with you before you travel, you must hold the correct visa, and we do not file visa applications or guarantee a visa. The project fee and exactly what it includes are written in your offer before you pay anything." },
    intro: {
      title: "Who this is for",
      paragraphs: [
        "Several European programmes treat the internship as a required part of the degree. For example, INALCO's Master in Management and International Business in France requires an internship of 2 to 4 months in Master 1 and 4 to 6 months in Master 2, and states that it must take place in an emerging country in Asia, the Middle East or Africa, hosted by a non-governmental structure. Check the rules of your own programme, because they differ.",
        "We place students with organisations that are not government bodies: NGOs and INGOs, hotels and tourism businesses, and private companies. Typical interns study development, international business, business development, marketing, tourism, social work or IT.",
        "Your host organisation signs your university's internship agreement (in France, the convention de stage) so your internship counts toward your degree. Send us the agreement template early.",
      ],
      aside: { title: "Please check first", items: ["Does your programme accept a host in Nepal?", "Must the host be non-governmental?", "Minimum and maximum internship length", "Is the internship paid or unpaid, and does your university require a stipend?"] },
    },
    features: { title: "What you get", lead: "One project fee instead of separate bills. The exact inclusions are confirmed in your offer.", cols: 2, items: [
      { icon: "handshake", title: "A matched host organisation", body: "We match you by field and skills with an NGO, INGO, hotel or private company we know in Nepal." },
      { icon: "file", title: "Internship agreement handled", body: "The host signs your university's agreement and we can issue the supporting letters your school asks for." },
      { icon: "home", title: "Housing arranged", body: "Accommodation is part of the package. Details and location are confirmed in your offer." },
      { icon: "support", title: "Support in Nepal", body: "A local contact for questions and regular check-ins with you and your host during the internship." },
    ] },
    timeline: { title: "How it works", lead: "From application to your first day.", steps: [
      { title: "Apply", body: "Send the form below with your programme, dates and the type of organisation you prefer.", icon: "clipboard" },
      { title: "Matching call", body: "We check your programme's rules, your dates and your skills, then propose suitable hosts.", icon: "chat" },
      { title: "Host interview", body: "The host may speak with you online before confirming.", icon: "video" },
      { title: "Agreement signed", body: "Your university, the host and you sign the internship agreement.", icon: "stamp" },
      { title: "Visa and travel", body: "We explain the visa route for your case. You apply for the visa yourself and book your travel.", icon: "plane" },
      { title: "Internship", body: "You start with an orientation, and we stay in touch with you and your host until the end.", icon: "graduation" },
    ] },
    internForm: { title: "Apply for an internship placement", lead: "Tell us about your programme. No payment is taken at this stage." },
    faqs: { title: "Internship in Nepal: common questions", items: [
      { q: "Can I do my internship in a government office?", a: "No. We place students with NGOs, INGOs, hotels and private companies, not with government bodies." },
      { q: "How much does it cost?", a: "There is one project fee that covers placement and housing. The exact amount and inclusions are confirmed in your offer before you pay. Flights, visa fees, insurance and daily expenses are normally paid by you unless your offer says otherwise." },
      { q: "Which visa do I need?", a: "Nepal tourist visas are limited to 150 days in a calendar year, and whether an internship needs another visa type depends on the activity and length. We confirm the correct route with you for your case. You apply for the visa yourself." },
      { q: "How long can the internship be?", a: "Programmes ask for different lengths, commonly 2 to 6 months. We plan the length around your programme and the visa route." },
      { q: "Will my university accept a host in Nepal?", a: "Ask your internship coordinator. Many programmes accept hosts abroad if the host signs the agreement. We provide the documents your school needs." },
      { q: "Can I work in a specific field?", a: "Tell us your field and skills on the form. We propose hosts that fit, but we cannot promise a specific organisation before matching." },
    ] },
    related: { title: "Also from Recruitly Group", items: [
      { label: "Internships for Nepali students abroad", body: "Hospitality and other placements in other countries", to: "/intern-recruitment" },
      { label: "Contact us", body: "Questions before you apply", to: "/contact" },
    ] },
  },
};
