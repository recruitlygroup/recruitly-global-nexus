// South Korea admission and scholarship eligibility checker, shown on /wisescore.
import { useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, GraduationCap, MessageCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { track } from "@/lib/track";
import { CHECKED_ON, GKS, SOURCES, UNIVERSITIES } from "@/data/korea/eligibility";
import { NOC_NOTE } from "@/data/studyCountries";
import { whatsappLink } from "../config";
import { checkKorea, type Education, type KoreaGoal, type KoreaInput, type KoreaResult, type Status } from "./logic";

export interface KoreaPrefill { goal?: KoreaGoal; education?: Education; gradeScale?: "gpa" | "percentage"; grade?: string; ielts?: string }

const selectCls = "h-12 w-full rounded-2xl border-2 border-input bg-background px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const Field = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div><label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-foreground">{label}</label>{children}</div>
);

const Icon = ({ s }: { s: Status }) => s === "pass"
  ? <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" aria-label="Meets" />
  : s === "fail" ? <XCircle className="h-5 w-5 shrink-0 text-red-600" aria-label="Does not meet" />
  : <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" aria-label="Check" />;

const num = (v: string, min: number, max: number) => {
  const n = parseFloat(v);
  return v.trim() === "" || isNaN(n) || n < min || n > max ? null : n;
};

