// Slovenia employer kit: the long-form guide for Slovenian employers hiring from Nepal and the EU (including Bulgaria).
// Facts come only from official or primary sources checked on 2026-12-20 (listed in the "sources" block). Anything that could not be
// confirmed from an official page is shown with the date of its source. No fees, timelines or results are invented. The PDF twin of this page
// is built by scripts/build-slovenia-employer-kit-pdf.py and must be kept in step by hand.
import type { PageSpec } from "@/components/blocks/spec";

export const SLOVENIA_KIT_PATH = "/employers/hire-in/slovenia/kit";
export const SLOVENIA_KIT_PDF = "/documents/Recruitly-Group-Slovenia-Employer-Kit.pdf";
const WA = "https://wa.me/9779743208282?text=" + encodeURIComponent("Hello, I am a Slovenian employer and I read your Slovenia employer kit. I would like a plan and a quote for hiring workers.");

export const SLOVENIA_EMPLOYER_KIT_PAGES: Record<string, PageSpec> = {
  "hire-in-slovenia-kit": {
    seo: {
      title: "Slovenia Employer Kit: Hire Workers from Nepal and the EU (2026) | Recruitly Group",
      description: "Free guide for Slovenian employers: the single permit steps, the labour market check, trades with a faster route, the 2026 minimum wage, documents, mistakes to avoid and how Recruitly Group sources workers from Nepal and Bulgaria. PDF included.",
    },
    hero: {
      eyebrow: "Employer kit · Slovenia",
      title: "Slovenia employer kit: hire workers from Nepal and the EU",
      lead: "Everything a Slovenian employer needs to plan a hire in one place: which route fits your role, the permit steps, the trades that skip the labour market check, the 2026 minimum wage, the documents, the mistakes that cost money and how Recruitly Group runs the sourcing. Read it here or download the PDF to share inside your company.",
      primary: { label: "Send your hiring brief", to: "/employers/hire-in/slovenia/kit#hiring-brief" },
      secondary: { label: "Download the PDF kit", href: SLOVENIA_KIT_PDF },
      journey: { title: "Your hire", steps: ["Pick the route", "Check your company", "Labour market check", "Single permit", "Arrival", "Onboarding"] },
    },
    notice: {
      tone: "warning",
      title: "Verified on 20 December 2026. Rules change, so confirm before you file.",
      body: "This kit is built from official Slovenian sources (listed at the end). Where a figure comes from an older official page we say so and give its date, so confirm those with your administrative unit (upravna enota) or the Employment Service of Slovenia. We are a recruitment partner, not a law firm. You remain responsible for your own employment and immigration filings.",
    },
    stats: [
      { value: "€1,481.88", label: "Statutory gross monthly minimum wage in Slovenia for 2026" },
      { value: "2 years max", label: "Length of a first single permit, never longer than the contract" },
      { value: "2 routes", label: "Nepal (single permit) or the EU including Bulgaria (no work permit)" },
      { value: "Free", label: "Placement for workers, always" },
    ],
    intro: {
      title: "How to use this kit",
      paragraphs: [
        "Slovenian employers in construction, transport, hospitality, manufacturing and care report the same problem: positions stay open for months. Recruitly Group sources and screens workers in Nepal, and in Bulgaria for employers who prefer to hire inside the EU. We have a registered recruitment agency in Sofia and a recruitment office in Kathmandu, so one partner can cover both ends of the process.",
        "Start with the route comparison, then the section on trades with a faster route: if your role is welding, heavy truck driving, toolmaking or electrical installation it can remove the labour market check from your timeline. Next come the eight steps of the Nepal route, the documents, answers to the questions employers ask us most and the official sources we used.",
        "Every section links to a longer guide on the same topic. When you are ready, send your brief and we reply with a plan and an itemised written quote.",
      ],
      aside: {
        title: "Quick facts (verified 20 Dec 2026)",
        items: [
          "Third-country workers need a single residence and work permit",
          "An employment contract without a single permit is void",
          "The permit is tied to the employer it was issued for",
          "EU citizens, including Bulgarians, need no work permit",
          "Ask us for a written quote before you commit",
        ],
      },
    },
    comparison: {
      title: "Which route fits your role?",
      lead: "Two sourcing routes cover most Slovenian vacancies. Many employers use both: EU workers for fast starts and Nepali workers for volume and skilled trades.",
      columns: ["Nepal (non-EU worker)", "Bulgaria or another EU country"],
      first: true,
      highlight: 0,
      rows: [
        { label: "Work authorisation", cells: ["Single residence and work permit, issued by the administrative unit with Employment Service consent", "None. EU citizens may work on the same conditions as Slovenian citizens"] },
        { label: "Residence formalities", cells: ["Covered by the single permit", "Register residence at the administrative unit within three months of arrival"] },
        { label: "Labour market check", cells: ["Yes for most roles (form PDM-KTD), unless the trade is on the exempt list", "Not applicable"] },
        { label: "Tied to your company", cells: ["Yes. Changing employer needs a written decision after Employment Service consent", "No"] },
        { label: "Your main tasks", cells: ["Labour market check, permit application, contract, social insurance registration", "Contract and social insurance registration"] },
        { label: "What we do", cells: ["Source, screen and test in Nepal, prepare candidate files and videos, prepare Nepal-side documents, coordinate travel", "Source and screen in Bulgaria, prepare candidate files and videos, coordinate start dates"] },
        { label: "Best for", cells: ["Larger teams and skilled trades, planned months ahead", "Faster starts and smaller batches"] },
      ],
    },
    timeline: {
      title: "The Nepal route in eight steps",
      lead: "This is the order we plan with employers. The exact documents and dates are set by your administrative unit, so we work from your brief and confirm each step with you.",
      steps: [
        { title: "Check your company is ready", tag: "Employer", icon: "building", body: "Before a decision on the permit, the Slovenian government requires the employer to have settled its tax liabilities and not to be barred from employing foreign nationals, including by an enforceable fine.", bullets: ["Confirm there are no unpaid tax liabilities", "Confirm no ban or enforceable fine applies to your company", "Company activity thresholds, from the SPOT portal (page dated 10 March 2024, so confirm they still apply): a company registered for at least six months must have been in compulsory social insurance for at least six months and have received business income of at least €10,000 in each of the last six months into a Slovenian account. A company registered for less than six months must have invested at least €50,000 in the activity"] },
        { title: "Define the role and the terms", tag: "Employer and us", icon: "clipboard", body: "Write the job title, number of positions, duties, pay, working hours, accommodation and contract length. Pay must be at least the statutory minimum wage, which is €1,481.88 gross per month in 2026, and must follow any sector rules.", bullets: ["Use the exact title you will put on the contract", "State whether you provide accommodation and meals", "Keep the terms the same from offer to contract. Changes after selection are a common cause of delay"] },
        { title: "Run the labour market check (PDM-KTD)", tag: "Employer", icon: "search", body: "For most roles the employer reports the vacancy to the Employment Service on the form PDM-KTD (vacancy notice for the labour market check), filed through the SPOT portal, so the Service can look for a suitable registered unemployed person. Trades on the exempt list skip this check. The SPOT filing procedures were renewed in September 2026, so use the current portal screens.", bullets: ["Do this before you file the permit, or let the Employment Service run the check during the permit procedure", "Ask us if your trade might be exempt (next section)"] },
        { title: "Shortlist, interview and select", tag: "Recruitly Group", icon: "users", body: "We search Nepal, screen CVs, verify qualifications and documents, and run trade tests for technical roles. You receive complete candidate files and short video demonstrations of real skills before you commit. Interviews can be online, and we arrange the schedule and interpreters.", bullets: ["Candidate files include documents checked by our team", "Trade tests for welders, drivers, electricians and similar roles"] },
        { title: "File the single permit", tag: "Employer or worker", icon: "file", body: "The single permit combines the residence permit and the work permit. The application goes to an administrative unit, filed by the worker or the employer, and the unit itself asks the Employment Service for its consent. The first application can also be lodged at a Slovenian diplomatic or consular mission in the worker’s country. Some applications can be filed electronically through SPOT.", bullets: ["Employers usually file at the administrative unit where the worker will live, the employer is based or the work is done", "We prepare and check the documents so the file is complete the first time"] },
        { title: "Nepal-side processing and travel", tag: "Recruitly Group", icon: "plane", body: "While the permit is processed we handle the Nepal side: medical examination, police clearance, translations and legalisation where required, visa preparation and travel plans. A contract without a single permit is void, so workers do not start work before the permit is issued.", bullets: ["Passport validity and consistent name spellings are checked early", "We coordinate flights and airport transfer with you"] },
        { title: "Arrival, registration and social insurance", tag: "Employer", icon: "home", body: "On arrival the worker registers their residence with the administrative unit. The employer must register the worker for compulsory social insurance within the legal deadline. If an employer fails to do so, the permit can be withdrawn.", bullets: ["Give the worker a copy of the insurance registration confirmation", "Keep the permit details on file for inspections"] },
        { title: "Renewals and changes", tag: "Employer", icon: "refresh", body: "The first permit is issued for the length of the contract, up to two years. An extension can run for the length of the contract, up to three further years, and must be requested in due time before expiry. The permit is tied to the employer, so a change of employer needs a written decision from the administrative unit after Employment Service consent.", bullets: ["Diarise the expiry date and file the renewal early", "Tell us if a worker will move between your own sites or sister companies"] },
      ],
    },
    features: {
      title: "Trades with a faster route, and what is changing",
      lead: "Two rules decide how quickly a hire can move. Both are time-limited and change often, so confirm them on the day you plan to file.",
      cols: 3,
      items: [
        { icon: "wrench", title: "Trades exempt from the labour market check", body: "The minister’s order on occupations not tied to the labour market names welders (ISCO 7212), heavy truck and tractor drivers (8332), toolmakers (7222) and electricians (7411). The SPOT portal (page dated 10 March 2024) lists the full set of trades without the check: welder, heavy truck and tractor driver, toolmaker, turner, electrical installer, bricklayer, carpenter, cook, electromechanic, ICT sales specialist, software developer and analyst, and database and computer network specialist. For these roles the Employment Service gives consent without the check. Validity: the legal database shows the minister’s order valid until 31 December 2026. We could not find a renewal for 2027 yet, so confirm its status before you plan around it." },
        { icon: "alert", title: "Draft amendment to the foreign-workers law", body: "On 12 December 2026 the Slovenian press reported a new draft amendment to the Employment, Self-Employment and Work of Foreigners Act. It reportedly adds safeguards for agency employment, defines quotas for foreign workers and sets a six-month tie to the first employer with exceptions. It is a draft, not law, and unions are still negotiating. We will update this kit if it passes." },
        { icon: "clock", title: "Faster procedure only for people already in Slovenia", body: "A separate order lets employers hire foreigners who already live lawfully in Slovenia on the basis of the certificate of application and Employment Service consent, in listed activities including construction, hospitality and tourism, agriculture and health and social care. It runs to 30 April 2027. It does not apply to workers who are still in Nepal." },
      ],
    },
    checklists: {
      title: "Documents, pay and contract checklists",
      lead: "Your administrative unit sets the final list for your role. Use these as a working checklist and share them with your HR team.",
      groups: [
        { title: "Employer and company", items: ["Company registration and proof of good standing", "Proof that tax and social contributions are settled", "Authorisation of the person signing for the company", "Job offer or employment contract: role, pay, hours, duration", "Proof of accommodation arrangements, if you provide housing", "Any sector approvals or licences your industry requires"] },
        { title: "Worker (prepared by us in Nepal)", items: ["Valid passport with enough validity left", "Passport photographs to specification", "Education and skill certificates", "Experience letters or proof of past work", "Police clearance certificate", "Medical examination result", "Driving licence or trade qualification for relevant roles", "Signed employment contract"] },
        { title: "Pay and conditions", items: ["Gross pay at or above the 2026 minimum of €1,481.88 per month, and above any sector minimum", "Written contract with duties, hours and duration", "Workers pay no placement fee", "Safe working conditions and equal treatment", "Housing that meets the standard you promised in the offer"] },
        { title: "Translation and legalisation", items: ["Foreign documents often need official translation", "Some need legalisation or an apostille", "Plan this early, because it is a common cause of delay", "Use identical name spellings across all documents"] },
      ],
    },
    faqs: {
      title: "Slovenia employer questions we hear most",
      items: [
        { q: "Do my Nepali workers need a work permit?", a: "Yes. Citizens of countries outside the EU, the EEA and Switzerland need a single residence and work permit. It is issued by an administrative unit, with the consent of the Employment Service of Slovenia, and it combines the old residence permit and work permit." },
        { q: "How long is the permit valid?", a: "A first single permit is issued for the length of the employment contract, but for no more than two years. An extension can run for the length of the contract, up to three more years. Apply for the extension in due time before expiry." },
        { q: "Can the worker change employer later?", a: "Only with a written decision from the administrative unit, issued after Employment Service consent. The consent is tied to a specific employer. A draft amendment reported in December 2026 would add a six-month tie to the first employer with exceptions, but it is not yet law." },
        { q: "What happens if a worker starts without a permit?", a: "The employment contract is void and the labour inspectorate can impose penalties. The permit can also be withdrawn if the employer does not register the worker for compulsory social insurance on time. We never let a worker travel before the permit is ready." },
        { q: "Do Bulgarian workers need a permit?", a: "No. EU citizens may work in Slovenia on the same conditions as Slovenian citizens and do not need a visa or work permit. If they stay longer than three months they register their residence at the administrative unit. See our guide on hiring Bulgarian workers in Slovenia." },
        { q: "What is the minimum wage in 2026?", a: "The statutory minimum wage for 2026 is €1,481.88 gross per month, a rise of 15.97% on 2025, published in the Official Gazette at the end of January 2026. Check for sector agreements that set higher minimums." },
        { q: "Which trades skip the labour market check?", a: "Welders, heavy truck and tractor drivers, toolmakers and electricians are named in the minister’s order, and the SPOT portal lists further trades. The order is time-limited, so confirm its current validity. We will tell you whether your role qualifies when you send your brief." },
        { q: "Who files the permit, you or us?", a: "The application is filed by the worker or the employer, as the law requires. We prepare and check the documents, run the Nepal side and coordinate with your team so the file is complete the first time." },
        { q: "What does it cost?", a: "Costs depend on the role, the number of workers and the services included. We give an itemised written quote before we begin, and workers never pay us a placement fee. Government fees and the minimum wage are set by Slovenian authorities, so we do not quote them from memory." },
        { q: "Is there seasonal work for hotels and restaurants?", a: "A 2025 amendment to the foreign-workers law introduced seasonal work for foreigners in tourism and hospitality, allowed only on the basis of an employment contract (reported by the Slovenian press in March 2025). Seasonal agricultural permits last up to 90 days. We have not found the official conditions for the hospitality route yet, so ask the Employment Service for the current rules, or send us your brief and we will confirm them with you." },
        { q: "How early should I start?", a: "Start four to six months before your peak season where possible. Permit processing, medical and police checks, translations and visa appointments all take time, and incomplete files cause most delays." },
      ],
    },
    partners: {
      title: "Official sources used for this kit",
      last: true,
      lead: "Checked on 20 December 2026. Always confirm the current position with these offices before you file.",
      items: [
        { name: "gov.si: Employment and work of foreign nationals", role: "Slovenian government", icon: "landmark", href: "https://www.gov.si/en/topics/employment-and-work-of-foreign-nationals/", body: "The single permit, who files, employer conditions and the exempt public-sector employers.", points: ["Page last edited 4 June 2026"] },
        { name: "Employment Service of Slovenia: Single permit", role: "ZRSZ / ESS", icon: "badge", href: "https://www.ess.gov.si/en/jobseekers/employment-of-non-eu-migrant-workers/work-in-slovenia/single-permit", body: "Permit validity, tie to the employer, void contracts and social insurance duties.", points: ["Info point for foreigners supports workers and employers"] },
        { name: "SPOT portal: Employment of a foreign national", role: "Business portal", icon: "file", href: "https://spot.gov.si/sl/poslovanje/zaposlovanje-in-delovno-razmerje/zaposlitev-in-delo-tujca", body: "PDM-KTD labour market check form and the list of trades not tied to the labour market.", points: ["In Slovenian", "Filing procedures renewed in September 2026"] },
        { name: "Official Gazette: faster-employment order", role: "Uradni list RS", icon: "scale", href: "https://www.uradni-list.si/glasilo-uradni-list-rs/vsebina/2025-01-3405/odredba-o-dolocitvi-dejavnosti-in-poklicev-v-katerih-se-lahko-tujci-hitreje-zaposlujejo", body: "Activities and occupations for the faster procedure, extended to 30 April 2027.", points: ["Applies to people already living lawfully in Slovenia"] },
        { name: "KPMG flash alert: 2026 minimum wage", role: "Professional adviser", icon: "money", href: "https://kpmg.com/xx/en/our-insights/gms-flash-alert/2026/flash-alert-2026-050.html", body: "The 2026 statutory minimum wage of €1,481.88 gross per month.", points: ["Confirmed by WageIndicator citing the Official Gazette of 30 January 2026"] },
      ],
    },
    related: {
      title: "Go deeper: every Slovenia employer guide",
      items: [
        { label: "Free employer documents tool", body: "Contract draft, worker authorisation and card signature sheet", to: "/employers/hire-in/slovenia/documents" },
        { label: "How to hire Nepali workers for Slovenia", body: "The complete employer guide", to: "/blog/how-to-hire-nepali-workers-for-slovenia" },
        { label: "Why Slovenian employers hire Nepali workers", body: "The business case", to: "/blog/why-slovenian-employers-hire-nepali-workers" },
        { label: "Hire Bulgarian workers in Slovenia", body: "The EU route", to: "/blog/hire-bulgarian-workers-slovenia" },
        { label: "Cost of hiring Nepali workers in Slovenia", body: "What to budget for", to: "/blog/cost-of-hiring-nepali-workers-in-slovenia" },
        { label: "Documents checklist for Slovenia", body: "Employer and worker files", to: "/blog/documents-checklist-hiring-nepali-workers-slovenia" },
        { label: "Nepal to Slovenia recruitment timeline", body: "The seven stages", to: "/blog/nepal-to-slovenia-recruitment-timeline" },
        { label: "Mistakes employers make", body: "Seven costly errors", to: "/blog/mistakes-employers-make-hiring-foreign-workers-slovenia" },
        { label: "Recruitment agency vs direct hiring", body: "Which suits you", to: "/blog/recruitment-agency-vs-direct-hiring-nepal-slovenia" },
        { label: "Choosing a Nepal recruitment partner", body: "Questions to ask", to: "/blog/how-to-choose-a-nepal-recruitment-partner-for-slovenia" },
        { label: "Construction and skilled trades", body: "Welders, electricians, masons", to: "/blog/nepali-construction-and-skilled-trade-workers-for-slovenia" },
        { label: "Hospitality staff for Slovenian hotels", body: "Kitchen, housekeeping, service", to: "/blog/nepali-hospitality-staff-for-slovenia-hotels" },
        { label: "Warehouse jobs in Slovenia", body: "Logistics and warehouse", to: "/blog/warehouse-jobs-slovenia-nepal" },
        { label: "Hiring page for Slovenia", body: "Roles and the hiring form", to: "/employers/hire-in/slovenia" },
        { label: "Hire from Nepal", body: "How our Nepal sourcing works", to: "/employers/hire-from-nepal" },
        { label: "Hire from the EU", body: "Bulgaria and the EU pool", to: "/employers/hire-from-the-eu" },
      ],
    },
    hiringForm: {
      title: "Send your Slovenia hiring brief",
      lead: "Tell us the role, the number of workers and your start date. We reply with a plan, the route we recommend and an itemised written quote.",
    },
    closing: {
      title: "Talk to us about your Slovenia hire",
      body: "Send the brief above, message us on WhatsApp or book a free call. We will tell you honestly which route fits your roles, and what could slow you down, before you spend anything.",
      primary: { label: "Chat with us on WhatsApp", href: WA },
    },
    employerCta: true,
  },
};
