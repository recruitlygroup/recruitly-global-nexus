// Paid, optional support for students who apply on their own (WiseScore and the WhatsApp communities stay free).
// Rules: no invented fees, results or credentials. Fees are "shown in writing before you pay".
import type { PageSpec } from "@/components/blocks/spec";

export const APPLICATION_SUPPORT_PAGES: Record<string, PageSpec> = {
  "application-support": {
    seo: { title: "Application Support for Self-Applicants | Document Check, SOP Review, Shortlist | Recruitly Group", description: "Apply to universities yourself and get expert help only where you need it: profile and shortlist call, document check, statement of purpose review and visa file check. Fees are shown in writing before you pay." },
    hero: {
      eyebrow: "Application support", title: "Apply on your own. Get help only where you need it.",
      lead: "WiseScore and our country WhatsApp communities stay free. If you want a counsellor to check your profile, documents or statement of purpose before you submit, pick only the help you need. You do not pay for a full package you do not want.",
      primary: { label: "Ask for support", to: "/application-support#support-request" }, secondary: { label: "Check my WiseScore first", to: "/wisescore" },
      journey: { title: "How it works", steps: ["Free WiseScore", "Join your country group", "Choose the help you need", "Fee shown in writing", "You submit your application"] },
    },
    notice: { tone: "info", title: "What this is and is not", body: "You stay in control and submit your own applications. We advise and check your work. We do not guarantee admission, a scholarship or a visa, because those decisions belong to universities and embassies. The fee for each service is shown in writing before you pay anything." },
    features: { title: "Choose what you need", lead: "Each service stands alone. Fees are confirmed in writing before you start.", cols: 2, items: [
      { icon: "search", title: "Profile and shortlist call", body: "A counsellor reviews your WiseScore, grades, English and budget, and helps you shortlist universities that suit your admission chances." },
      { icon: "file", title: "Document check", body: "We check your transcripts, certificates and translations against the university's list so nothing is missed or rejected for a small error." },
      { icon: "clipboard", title: "Statement of purpose review", body: "Feedback on your motivation letter or statement of purpose: structure, clarity and fit with the programme. You keep your own voice." },
      { icon: "stamp", title: "Visa file check", body: "Once admitted, we check your visa document file against the embassy's published requirements before you book your appointment." },
    ] },
    checklists: { title: "Who this suits", groups: [
      { title: "Good fit", items: ["You prefer to apply yourself to keep costs low", "You want a second pair of eyes before you submit", "You are unsure which universities match your profile", "You are in one of our country WhatsApp groups and want personal feedback"] },
      { title: "Not what this is", items: ["A promise of admission or a scholarship", "A promise of a visa", "A full-service agency package with application fees hidden inside"] },
    ] },
    supportForm: { title: "Tell us what help you want", lead: "We will call or message you to explain the service and the fee. You decide after that. No payment is taken here." },
    faqs: { title: "Common questions", items: [
      { q: "Is WiseScore still free?", a: "Yes. WiseScore and our country WhatsApp communities remain free." },
      { q: "How much does it cost?", a: "Each service has its own fee, which we show you in writing before you pay. We do not take payment through this form." },
      { q: "Do you submit my application?", a: "No. You submit your own application. We check and advise." },
      { q: "Can you guarantee a scholarship or visa?", a: "No. Universities and embassies decide. We help you present your case as clearly and completely as possible." },
    ] },
    related: { title: "Also see", items: [{ label: "WiseScore", body: "Free admission score", to: "/wisescore" }, { label: "Study abroad", body: "Country guides and roadmaps", to: "/student-recruitment" }, { label: "Contact us", to: "/contact" }] },
  },
};
