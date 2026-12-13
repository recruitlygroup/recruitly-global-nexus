// MBBS doctors: Australia management pathway (ANZSCO 134213, VETASSESS). Mirrors the long blog of the same topic.
// Rules: no invented fees, success rates or promises. This is NOT a route to practise as a clinical doctor.
import type { PageSpec } from "@/components/blocks/spec";

export const MBBS_AUSTRALIA_PAGES: Record<string, PageSpec> = {
  "mbbs-australia-pathway": {
    seo: { title: "MBBS Doctors: Australia Pathway as Primary Health Organisation Manager (ANZSCO 134213)", description: "Can an MBBS from Nepal lead to skilled migration to Australia without the AMC exam? Understand the Primary Health Organisation Manager route, VETASSESS requirements, documents and honest limits." },
    hero: {
      eyebrow: "MBBS doctors", title: "Australia pathway for MBBS doctors: health management, not clinical practice",
      lead: "Some Nepali doctors with real management experience in out-of-hospital health can be assessed as a Primary Health Organisation Manager (ANZSCO 134213). It is a skilled migration route into a management career. It does not let you practise medicine.",
      primary: { label: "Ask about a profile evaluation", to: "/contact" }, secondary: { label: "Read the full guide", to: "/blog/mbbs-doctors-australia-primary-health-organisation-manager-pathway" },
      journey: { title: "The route", steps: ["Check your experience", "VETASSESS skills assessment", "English test", "Visa route", "Employer or state nomination"] },
    },
    notice: { tone: "warning", title: "Read this first", body: "This pathway is for a management career. To treat patients in Australia you still need registration through the Australian Medical Council (AMC) process and AHPRA. Recruitly Group does not provide immigration advice and cannot guarantee any assessment or visa. Confirm current rules with VETASSESS, the Department of Home Affairs or a registered migration agent." },
    intro: { title: "What the route actually requires", paragraphs: [
      "The assessing authority for this occupation is VETASSESS, which treats it as a Group A professional occupation. It looks for an Australian bachelor degree or higher that is comparable and in a highly relevant field, which includes medicine, plus at least one year of relevant post-qualification employment in the last five years, working 20 hours a week or more.",
      "The employment condition is where most doctors fall short. Ward, outpatient or emergency work as a clinician is clinical experience, not management experience. Roles such as managing a small private clinic fall under a different occupation (Health Practice Manager, ANZSCO 512211) and Medical Administrator roles are classified elsewhere.",
      "Your duties are judged, not your job title. Roles worth examining include managing a larger primary health care centre or community health service, or running a health programme where you supervised staff and controlled a budget.",
    ], aside: { title: "Before you spend money", items: ["Do you have at least 1 year of genuine management work in the last 5 years?", "Can your employer give a letter and an organisational chart?", "Is your goal management, not clinical practice?", "Have you checked current occupation lists and rules?"] } },
    features: { title: "What we can help you with", lead: "Preparation and honest feedback. We do not lodge applications and we do not promise outcomes.", cols: 2, items: [
      { icon: "search", title: "Experience check", body: "We read your roles against the duties VETASSESS lists and tell you honestly whether the route looks realistic." },
      { icon: "file", title: "Document planning", body: "MBBS certificate, Nepal Medical Council registration, experience letters, organisational chart and CV that highlights management duties." },
      { icon: "scale", title: "Straight answers", body: "We will not suggest inflating duties. A false claim can damage a visa application permanently." },
      { icon: "handshake", title: "Referral to licensed advisers", body: "Visa applications are handled by a registered migration agent. We can point you in the right direction." },
    ] },
    timeline: { title: "Steps in order", lead: "Treat this as a project of many months, not weeks.", steps: [
      { title: "List your roles", body: "Dates, weekly hours, who reported to you, budget and staffing responsibilities.", icon: "clipboard" },
      { title: "Compare with the duty list", body: "Check each role against what VETASSESS accepts and what it excludes.", icon: "search" },
      { title: "Collect evidence", body: "Experience letters and the organisational chart. Ask early, employers can take weeks.", icon: "file" },
      { title: "Skills assessment", body: "Apply to VETASSESS. Their own processing times apply and change.", icon: "stamp" },
      { title: "English and visa route", body: "Plan the English test early. Visa options include 189, 190, 491, 482 and 186, each with its own rules.", icon: "plane" },
    ] },
    faqs: { title: "Common questions", items: [
      { q: "Do I need the AMC exam for this route?", a: "Not for the VETASSESS assessment of this occupation, which is based on your degree and management employment. You do need AMC and AHPRA registration if you want to work as a clinical doctor." },
      { q: "Can I use this route to work as a doctor in Australia?", a: "No. It leads to a management career only." },
      { q: "Does an assessment guarantee a visa?", a: "No. A positive skills assessment is one requirement. Visas have their own criteria, competition and waiting times, and occupation lists are changing as Australia moves from ANZSCO to OSCA." },
      { q: "What if my experience is only clinical?", a: "Then this route is probably not for you. Other health routes exist, for example doctor recognition in Germany." },
      { q: "Is there a fee for the profile evaluation?", a: "Terms are confirmed at enquiry, before you share any documents." },
    ] },
    related: { title: "Explore more", items: [
      { label: "Full guide (blog)", body: "Duties, documents, visas and limits in detail", to: "/blog/mbbs-doctors-australia-primary-health-organisation-manager-pathway" },
      { label: "Doctors in Germany", body: "Approbation and the language exam", to: "/blog/mbbs-doctors-germany-2026-guide" },
      { label: "German language classes", body: "A1 to B2 with career tracks", to: "/learn/german" },
      { label: "Contact us", body: "Ask about a profile evaluation", to: "/contact" },
    ] },
  },
};