export const KoreaChecker = ({ prefill }: { prefill?: KoreaPrefill }) => {
  const [goal, setGoal] = useState<KoreaGoal>(prefill?.goal ?? "bachelor");
  const [education, setEducation] = useState<Education>(prefill?.education ?? "grade-12");
  const [age, setAge] = useState("");
  const [gradeScale, setGradeScale] = useState<"gpa" | "percentage">(prefill?.gradeScale ?? "gpa");
  const [grade, setGrade] = useState(prefill?.grade ?? "");
  const [topik, setTopik] = useState("0");
  const [ielts, setIelts] = useState(prefill?.ielts ?? "");
  const [funds, setFunds] = useState("");
  const [out, setOut] = useState<{ input: KoreaInput; result: KoreaResult } | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input: KoreaInput = {
      goal, education, gradeScale, topik: Number(topik),
      age: num(age, 14, 60), grade: num(grade, 0, gradeScale === "gpa" ? 4 : 100), ielts: num(ielts, 0, 9), fundsUsd: num(funds, 0, 1_000_000),
    };
    const result = checkKorea(input);
    setOut({ input, result });
    track("korea_eligibility_check", { goal, verdict: result.verdict });
  };

  const message = out
    ? `Hi! I used the Korea eligibility checker. Goal: ${out.input.goal}. TOPIK: ${out.input.topik || "none"}. IELTS: ${out.input.ielts ?? "none"}. Result: ${out.result.headline} Can you help me apply?`
    : "";

  return (
    <section aria-labelledby="korea-check-title" className="mx-auto w-full max-w-4xl rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-8">
      <h2 id="korea-check-title" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
        <GraduationCap className="h-7 w-7 text-primary" aria-hidden /> South Korea admission and scholarship check
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">See your visa route (D-2 or D-4-1), what you still need and which scholarships your scores reach. Rules checked {CHECKED_ON}.</p>

      <p className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"><b>Before you pay (Nepali students):</b> {NOC_NOTE}</p>

      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field id="kr-goal" label="What do you want to study?">
          <select id="kr-goal" className={selectCls} value={goal} onChange={(e) => setGoal(e.target.value as KoreaGoal)}>
            <option value="language">Korean language course (D-4-1)</option><option value="bachelor">Bachelor's degree (D-2)</option><option value="master">Master's degree (D-2)</option>
          </select>
        </Field>
        <Field id="kr-edu" label="Highest education completed">
          <select id="kr-edu" className={selectCls} value={education} onChange={(e) => setEducation(e.target.value as Education)}>
            <option value="below-12">Below Grade 12</option><option value="grade-12">Grade 12 / +2</option><option value="bachelor">Bachelor's degree</option><option value="master">Master's degree</option>
          </select>
        </Field>
        <Field id="kr-scale" label="Grade type">
          <select id="kr-scale" className={selectCls} value={gradeScale} onChange={(e) => { setGradeScale(e.target.value as "gpa" | "percentage"); setGrade(""); }}>
            <option value="gpa">GPA (out of 4)</option><option value="percentage">Percentage</option>
          </select>
        </Field>
        <Field id="kr-grade" label={gradeScale === "gpa" ? "Your GPA" : "Your percentage"}>
          <Input id="kr-grade" type="number" inputMode="decimal" step="0.01" min={0} max={gradeScale === "gpa" ? 4 : 100} value={grade} onChange={(e) => setGrade(e.target.value)} className="h-12 rounded-2xl border-2" />
        </Field>
        <Field id="kr-topik" label="TOPIK level">
          <select id="kr-topik" className={selectCls} value={topik} onChange={(e) => setTopik(e.target.value)}>
            <option value="0">No TOPIK yet</option>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>Level {n}</option>)}
          </select>
        </Field>
        <Field id="kr-ielts" label="IELTS overall (leave empty if none)">
          <Input id="kr-ielts" type="number" inputMode="decimal" step="0.5" min={0} max={9} value={ielts} onChange={(e) => setIelts(e.target.value)} className="h-12 rounded-2xl border-2" />
        </Field>
        <Field id="kr-age" label="Your age">
          <Input id="kr-age" type="number" inputMode="numeric" min={14} max={60} value={age} onChange={(e) => setAge(e.target.value)} className="h-12 rounded-2xl border-2" />
        </Field>
        <Field id="kr-funds" label="Bank balance you can show (USD)">
          <Input id="kr-funds" type="number" inputMode="numeric" min={0} step={500} value={funds} onChange={(e) => setFunds(e.target.value)} className="h-12 rounded-2xl border-2" />
        </Field>
        <Button type="submit" size="lg" className="h-14 text-lg font-bold shadow-lg shadow-primary/25 sm:col-span-2">Check my eligibility</Button>
      </form>

      {out && (
        <div className="mt-8" aria-live="polite">
          <div className="rounded-2xl bg-gradient-to-br from-[hsl(var(--ink))] via-[hsl(var(--primary-dark))] to-primary p-5 text-white">
            <p className="text-sm font-bold uppercase tracking-widest text-[hsl(var(--amber))]">Visa route: {out.result.visa}</p>
            <p className="mt-1 text-xl font-extrabold">{out.result.headline}</p>
          </div>

          <ul className="mt-4 space-y-3">
            {[...out.result.checks, out.result.gks].map((c) => (
              <li key={c.label} className="flex items-start gap-3 rounded-2xl border border-border p-4">
                <Icon s={c.status} /><p className="text-sm text-foreground/80"><b className="text-foreground">{c.label}.</b> {c.detail}</p>
              </li>
            ))}
          </ul>

          {out.input.goal === "bachelor" && (
            <>
              <h3 className="mt-8 text-xl font-extrabold text-foreground">Scholarships your scores reach</h3>
              <p className="mt-1 text-sm text-muted-foreground">First-year awards by language score at {UNIVERSITIES.length} universities we checked. Admission is a separate decision.</p>
              {out.result.awards.length === 0
                ? <p className="mt-3 rounded-2xl border border-dashed border-border p-4 text-sm text-foreground">No score-based award yet. Standard admission is still possible where you meet the language rule. TOPIK 3 or IELTS 5.5 is where most awards start.</p>
                : <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {out.result.awards.map((a) => (
                    <li key={a.university.name} className="rounded-2xl border border-border p-4">
                      <p className="font-bold text-foreground">{a.university.name} <span className="font-normal text-muted-foreground">· {a.university.city}</span></p>
                      <p className="mt-1 font-semibold text-primary">{a.tier.award}</p>
                      <p className="mt-1 text-xs text-muted-foreground">By your {a.by} score. Bank balance: {a.university.funds}.{a.university.note ? ` ${a.university.note}` : ""}</p>
                      <a href={a.university.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-primary underline">{a.university.guide}<span className="sr-only"> (opens in a new tab)</span></a>
                    </li>
                  ))}
                </ul>}
            </>
          )}

          {out.input.goal !== "language" && (
            <div className="mt-4 rounded-2xl border border-border p-4 text-sm text-foreground/80">
              <b className="text-foreground">What GKS covers:</b> {GKS.benefits.join(" · ")}.
            </div>
          )}

          <Button asChild size="lg" className="mt-6 h-auto min-h-14 w-full gap-2 whitespace-normal py-3 text-base font-bold sm:text-lg">
            <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" onClick={() => track("korea_eligibility_whatsapp", { goal: out.input.goal })}>
              <MessageCircle className="h-5 w-5" aria-hidden /> Talk to a counsellor on WhatsApp
            </a>
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">
            This is a guide, not an admission, scholarship or visa decision. Scholarships and rules change each intake: confirm on the official page before paying any fee. Sources:{" "}
            {Object.values(SOURCES).map((s, n) => (
              <span key={s.url}>{n > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label}</a></span>
            ))}.
          </p>
        </div>
      )}
    </section>
  );
};
