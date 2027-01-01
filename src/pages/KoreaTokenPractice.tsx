// /korea-token-practice — rehearsal of the Korean embassy document verification registration.
// It does not contact the embassy. Passport numbers and dates of birth stay in the browser.
import { useState, type FormEvent } from "react";
import { useSEO } from "@/hooks/useSEO";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DOCUMENTS, EMPTY_ENTRY, QUESTIONS, checkEntry, type Entry, type Mistake } from "@/lib/tokenPractice";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const box = "bg-white border border-border rounded-md p-6 space-y-4";

const FIELDS: { key: keyof Entry; label: string; type?: string; hint?: string }[] = [
  { key: "surname", label: "Surname (as in passport)" },
  { key: "givenNames", label: "Given names (as in passport)" },
  { key: "passport", label: "Passport number" },
  { key: "passportAgain", label: "Passport number again" },
  { key: "dob", label: "Date of birth (AD)", type: "date" },
  { key: "expiry", label: "Passport expiry date", type: "date" },
  { key: "email", label: "Email", type: "email" },
  { key: "emailAgain", label: "Email again", type: "email" },
  { key: "phone", label: "Mobile number", type: "tel" },
];

const KoreaTokenPractice = () => {
  const [entry, setEntry] = useState<Entry>(EMPTY_ENTRY);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [docs, setDocs] = useState<Record<string, boolean>>({});
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<Mistake[] | null>(null);
  const [saveNote, setSaveNote] = useState("");
  const [sel, setSel] = useState({ name: "", email: "", consent: false });
  const [selNote, setSelNote] = useState("");

  useSEO({ title: "Korea Embassy Token Practice Form for Nepali Students | Recruitly Group", description: "Practise the Korean Embassy document verification registration before 8 January 2027 and see your mistakes. Free. Not the official form.", canonicalUrl: "https://www.recruitlygroup.com/korea-token-practice" });

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const mistakes = checkEntry(entry, answers, docs, new Date().toLocaleDateString("en-CA"));
    setResult(mistakes);
    setSaveNote("");
    window.scrollTo({ top: 0 });
    if (!consent) return;
    const { error } = await db.from("token_practice").insert({
      kind: "practice", full_name: `${entry.givenNames} ${entry.surname}`.trim(), email: entry.email.trim(),
      phone: entry.phone.trim().slice(0, 30) || null, consent: true, mistakes: mistakes.map((m) => m.key),
    });
    setSaveNote(error ? "We could not save your email, so we will not be able to write to you. Check your name and email and try again." : "Saved. Our team may email you about the next steps.");
  };

  const reportSelected = async (ev: FormEvent) => {
    ev.preventDefault();
    const { error } = await db.from("token_practice").insert({ kind: "selected", full_name: sel.name.trim(), email: sel.email.trim(), consent: sel.consent });
    setSelNote(error ? "Not sent. Check your name, email and the consent box." : "Congratulations. Our team will email you.");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <header className="space-y-3">
        <h1 className="text-3xl font-extrabold text-primary">Korea Embassy token: practice form</h1>
        <p className="text-slate-700">Rehearse before the real document verification registration. The first window is <strong>8 to 11 January 2027</strong>.</p>
        <div role="note" className="border-2 border-accent rounded-md p-4 text-sm bg-white">
          <strong>This is practice only.</strong> It is not the Embassy's form, it does not register you and it cannot improve your chance of selection. The real fields may be different. Register yourself, once, using the link on the{" "}
          <a className="underline" href="https://np.mofa.go.kr/np-en/index.do" target="_blank" rel="noopener noreferrer">Korean Embassy in Nepal website</a>.
        </div>
      </header>

      {result ? (
        <section className={box} aria-live="polite">
          <h2 className="text-2xl font-bold text-primary">{result.length ? `${result.length} thing${result.length > 1 ? "s" : ""} to fix` : "No mistakes found"}</h2>
          {!result.length && <p>Check the same details once more against your passport on the real day.</p>}
          <ol className="space-y-3 list-decimal pl-5">
            {result.map((m) => <li key={m.key}><span className="font-semibold">{m.title}</span><span className="block text-sm text-slate-600">{m.fix}</span></li>)}
          </ol>
          {saveNote && <p className="text-sm">{saveNote}</p>}
          <Button onClick={() => setResult(null)}>Practise again</Button>
        </section>
      ) : (
        <form onSubmit={submit} noValidate autoComplete="off" className="space-y-6">
          <fieldset className={box}>
            <legend className="sr-only">Your details</legend>
            <h2 className="text-xl font-bold text-primary">1. Your details</h2>
            <p className="text-sm text-slate-600">Type them with your passport in your hand. Your passport number and date of birth are checked on your phone and are never sent to us.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <label key={f.key} className="space-y-1 text-sm font-medium">
                  <span>{f.label}</span>
                  <Input type={f.type ?? "text"} value={entry[f.key]} onChange={(e) => setEntry({ ...entry, [f.key]: e.target.value })} />
                </label>
              ))}
            </div>
          </fieldset>

          <div className={box}>
            <h2 className="text-xl font-bold text-primary">2. Do you know the rules?</h2>
            {QUESTIONS.map((q) => (
              <fieldset key={q.key} className="space-y-1">
                <legend className="font-medium">{q.q}</legend>
                {q.options.map((o, i) => (
                  <label key={o} className="flex gap-2 text-sm py-1">
                    <input type="radio" name={q.key} checked={answers[q.key] === i} onChange={() => setAnswers({ ...answers, [q.key]: i })} />{o}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>

          <div className={box}>
            <h2 className="text-xl font-bold text-primary">3. Tick what you already have</h2>
            {DOCUMENTS.map((d) => (
              <label key={d.key} className="flex gap-2 text-sm">
                <input type="checkbox" checked={!!docs[d.key]} onChange={(e) => setDocs({ ...docs, [d.key]: e.target.checked })} />{d.label}
              </label>
            ))}
          </div>

          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            Save my name, email, mobile number and mistakes, and email me about next steps. (Optional: you can practise without ticking.)
          </label>
          <Button type="submit" size="lg" className="w-full">Check my mistakes</Button>
        </form>
      )}

      <form onSubmit={reportSelected} className={box}>
        <h2 className="text-xl font-bold text-primary">Did the Embassy select you?</h2>
        <p className="text-sm text-slate-600">The Embassy emails you directly. Tell us, and we will email you about preparing for your visit.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-medium"><span>Full name</span><Input required value={sel.name} onChange={(e) => setSel({ ...sel, name: e.target.value })} /></label>
          <label className="space-y-1 text-sm font-medium"><span>Email</span><Input required type="email" value={sel.email} onChange={(e) => setSel({ ...sel, email: e.target.value })} /></label>
        </div>
        <label className="flex gap-2 text-sm"><input type="checkbox" required checked={sel.consent} onChange={(e) => setSel({ ...sel, consent: e.target.checked })} />You may save these details and email me.</label>
        <Button type="submit" variant="outline">I got selected</Button>
        {selNote && <p className="text-sm" role="status">{selNote}</p>}
      </form>
    </div>
  );
};

export default KoreaTokenPractice;
