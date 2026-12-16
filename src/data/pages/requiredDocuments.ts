// Required documents checklist for all candidate programmes, plus intro-video guidance with sample videos.
// Source of truth for the programme lists: Recruitly Group (owner-supplied list). Other items are marked "when asked".
import type { PageSpec } from "@/components/blocks/spec";

const PDF = "/documents/Recruitly-Group-Document-Checklist.pdf";
const WA = "https://wa.me/9779743208282?text=" + encodeURIComponent("Hello, I downloaded the document checklist and need help preparing my documents.");

export const REQUIRED_DOCUMENTS_PAGES: Record<string, PageSpec> = {
  "required-documents": {
    seo: {
      title: "Required Documents Checklist for Internship, Ausbildung, Work and Study Abroad | Recruitly Group",
      description: "One checklist of the documents you need: general documents for every candidate, then extra documents for internships, Ausbildung in Germany, work visas and study abroad. Download the PDF and see how to record your introduction video.",
    },
    hero: {
      eyebrow: "Free checklist · Download PDF",
      title: "Required documents: one checklist for every programme",
      lead: "Start with the general documents everyone needs, then add the section for your programme: internship, Ausbildung in Germany, employment or study abroad. Download the checklist as a PDF, tick each document, and send us your files.",
      primary: { label: "Download the checklist (PDF)", href: PDF },
      secondary: { label: "Ask us on WhatsApp", href: WA },
      journey: { title: "How to use it", steps: ["Section A: general documents", "Add your programme section", "Scan and name files", "Record your video", "Send to us"] },
    },
    stats: [
      { value: "14", label: "General documents for all candidates" },
      { value: "4", label: "Programme sections: internship, Ausbildung, work, study" },
      { value: "1 PDF", label: "Fillable checklist you can tick on your phone" },
    ],
    notice: {
      tone: "info",
      title: "We confirm the exact list for you",
      body: "This is general guidance. Requirements differ by country, programme, host, employer, embassy and university, and they can change. When you apply, we confirm the exact list for your case and tell you what to add or leave out.",
    },
    checklists: {
      title: "Documents by section",
      lead: "Tick each document as you collect it. Scan in colour, flat, with all four corners visible. Name files with the checklist number, for example A1_Passport.pdf.",
      groups: [
        { title: "A. General documents (all candidates)", items: [
          "A1. Passport valid for more than one year",
          "A2. Digital photo: recent, face clear, plain light background",
          "A3. CV (Europass if you have one)",
          "A4. Your citizenship certificate, front and back",
          "A5. Mother's and father's citizenship certificates, front and back",
          "A6. Digital signature on plain white paper",
          "A7. High school certificate (+2 / Grade 12)",
          "A8. High school transcript",
          "A9. Junior high school certificate and transcript",
          "A10. Other certificates that support your application",
          "A11. Work experience letters, if you work now or have worked",
          "A12. Emirates ID, front and back, only if you are in the UAE now",
          "A13. Signed candidate data consent form",
          "A14. Introduction video",
        ] },
        { title: "B. Internship programmes (additional). No IELTS or PTE needed", items: [
          "B1. Medium of instruction certificate from your school or college",
          "B2. Two letters of recommendation, signed and on letterhead",
          "B3. Proof of current enrolment and current transcript, if you are a student",
        ] },
        { title: "C. Ausbildung in Germany (additional)", items: [
          "C1. German language certificate, B1 or B2",
          "C2. German CV and cover letter",
          "After an employer offers a contract: signed training contract, visa application form and residence-law declaration, biometric photo, proof of funds or sponsor declaration, health insurance plan, and a police clearance only when the embassy asks",
        ] },
        { title: "D. Employment, work visa (additional)", items: [
          "D1. Experience letters for every previous employer",
          "D2. Skill, trade or training certificates and relevant licences",
          "D3. Work video: introduction and short clips of your work",
          "D4. Police clearance and medical report, only when the employer or embassy asks",
          "D5. Employment contract and visa forms, when you have an offer",
        ] },
        { title: "E. Study abroad, student visa (additional)", items: [
          "E1. IELTS, PTE or the test your university accepts (study abroad only)",
          "E2. Certificates and transcripts for every level after high school",
          "E3. Statement of purpose and recommendation letters, only if the university asks",
          "E4. Offer letter from the university, when you receive it",
          "E5. Financial documents, as the university and embassy require",
        ] },
      ],
    },
    features: {
      title: "Your introduction video: show your work",
      lead: "A video lets clients and hosts see and hear you before they read your file. For workers and interns it is best to show your work experience in the video.",
      cols: 2,
      items: [
        { icon: "users", title: "Introduce yourself (20 to 30 seconds)", body: "Your name, age, where you are from, what you studied or work as, and which programme or job you want." },
        { icon: "badge", title: "Show your experience (30 to 60 seconds)", body: "Say where you worked or trained, for how long and what you did. If you can, add a few short clips of you doing the work: serving, cooking, front desk, using tools, caring for a patient." },
        { icon: "video", title: "Record it well", body: "Phone held sideways and steady, daylight on your face, quiet place, plain background. Speak clearly in your own words. One to two minutes in total." },
        { icon: "shield", title: "Keep it safe and true", body: "Say only true things. Do not say or show your phone number, address or passport details. Sign the data consent form before we publish or share your video." },
      ],
    },
    videos: {
      title: "Watch our sample videos",
      lead: "See how other candidates introduce themselves, then record yours.",
      emptyNote: "Sample videos are being added.",
      items: [
        { id: "IQQ_2QUHDmQ", title: "Internship introduction video: Mia Maria", caption: "A sample intern introduction" },
      ],
      playlists: [
        { label: "Skilled workers: introduction and working videos", url: "https://youtube.com/playlist?list=PL3gUph2UhRSK3Yn_5iaE4N9g1-GjG-rdC" },
      ],
    },
    apply: true,
    faqs: {
      title: "Documents FAQ",
      items: [
        { q: "Do I need every document before I apply?", a: "No. Start with what you have, tick it off, and message us about the rest. We tell you which documents are needed first and which can wait until you have an offer." },
        { q: "What if I do not have a Europass CV?", a: "A clear CV of one to two pages is fine. We can help you format it." },
        { q: "Why do you ask for my parents' citizenship certificates?", a: "Many programmes and embassies ask for family identity documents. We tell you if yours does not need them." },
        { q: "What is a medium of instruction certificate?", a: "A letter from your school or college that states the language your teaching was in, such as English. Ask your institution's office." },
        { q: "Can I send photos of my documents?", a: "Yes, if the photo is flat, in colour, readable and shows all four corners. A scan is better." },
        { q: "Will having all documents guarantee a place or a visa?", a: "No. Hosts, employers, universities and embassies decide. Complete documents help your application move faster." },
      ],
    },
    related: {
      title: "Explore more",
      items: [
        { label: "Germany Ausbildung: free candidate kit", body: "CV, cover letter, video and interview practice", to: "/germany-ausbildung#candidates" },
        { label: "Internship programmes", body: "Countries, requirements and how to apply", to: "/intern-recruitment" },
        { label: "How to apply", body: "Steps for job seekers", to: "/job-seekers/how-to-apply" },
        { label: "Security and scams", body: "How to stay safe when applying abroad", to: "/security-and-scams" },
      ],
    },
    closing: {
      title: "Ready to prepare your documents?",
      body: "Download the checklist, start with Section A, and message us when you have questions. We confirm the exact list for your programme.",
      primary: { label: "Download the checklist (PDF)", href: PDF },
    },
  },
};
