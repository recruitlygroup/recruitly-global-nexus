// Learn with Recruitly: language and entrance-test classes. Add sections by extending these PageSpec objects.
// Rules: no invented fees, results, teacher credentials or batch dates. Anything not confirmed says "confirmed at enquiry".
import type { PageSpec } from "@/components/blocks/spec";

const CLASS_NOTICE = { tone: "info" as const, title: "Classes are separate from placement", body: "Recruitly Group does not charge workers for recruitment or placement. Language and test-preparation classes are a separate paid service, priced on their own. Joining a class never guarantees a job, a place or a visa, and you can use our placement service without buying a class." };

export const LEARN_PAGES: Record<string, PageSpec> = {
  learn: {
    seo: { title: "Learn with Recruitly Group | German Language & IMAT Classes in Nepal", description: "German language classes (A1 to B2) for nursing, Ausbildung and healthcare careers in Germany, and IMAT preparation for MBBS in Italy. In-class in Nepal, online classes planned." },
    hero: { eyebrow: "Learn with Recruitly", title: "Language and test preparation for careers abroad", lead: "German classes for nursing, Ausbildung, doctors and physiotherapists, and IMAT preparation for English-taught medicine in Italy. Start with a free level check or demo class.", primary: { label: "Book a free level check", to: "/learn/german#enquiry" }, secondary: { label: "IMAT for Italy", to: "/learn/imat" } },
    notice: CLASS_NOTICE,
    features: { title: "Our courses", lead: "Two programmes today. Online classes and more courses will be added here.", cols: 2, items: [
      { icon: "languages", title: "German language, A1 to B2", body: "General German plus career tracks: nursing, Ausbildung, doctors (specialist language exam) and physiotherapy." },
      { icon: "stethoscope", title: "IMAT preparation", body: "A structured course with weekly mock tests for English-taught medicine and surgery at Italian public universities." },
      { icon: "video", title: "Online classes (planned)", body: "Live online batches so students outside our centre can join. Details will be posted here when they are confirmed." },
      { icon: "handshake", title: "Free placement support", body: "If you reach the required level and fit an employer's need, we introduce you for free. This is separate from class fees." },
    ] },
    related: { title: "Explore", items: [
      { label: "German language classes", body: "A1 to B2 and career tracks", to: "/learn/german" },
      { label: "IMAT preparation", body: "MBBS in Italy", to: "/learn/imat" },
      { label: "Ausbildung in Germany", body: "Employer-backed training places", to: "/germany-ausbildung" },
      { label: "Study in Italy", body: "Universities, fees and visa roadmap", to: "/study-abroad/italy" },
    ] },
    faqs: { title: "Common questions", items: [
      { q: "Do I have to pay for placement?", a: "No. Recruitly Group does not charge workers for recruitment or placement. Classes are a separate paid service." },
      { q: "Will taking a class guarantee me a job or a visa?", a: "No. Employers decide who they hire, and authorities decide on recognition and visas. We prepare you and, where you fit, introduce you to employers." },
      { q: "How much do classes cost and when do batches start?", a: "Fees and start dates are confirmed at enquiry so you always get current information." },
      { q: "Are online classes available?", a: "They are planned. Tell us on the enquiry form if you prefer online and we will contact you when they open." },
    ] },
  },

  "learn-german": {
    seo: { title: "German Language Classes in Nepal A1 to B2 | Nursing, Ausbildung, Doctors", description: "German classes for nurses, Ausbildung applicants, doctors and physiotherapists heading to Germany. B2 for nursing recognition. Free level check; placement stays free." },
    hero: { eyebrow: "German language", title: "German classes for healthcare and Ausbildung careers", lead: "From A1 to B2, with career tracks for nurses, Ausbildung applicants, doctors and physiotherapists. Take a free level check or demo class first.", primary: { label: "Book a free level check", to: "/learn/german#enquiry" }, secondary: { label: "See the course path", to: "/learn/german#path" }, journey: { title: "Your path", steps: ["Level check", "A1 to B2 classes", "Exam", "Recognition and job offer", "Visa and arrival"] } },
    notice: CLASS_NOTICE,
    stats: [{ value: "B2", label: "General German level required for nursing recognition" }, { value: "A1 to B2", label: "Course levels offered" }, { value: "Free", label: "Placement for workers" }],
    intro: { title: "What level do you actually need?", paragraphs: [
      "For nurses, German at B2 or higher is a standard requirement for recognition, and a work visa needs full recognition plus a concrete job offer. Healthcare employers also expect nursing-specific German on top of general German.",
      "Doctors are assessed through a specialist language test (Fachsprachprüfung) as part of the licence process. The exact level and exam are set by the state authority, so we confirm them with you for your state.",
      "Ausbildung (paid vocational training) is a different route. Employers usually ask for German at B1 or B2 and a good interview. Requirements differ by occupation and employer.",
      "Physiotherapists: requirements depend on recognition by the German authority in your state. We confirm the current language level with you before you enrol.",
    ], aside: { title: "Always confirm", items: ["Required level can differ by German state", "Accepted certificates differ (Goethe, telc, ÖSD and others)", "Authorities may ask for certificates not older than a set number of years", "We help you check before you book an exam"] } },
    timeline: { title: "Course path", lead: "Each level builds on the last. Your level check decides where you start.", steps: [
      { title: "Level check (free)", body: "A short test and a conversation so we place you correctly.", icon: "search" },
      { title: "A1 and A2", body: "Foundations: reading, listening, speaking and writing.", icon: "book" },
      { title: "B1", body: "Everyday and work situations; the usual minimum for many Ausbildung offers.", icon: "languages" },
      { title: "B2", body: "The level used for nursing recognition. Includes exam practice.", icon: "award" },
      { title: "Career German", body: "Nursing, doctor (specialist language exam) or physiotherapy tracks: patient talks, handovers, documentation.", icon: "stethoscope" },
      { title: "Exam booking", body: "We guide you on an accepted exam provider and the booking process.", icon: "clipboard" },
    ] },
    features: { title: "Tracks", cols: 2, items: [
      { icon: "stethoscope", title: "Nursing (Pflege)", body: "General German to B2, then nursing communication for ward and care-home work." },
      { icon: "graduation", title: "Ausbildung", body: "German for vocational training plus CV, interview and employer-call practice." },
      { icon: "heart", title: "Doctors", body: "Medical German and preparation for the specialist language test." },
      { icon: "users", title: "Physiotherapists", body: "German for patient care and documentation. Level confirmed against current recognition rules." },
    ] },
    enquiry: { title: "Book your free level check", lead: "Tell us a little about you. We will call to arrange it.", course: "German", options: ["German A1", "German A2", "German B1", "German B2", "Nursing German", "Ausbildung preparation", "Doctors: specialist language exam", "Physiotherapy German", "Not sure, test me"], levelLabel: "My current German level", levels: ["Beginner (none)", "A1", "A2", "B1", "B2 or higher", "Not sure"] },
    faqs: { title: "German class FAQ", items: [
      { q: "Is B2 enough for nursing in Germany?", a: "B2 is the usual language requirement for recognition. You also need your qualification recognised and a job offer. Employers often value nursing-specific German as well." },
      { q: "How long does it take to reach B2?", a: "It depends on your starting level, study hours and practice. We give you a realistic estimate after your level check, not a fixed promise." },
      { q: "Do you charge for placement?", a: "No. Placement is free for workers. Classes are a separate paid service." },
      { q: "Can I take the class if I do not want to work in Germany?", a: "Yes. The classes are open to any learner." },
      { q: "Do you offer online German classes?", a: "Planned. Choose \"Online\" on the form and we will contact you when batches open." },
    ] },
    related: { title: "Related", items: [
      { label: "Ausbildung in Germany", to: "/germany-ausbildung" }, { label: "Free Ausbildung application kit", to: "/learn/ausbildung-application-kit" }, { label: "Mock interview kit", to: "/learn/ausbildung-mock-interview-kit" }, { label: "Germany care assistants guide", to: "/blog/germany-care-assistants-elderly-care-recruit-nepal" },
      { label: "All Learn courses", to: "/learn" }, { label: "IMAT preparation", to: "/learn/imat" },
    ] },
  },

  "learn-imat": {
    seo: { title: "IMAT Preparation Classes in Nepal | MBBS in Italy in English", description: "IMAT preparation for English-taught Medicine and Surgery at Italian public universities. Structured course with mock tests. Honest expectations; fees confirmed at enquiry." },
    hero: { eyebrow: "IMAT preparation", title: "Prepare for MBBS in Italy with a structured IMAT course", lead: "A planned course with weekly mock tests for the International Medical Admissions Test, plus guidance on pre-enrolment, university choice and the student visa.", primary: { label: "Register your interest", to: "/learn/imat#enquiry" }, secondary: { label: "Study in Italy", to: "/study-abroad/italy" }, journey: { title: "Admission path", steps: ["Course", "Pre-enrolment", "IMAT registration", "IMAT exam", "Ranking and enrolment", "Visa"] } },
    notice: { tone: "warning", title: "Selection is competitive", body: "In 2025 about 13,500 candidates sat the IMAT for roughly 1,750 seats. No course can guarantee a seat. We promise structured preparation and honest feedback, not admission." },
    stats: [{ value: "Sept", label: "IMAT is held once a year (2026: 29 September)" }, { value: "1", label: "Single national test for English-taught medicine at public universities" }],
    intro: { title: "How the IMAT works", paragraphs: [
      "The IMAT is the entrance test for English-taught Medicine and Surgery (and dentistry and veterinary medicine) at Italian public universities. It is a pen-and-paper test in English, designed by Cambridge Assessment. You can rank several universities in priority order.",
      "The 2027 date has not been announced yet. It is expected in September 2027, with registration expected in late August on the Universitaly portal. We will publish the official dates here when the ministry announces them.",
      "Non-EU students must complete pre-enrolment before registering, and a student visa is needed for study. Dates and rules are set each year by the Italian ministry.",
    ], aside: { title: "What our course covers", items: ["Biology, chemistry, physics and maths", "Logical reasoning and general knowledge", "Timed mock tests every week", "Score tracking and feedback", "University choice, pre-enrolment and visa guidance"] } },
    timeline: { title: "Suggested preparation timeline", lead: "Batch dates are confirmed at enquiry. This is the working plan for the 2027 cycle.", steps: [
      { title: "Foundation (months 1 to 3)", body: "Core science and maths revision, test format and reasoning basics.", icon: "book" },
      { title: "Practice (months 4 to 5)", body: "Topic tests, past-style questions and timing.", icon: "target" },
      { title: "Mocks (months 6 to 7)", body: "Full timed mock tests, review sessions and weak-area work.", icon: "gauge" },
      { title: "Application", body: "Universitaly account, pre-enrolment, university ranking and documents.", icon: "filecheck" },
      { title: "Exam and results", body: "Sit the IMAT, then follow the ranking and enrolment rounds.", icon: "award" },
      { title: "Visa and travel", body: "Student visa preparation, accommodation and arrival.", icon: "plane" },
    ] },
    enquiry: { title: "Register your interest in the IMAT batch", lead: "Tell us about you and we will share the current plan, dates and fees.", course: "IMAT", options: ["IMAT full course", "IMAT mock tests only", "University and visa guidance only", "Online IMAT class (when available)"], levelLabel: "My current stage", levels: ["Studying +2 science", "Completed +2 science", "Studying MBBS / other degree", "Other"] },
    faqs: { title: "IMAT FAQ", items: [
      { q: "Can you guarantee admission?", a: "No. Admission depends on your score against other candidates and the seats available." },
      { q: "Do I need science in +2?", a: "Italian medicine programmes expect a science-based secondary background. Confirm eligibility on the official call for applications each year." },
      { q: "When is the next IMAT?", a: "The date is announced by the Italian ministry. It is expected in September 2027." },
      { q: "Are there other English-medium medicine routes in Italy?", a: "Yes. Some private universities run their own tests. Ask us and we will share what is currently open." },
      { q: "Is there an online option?", a: "Planned. Select online on the form and we will contact you." },
    ] },
    related: { title: "Related", items: [
      { label: "Study in Italy", to: "/study-abroad/italy" }, { label: "Italy financial documents", to: "/italy-financial-documents" },
      { label: "All Learn courses", to: "/learn" }, { label: "German classes", to: "/learn/german" },
    ] },
  },
};
