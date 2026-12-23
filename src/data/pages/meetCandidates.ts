// Employer page: meet our Ausbildung candidates. Candidate videos go in `videos.items` only with written consent.
// Rules: no invented candidates, numbers, fees or employer claims. The placement fee is "agreed in writing", never quoted here.
import type { PageSpec } from "@/components/blocks/spec";

const WA = "https://wa.me/9779743208282?text=" + encodeURIComponent("Hello, I am an employer in Germany and would like to see candidate profiles for Ausbildung.");

export const MEET_CANDIDATES_PAGES: Record<string, PageSpec> = {
  "meet-our-candidates": {
    seo: {
      title: "Meet Our Candidates: Ausbildung Trainees from Nepal with German B1/B2 | Recruitly Group",
      description: "German employers can request profiles of Nepali Ausbildung candidates with German B1 or B2, an introduction video and checked documents. Candidates pay nothing for placement.",
    },
    hero: {
      eyebrow: "For German employers",
      title: "Meet our Ausbildung candidates: German B1/B2, video and documents ready",
      lead: "Hotels, restaurants and care providers in Germany can request profiles of motivated candidates from Nepal. Each profile comes with a short German video, a German CV and a document checklist. Candidates pay nothing for placement.",
      primary: { label: "Request candidate profiles", to: "#hiring-brief" },
      secondary: { label: "Message us on WhatsApp", href: WA },
      journey: { title: "How an employer hires", steps: ["Send your request", "Receive profiles", "Interview by video", "Training contract", "Visa and arrival"] },
    },
    stats: [
      { value: "B1 or B2", label: "German level, shown with each candidate's certificate" },
      { value: "Video", label: "Each profile includes a short introduction in German" },
      { value: "€0", label: "Charged to candidates for placement" },
      { value: "€1,200", label: "Placement fee per trainee, invoiced only after the visa is issued" },
    ],
    notice: {
      tone: "info",
      title: "Candidates are shown only with consent",
      body: "We publish a candidate's video and details only with their written permission, and we show first name, age, German level and city only. We do not publish phone numbers or full surnames. Employers decide whom to interview and hire, and the embassy decides on visas, so we cannot promise a start date.",
    },
    intro: {
      title: "What you receive for each candidate",
      paragraphs: [
        "A candidate profile is one page plus attachments: the video link, first name, age, German level and exam date, the profession and start month the candidate wants, and a list of the documents that are ready.",
        "You see the candidate speak German before you decide to interview. A short application in German, a tabular CV, school certificate and German language certificate come with the profile. We tell you openly what is still missing.",
        "You choose whom to interview. We arrange the video interview and prepare the candidate for it.",
      ],
      aside: { title: "Professions we start with", items: ["Hotelfachmann/-frau", "Restaurantfachmann/-frau", "Koch/Köchin", "Care professions are being added; ask us"] },
    },
    videos: {
      title: "Candidate introduction videos",
      lead: "Short German introductions, 60 to 90 seconds each.",
      emptyNote: "We are recording our first candidate videos with each candidate's written consent. Send your request below and we will reply with the current profiles and video links for the profession and start month you need.",
      items: [],
    },
    timeline: {
      title: "From request to first day",
      lead: "A realistic plan has months in it, mostly for the visa. We tell you the real status at every step.",
      steps: [
        { title: "You send a short request", body: "Profession, number of trainees, start month, region and housing. Two minutes with the form below.", icon: "clipboard" },
        { title: "We confirm terms in writing", body: "Before we send any profile, we agree the terms with you in writing: a placement fee of €1,200 per trainee, invoiced only after the visa is issued, with no advance payment.", icon: "scale" },
        { title: "You receive matched profiles", body: "One or a few candidates per request, with video, CV and document status.", icon: "users" },
        { title: "Video interview", body: "We arrange it and prepare the candidate. You decide whether to offer a training contract.", icon: "video" },
        { title: "Training contract (Ausbildungsvertrag)", body: "You issue the contract. The candidate uses it for the visa application.", icon: "file" },
        { title: "Visa and preparation", body: "The candidate books the embassy appointment with the contract and documents. We help them prepare the file and check it is complete.", icon: "stamp" },
        { title: "Arrival support", body: "Registration, health insurance, bank account and housing support for the first weeks.", icon: "home" },
      ],
    },
    features: {
      title: "What we ask of every candidate before an introduction",
      lead: "Our standard before we send a profile to you.",
      cols: 2,
      items: [
        { icon: "languages", title: "A German certificate", body: "B1 or B2 from a recognised exam, with the date. We never state a level the candidate has not passed." },
        { icon: "video", title: "A recorded introduction", body: "A short German video, made with the candidate's written consent, that lets you hear their German." },
        { icon: "file", title: "Documents checked", body: "Passport, school certificate, language certificate and a German CV. Anything missing is listed in the profile." },
        { icon: "chat", title: "Interview practice", body: "The candidate practises German interviews before we introduce them, using our free mock interview kit and application kit." },
      ],
    },
    comparison: {
      title: "Who does what",
      columns: ["Employer", "Candidate", "Recruitly Group"],
      highlight: 2,
      rows: [
        { label: "Before the interview", cells: ["Sends request and start month", "Completes German level, CV and documents", "Matches, records the video, checks the file"] },
        { label: "Training contract", cells: ["Issues the Ausbildungsvertrag", "Reviews and signs", "Checks the terms are clear for both sides"] },
        { label: "Visa", cells: ["Supplies company details the embassy needs", "Applies at the embassy", "Prepares the document set and follows progress"] },
        { label: "Arrival", cells: ["Welcomes and trains the trainee", "Registers and starts work", "Supports the first weeks"] },
        { label: "Costs", cells: ["Pays €1,200 per trainee after the visa is issued, plus the normal training pay", "Pays nothing for placement", "Invoices the employer only after the visa is issued"] },
      ],
    },
    hiringForm: { title: "Request candidate profiles", lead: "Tell us the profession, number of trainees and start month. We reply with the next steps and the terms in writing." },
    employerCta: true,
    faqs: {
      title: "Employer questions",
      items: [
        { q: "What does it cost?", a: "Candidates pay nothing for placement. Our placement fee is €1,200 per trainee, invoiced only after the visa is issued, with no advance payment. You also pay the trainee the normal training pay, and we confirm everything in writing before we send any profile." },
        { q: "Which German level do the candidates have?", a: "B1 or B2. Each profile states the certificate and the date. If a candidate is still preparing for an exam, we say so." },
        { q: "Can I interview before I decide?", a: "Yes. You watch the video, then we arrange a video interview. You offer a training contract only if you are convinced." },
        { q: "How long does it take?", a: "The visa is the longest step and depends on the embassy and the candidate's documents. We give you an honest estimate for each case and never promise a start date we cannot control." },
        { q: "Who handles the visa?", a: "The candidate applies at the embassy. We help prepare the documents, and you supply the training contract and any company documents requested." },
        { q: "Why would I use an agency instead of posting the place myself?", a: "You can do both. We save you the screening of applications and the language check, and the candidate arrives with a prepared file. You still make every hiring decision." },
      ],
    },
    related: {
      title: "Explore more",
      items: [
        { label: "Candidate videos by trade", body: "Watch skills videos of skilled workers from Nepal and request them", to: "/employers/candidate-videos" },
        { label: "Hiring Ausbildung trainees for Germany", body: "Employer guide: steps, documents and timeline", to: "/blog/hiring-ausbildung-trainees-for-germany-employer-guide" },
        { label: "Hire from Nepal", body: "How we work with employers", to: "/employers/hire-from-nepal" },
        { label: "Application kit", body: "How we prepare candidates to apply", to: "/germany-ausbildung#application-kit" },
        { label: "Mock interview kit", body: "How candidates practise German interviews", to: "/germany-ausbildung#mock-interview" },
      ],
    },
    closing: {
      title: "Ready to see candidate profiles?",
      body: "Send your request and we reply with next steps and the terms in writing. Candidates pay nothing for placement.",
      primary: { label: "Request candidate profiles", to: "#hiring-brief" },
    },
  },
};
