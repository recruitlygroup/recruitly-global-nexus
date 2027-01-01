// Checks for the practice version of the Korean embassy verification registration. Runs in the browser only.
export type Entry = {
  surname: string; givenNames: string; passport: string; passportAgain: string; dob: string; expiry: string;
  email: string; emailAgain: string; phone: string;
};
export type Mistake = { key: string; title: string; fix: string };

export const EMPTY_ENTRY: Entry = { surname: "", givenNames: "", passport: "", passportAgain: "", dob: "", expiry: "", email: "", emailAgain: "", phone: "" };

export const QUESTIONS = [
  { key: "who", q: "Who should fill in the real registration?", options: ["My consultancy", "I fill it in myself", "A friend who types fast"], answer: 1, fix: "Fill it in yourself. Registration through an agent, friend or consultancy can disqualify you." },
  { key: "times", q: "How many times can you register in one round?", options: ["Once", "Twice with two emails", "As many times as I like"], answer: 0, fix: "Register once only per round. Duplicate entries can disqualify you." },
  { key: "speed", q: "How are students chosen?", options: ["First come, first served", "At random from those who register in the window", "By IELTS or TOPIK score"], answer: 1, fix: "Selection is random. Do not rush: check every letter before you submit." },
  { key: "tools", q: "Can you use a bot, macro or AI tool to submit?", options: ["Yes, if it is faster", "No"], answer: 1, fix: "No. Using macros, bots or AI tools can disqualify you." },
  { key: "link", q: "Which link do you use?", options: ["Any link shared in a Facebook group", "The one published by the Korean Embassy in Nepal"], answer: 1, fix: "Use only the link the Embassy publishes on its own website." },
  { key: "visit", q: "If selected, who goes to the Embassy?", options: ["I go in person", "I can send a relative"], answer: 0, fix: "Go yourself. A representative or proxy is not accepted." },
];

export const DOCUMENTS = [
  { key: "doc_passport", label: "My original passport and a scanned copy" },
  { key: "doc_mofa", label: "Original academic documents and copies attested by MoFA Nepal" },
  { key: "doc_moest", label: "NEB or CTEVT copies stamped by the Ministry of Education before MoFA" },
  { key: "doc_form", label: "The Embassy's Application for Attestation form" },
  { key: "doc_letter", label: "A letter of purpose" },
];

const NAME = /^[A-Z][A-Z .'-]*$/;
// Nepali passports: a letter prefix with seven digits, or older all-digit numbers.
const PASSPORT = /^([A-Z]{1,2}\d{7}|\d{7,9})$/;
const TYPO_DOMAINS = /@(gmial|gmai|gamil|gnail|gmaill)\.|\.(con|cmo|comm)$|@gmail\.co$/i;

const addMonths = (iso: string, months: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
};

export function checkEntry(e: Entry, answers: Record<string, number | undefined>, docs: Record<string, boolean>, today: string): Mistake[] {
  const out: Mistake[] = [];
  const add = (key: string, title: string, fix: string) => out.push({ key, title, fix });

  for (const [key, label, value] of [["surname", "Surname", e.surname], ["given", "Given names", e.givenNames]] as const) {
    if (!value.trim()) add(key, `${label} is empty`, "Copy it from your passport.");
    else if (value !== value.trim() || /\s{2}/.test(value)) add(`${key}_space`, `${label} has extra spaces`, "Remove spaces at the start, at the end and any double spaces.");
    else if (!NAME.test(value)) add(`${key}_format`, `${label} is not written as on a passport`, "Use English CAPITAL letters exactly as printed in your passport. No numbers or Nepali script.");
  }
  const passport = e.passport.trim();
  if (!passport) add("passport", "Passport number is empty", "Type it from your passport.");
  else if (e.passport !== passport || !PASSPORT.test(passport)) add("passport_format", "Passport number looks wrong", "Use capital letters and digits with no spaces or dashes. Check the letter O against zero.");
  if (passport && e.passportAgain !== e.passport) add("passport_match", "The two passport numbers are different", "Check the number against your passport, one character at a time.");

  if (!e.dob) add("dob", "Date of birth is empty", "Use the English (AD) date in your passport.");
  else if (e.dob > addMonths(today, -14 * 12) || e.dob < addMonths(today, -60 * 12)) add("dob_range", "Date of birth looks wrong", "Use the AD date in your passport, not the Nepali (BS) date, and check the year.");

  if (!e.expiry) add("expiry", "Passport expiry date is empty", "Copy it from your passport.");
  else if (e.expiry <= today) add("expired", "This passport has expired", "Renew your passport before you apply.");
  else if (e.expiry < addMonths(today, 6)) add("expiry_soon", "Passport expires within six months", "Renew it soon. A visa normally needs more validity than this.");

  const email = e.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) add("email", "Email address is not valid", "The result comes by email, so type an address you can open.");
  else if (TYPO_DOMAINS.test(email)) add("email_typo", "Email address seems to have a spelling mistake", "Check the part after @, for example gmail.com.");
  if (email && e.emailAgain.trim().toLowerCase() !== email.toLowerCase()) add("email_match", "The two email addresses are different", "Type the same address carefully both times.");

  if (!/^(\+?977)?9[678]\d{8}$/.test(e.phone.replace(/[\s-]/g, ""))) add("phone", "Mobile number looks wrong", "Enter your own 10-digit Nepali mobile number.");

  for (const q of QUESTIONS) if (answers[q.key] !== q.answer) add(`rule_${q.key}`, `Rule question: ${q.q}`, q.fix);
  for (const d of DOCUMENTS) if (!docs[d.key]) add(d.key, `Not ready yet: ${d.label}`, "Prepare this before your embassy visit.");
  return out;
}
