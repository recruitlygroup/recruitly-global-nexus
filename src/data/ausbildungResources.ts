// Candidate resources shown inside the Germany Ausbildung page (/germany-ausbildung).
// The CV/cover-letter kit and the mock-interview kit live in applicationKit.ts; documents and video are defined here.
// All text is original to Recruitly Group. No invented facts: embassy rules are confirmed against the current Kathmandu checklist.
import type { PageSpec } from "@/components/blocks/spec";
import { APPLICATION_KIT_PAGES } from "./pages/applicationKit";

export const AUSBILDUNG_KIT = APPLICATION_KIT_PAGES["ausbildung-application-kit"];
export const AUSBILDUNG_MOCK = APPLICATION_KIT_PAGES["ausbildung-mock-interview-kit"];

export const AUSBILDUNG_DOCUMENTS: Pick<PageSpec, "notice" | "checklists"> = {
  notice: {
    tone: "info",
    title: "The embassy checklist decides",
    body: "Download the current checklist for the German Embassy in Kathmandu and tick it against this list. Embassies ask for the original documents plus copies, and some documents need an apostille or legalisation. Make it in Germany lists a visa fee of €75 for vocational training. This guide is general information and does not guarantee a visa.",
  },
  checklists: {
    title: "Documents to collect for an Ausbildung file",
    lead: "Collect these before any employer asks. A file is ready only when every box is ticked.",
    groups: [
      { title: "Identity and education", items: ["Passport valid well beyond the training start date, with a colour scan of the data page", "School-leaving certificate and transcripts, original plus copy", "Any other certificates and work or internship references", "Check every name and date matches the passport exactly"] },
      { title: "Language and application", items: ["German certificate (Goethe, telc, ÖSD or similar) at B1 or B2, the certificate itself and not only the result slip", "German CV in tabular form, one to two pages", "Short motivation letter in German, in your own words", "Short German video and the signed data consent form (download it below)"] },
      { title: "Visa stage (after an employer offers a contract)", items: ["Training contract (Ausbildungsvertrag) signed by the employer", "Signed visa application form and the residence-law declaration, filled in online", "Biometric photo to the embassy's rules", "Proof of funds or a sponsor declaration, as the embassy accepts", "Health insurance plan for arrival", "Police clearance certificate only when the embassy asks for it, because it can expire"] },
    ],
  },
};

export const AUSBILDUNG_VIDEO: Pick<PageSpec, "intro" | "comparison" | "checklists"> = {
  intro: {
    title: "Your introduction video",
    paragraphs: [
      "A 60 to 90 second video in German lets an employer hear you before reading a word. Record it on a phone held sideways, face in daylight, in a quiet room with a plain wall behind you. Speak from memory, not from a screen. Ask a German teacher to check your sentences, then put them into your own words.",
    ],
  },
  comparison: {
    title: "The six parts of the video",
    columns: ["Time", "German template (fill the brackets with true facts)"],
    highlight: 1,
    rows: [
      { label: "1. Greeting", cells: ["5 s", "Guten Tag, mein Name ist [Vorname]. Ich bin [Alter] Jahre alt und komme aus [Stadt], Nepal."] },
      { label: "2. German level", cells: ["10 s", "Ich lerne seit [Zeit] Deutsch und habe das Zertifikat [Goethe/telc] [B1/B2] im [Monat Jahr] bestanden."] },
      { label: "3. Why this job", cells: ["20 s", "Ich möchte [Beruf] werden, weil [ein echter Grund]. Ich habe schon [echte Erfahrung] gearbeitet."] },
      { label: "4. Strengths", cells: ["15 s", "Ich arbeite gern im Team und bin [zwei echte Eigenschaften]. Zum Beispiel habe ich [ein kurzes echtes Beispiel]."] },
      { label: "5. Plan", cells: ["15 s", "Ich möchte im [Monat Jahr] die Ausbildung beginnen und bin bereit, [in ganz Deutschland / in der Region X] zu arbeiten."] },
      { label: "6. Close", cells: ["5 s", "Vielen Dank für Ihre Zeit. Ich freue mich auf Ihre Antwort."] },
    ],
  },
  checklists: {
    title: "Video rules and consent",
    groups: [
      { title: "Rules for the candidate", items: ["Say only true things, because employers check and a false claim can end a visa", "No phone number, address or passport details in the video", "Do not mention money you will pay or receive", "Record three takes and send the best one, with no filters or music", "Name the file Vorname_Beruf_Niveau.mp4"] },
      { title: "Consent before publishing", items: ["You sign a one-page consent form before anyone publishes your video", "You choose which details may show: first name, age, level and city", "You can withdraw consent at any time by writing to us, and we delete the video", "We never publish phone numbers or full surnames"] },
    ],
  },
};
