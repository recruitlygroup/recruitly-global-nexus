// src/pages/GermanyAusbildung.tsx — new page.
// Register in src/App.tsx (inside the <Layout /> routes, next to /intern-recruitment):
//   const GermanyAusbildung = lazy(() => import("./pages/GermanyAusbildung"));
//   <Route path="/germany-ausbildung" element={<GermanyAusbildung />} />
// Then add "/germany-ausbildung" to scripts/generate-sitemap.mjs / prerender routes if you list pages there.
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, CheckCircle2, Loader2, Send } from "lucide-react";
import PageHero from "@/components/PageHero";
import CandidateResources from "@/components/ausbildung/CandidateResources";
import { useSEO } from "@/hooks/useSEO";
import { submitHiringRequest, emailHiringRequest } from "@/lib/hiringSubmit";
import { trackLead } from "@/lib/analytics";


const TRACKS = [
  { t: "Nursing (Pflege)", b: "Training to work in nursing and patient care. Requirements and recognition steps vary, so we confirm them for each cohort." },
  { t: "Hotel & Hospitality", b: "Training for hotels and restaurants: front office, service and operations." },
  { t: "Culinary / Kitchen", b: "Professional kitchen training in hotels, restaurants and catering." },
  { t: "Elderly Care", b: "Training for care homes and home-care providers." },
  { t: "Automotive Mechatronics", b: "Technical training in vehicle diagnostics and repair for workshops and dealers." },
  { t: "Logistics", b: "Training for warehousing, transport and supply-chain employers." },
];

const BENEFITS = [
  { t: "Pre-selected candidates", b: "Candidates are screened and interviewed against your occupation's requirements." },
  { t: "Language preparation", b: "Candidates work on German before arrival, with progress shared with you." },
  { t: "Documentation support", b: "We prepare candidate files and coordinate the visa process." },
  { t: "Ethical sourcing", b: "No placement fee to candidates and no debt-bonded arrangements." },
  { t: "Clear commitments", b: "Responsibilities, timelines and costs are agreed in writing before selection." },
  { t: "Retention support", b: "We stay in touch after arrival to help candidates settle in and complete training." },
];

const EMP_STEPS = [
  { t: "Register interest", b: "Tell us your occupations, location and number of training places." },
  { t: "Role brief", b: "We confirm requirements, language level, start date and conditions with you." },
  { t: "Selection and preparation", b: "You interview shortlisted candidates. Approved candidates begin language preparation." },
  { t: "Contract, visa and arrival", b: "We coordinate documentation and arrival, and follow up after they start." },
];

const INST_STEPS = [
  { t: "Discovery Call", b: "We review your programmes, cohort sizes and German-language readiness." },
  { t: "MoU Signing", b: "A written agreement fixes responsibilities, the Programme Fee and student protections." },
  { t: "Cohort Selection & Preparation", b: "Eligible students are shortlisted and begin language preparation and documentation." },
  { t: "Deployment & Monitoring", b: "Arrival support and regular reports back to your institution." },
];

const ORG_TYPES = ["Hotel / Restaurant group", "Care home / Care provider", "Hospital / Clinic", "Automotive workshop / Dealer", "Logistics company", "College / Training institute", "Other"];
const TRACK_OPTS = ["Nursing (Pflege)", "Hotel & Hospitality", "Culinary/Kitchen", "Elderly Care", "Automotive Mechatronics", "Logistics", "Other"];
const PROVIDES = ["Training allowance", "Accommodation support", "German language course support", "Relocation support"];

const field = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-base font-normal focus:outline-none focus:ring-2 focus:ring-primary/40";
const lbl = "block text-sm font-semibold text-foreground";

const Steps = ({ items }: { items: { t: string; b: string }[] }) => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
    {items.map((s, i) => (
      <div key={s.t} className="bg-white border border-border rounded-md p-6">
        <span className="w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center mb-3">{i + 1}</span>
        <h3 className="font-bold text-primary mb-1">{s.t}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{s.b}</p>
      </div>
    ))}
  </div>
);

const Chip = ({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: string }) => (
  <label className="relative cursor-pointer">
    <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
    <span className="inline-block px-4 py-2 rounded-full border border-slate-300 bg-white text-sm font-medium peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-amber-400">{children}</span>
  </label>
);

const InterestForm = () => {
  const [tracks, setTracks] = useState<string[]>([]);
  const [provides, setProvides] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const thanksRef = useRef<HTMLDivElement>(null);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsg("");
    const fd = new FormData(e.currentTarget);
    if (fd.get("botcheck")) return;
    if (tracks.length === 0) { setMsg("Please select at least one training track."); return; }
    const email = String(fd.get("email") || "");
    const g = (k: string) => String(fd.get(k) || "");
    const payload: Record<string, string> = {
      subject: "New Germany Ausbildung Interest: Recruitly",
      from_name: "Recruitly Germany Ausbildung Page",
      "Organisation Name": g("org"),
      "Type of Organisation": g("otype"),
      "City / State": g("loc"),
      "Training Places per Year": g("count"),
      "Training Tracks": tracks.join(", "),
      "Preferred Start Period": g("period"),
      "Employer Provides": provides.join(", ") || "Not specified",
      "Contact Person": g("contact"),
      "Job Title": g("jobtitle"),
      email, replyto: email,
      "Phone / WhatsApp": g("phone"),
      "Additional Notes": g("notes"),
    };
    setStatus("sending");
    const { access_key: _k, subject, from_name, ...fields } = payload;
    const [saved, mailed] = await Promise.all([
      submitHiringRequest({
        source: "germany-ausbildung", role: tracks.join(", "), email, companyName: g("org"), contactName: g("contact"), jobTitle: g("jobtitle"),
        phone: g("phone"), quantity: g("count"), targetCountry: g("loc"), message: g("notes"),
        details: { "Type of organisation": g("otype"), "Preferred start": g("period"), "Employer provides": provides.join(", ") },
      }),
      emailHiringRequest(subject, from_name, fields),
    ]);
    if (saved.ok || mailed) {
      trackLead("germany_ausbildung");
      setStatus("done");
      setTimeout(() => { thanksRef.current?.focus(); thanksRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, 0);
    } else {
      setStatus("error");
      setMsg(saved.validation ? saved.error : "Submission failed. Please try again, or WhatsApp us on +977 974 320 8282.");
    }
  };

  if (status === "done") {
    return (
      <div ref={thanksRef} tabIndex={-1} role="status" className="text-center py-10 outline-none">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4"><CheckCircle2 className="w-9 h-9 text-green-700" aria-hidden="true" /></div>
        <h3 className="text-2xl font-extrabold text-foreground mb-2">Thank you. Your interest has been registered.</h3>
        <p className="text-slate-600 max-w-lg mx-auto mb-2">Our team will reply within one working day and keep you updated as the Germany Ausbildung programme launches.</p>
        <p className="text-sm text-muted-foreground">Urgent? WhatsApp <a className="text-accent underline" href="https://wa.me/9779743208282" target="_blank" rel="noopener noreferrer">+977 974 320 8282</a>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className="grid sm:grid-cols-2 gap-4">
        <label className={lbl}>Organisation Name *<input name="org" required autoComplete="organization" className={field} /></label>
        <label className={lbl}>Type of Organisation *
          <select name="otype" required defaultValue="" className={field}><option value="" disabled>Select…</option>{ORG_TYPES.map((o) => <option key={o}>{o}</option>)}</select></label>
        <label className={lbl}>City / Federal State in Germany *<input name="loc" required placeholder="e.g. Munich, Bavaria" className={field} /></label>
        <label className={lbl}>Training Places per Year *<input name="count" type="number" min={1} required inputMode="numeric" className={field} /></label>
      </div>

      <fieldset>
        <legend className={lbl}>Training Tracks of Interest * <span className="font-normal text-muted-foreground">(select all that apply)</span></legend>
        <div className="flex flex-wrap gap-2 mt-2">{TRACK_OPTS.map((r) => <Chip key={r} checked={tracks.includes(r)} onChange={() => toggle(tracks, setTracks, r)}>{r}</Chip>)}</div>
      </fieldset>

      <label className={lbl}>Preferred Start Period *<input name="period" required placeholder="e.g. September 2027" className={field} /></label>

      <fieldset>
        <legend className={lbl}>What can you provide?</legend>
        <div className="flex flex-wrap gap-2 mt-2">{PROVIDES.map((r) => <Chip key={r} checked={provides.includes(r)} onChange={() => toggle(provides, setProvides, r)}>{r}</Chip>)}</div>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className={lbl}>Full Name of Contact Person *<input name="contact" required autoComplete="name" className={field} /></label>
        <label className={lbl}>Job Title *<input name="jobtitle" required autoComplete="organization-title" className={field} /></label>
        <label className={lbl}>Work Email *<input name="email" type="email" required autoComplete="email" className={field} /></label>
        <label className={lbl}>Phone / WhatsApp (with country code)<input name="phone" type="tel" autoComplete="tel" placeholder="e.g. +49 …" className={field} /></label>
      </div>

      <label className={lbl}>Additional Notes <span className="font-normal text-muted-foreground">(optional)</span><textarea name="notes" rows={4} className={field} /></label>

      {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      <button type="submit" disabled={status === "sending"} className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md disabled:opacity-60">
        {status === "sending" ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
        {status === "sending" ? "Sending…" : "Register Interest"}
      </button>
      <p className="text-xs text-muted-foreground">We use your details only to respond to this inquiry. See our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
    </form>
  );
};

const GermanyAusbildung = () => {
  useSEO({
    title: "Germany Ausbildung: Free Application Kit, Interview Practice and Training Places | Recruitly Group",
    description: "Germany Ausbildung with Recruitly Group: free documents checklist, CV and cover letter guide, introduction video template and mock interview kit for candidates, plus employer interest registration. Zero placement fee to candidates.",
    canonicalUrl: "https://www.recruitlygroup.com/germany-ausbildung",
  });

  return (
    <div className="bg-background">
      <PageHero
        eyebrow="Germany Ausbildung · Free candidate resources"
        title="Germany Ausbildung: paid vocational training for care, hospitality and technical careers"
        subtitle="A structured route into German vocational training for motivated candidates from Nepal and India. Nursing (Pflege) leads the programme, alongside hotel and hospitality, culinary, elderly care, automotive mechatronics and logistics."
        photo="interns.jpg" photoAlt="Trainees in a hands-on vocational setting"
      >
        <Link to="/intern-recruitment" className="inline-flex items-center gap-1 text-sm text-white/90 hover:text-white mb-4"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> All international programmes</Link>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <a href="#candidates" className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">I am a candidate: free kit <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
          <a href="#interest" className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-primary font-bold px-6 py-3 rounded-md">Register Employer Interest</a>
        </div>
        <p className="text-sm text-white/80">Zero placement fee to candidates · Employer-pays model · Structured programmes</p>
      </PageHero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-16">
        <div role="note" className="bg-amber-50 border border-amber rounded-md p-5 max-w-4xl">
          <p><strong className="text-accent">Programme status:</strong> Germany Ausbildung is in development. Employers and institutions can register interest now. Candidates can prepare today with the free resources below and a free level check, and we introduce candidates to employers when they match. <strong>We never charge candidates for placement.</strong></p>
        </div>

        <section aria-labelledby="what-h" className="max-w-4xl space-y-3">
          <h2 id="what-h" className="text-2xl md:text-3xl font-extrabold text-primary">What is Ausbildung, and how is it different from an internship?</h2>
          <p className="text-lg text-slate-700 leading-relaxed">Ausbildung is Germany's dual vocational training system. Trainees sign a training contract with an employer, work and learn on the job, and attend vocational school alongside it. They receive a training allowance. Programmes typically run from two to three and a half years depending on the occupation, and end with a recognised qualification.</p>
          <p className="text-lg text-slate-700 leading-relaxed">It is a longer and more formal commitment than an internship, for employers and candidates alike. German language skills are required, and the level depends on the occupation and employer. That is why Ausbildung has its own programme, timeline and preparation stage.</p>
        </section>

        <section aria-labelledby="tracks-h">
          <h2 id="tracks-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Training tracks</h2>
          <p className="text-slate-600 mb-8 max-w-3xl">Nursing is the lead track. Entry requirements, language levels and documentation differ by occupation, and we confirm them with each host before any candidate is selected.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRACKS.map((t) => (
              <div key={t.t} className="bg-white border border-border rounded-md p-6">
                <h3 className="font-bold text-primary mb-1">{t.t}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{t.b}</p>
              </div>
            ))}
          </div>
        </section>

      </div>

      <CandidateResources />

      <div id="employers" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-16 scroll-mt-24">
        <section aria-labelledby="emp-h">
          <span className="inline-block bg-accent text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm mb-3">For German employers</span>
          <h2 id="emp-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-3">Build your next trainee cohort with prepared candidates</h2>
          <p className="text-slate-600 max-w-3xl leading-relaxed mb-8">Hotels, care providers, hospitals, workshops and logistics companies are finding it hard to fill training places. We help you reach motivated candidates from Nepal and India who are prepared for training in Germany before they arrive.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {BENEFITS.map((b) => (
              <div key={b.t} className="bg-white border border-border rounded-md p-6">
                <h3 className="font-bold text-primary mb-1">{b.t}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{b.b}</p>
              </div>
            ))}
          </div>
          <h3 className="text-xl font-extrabold text-foreground mb-4">How it works for employers</h3>
          <Steps items={EMP_STEPS} />
        </section>

        <section id="interest" aria-labelledby="form-h" className="relative scroll-mt-24 bg-white border-2 border-amber rounded-md p-6 md:p-10">
          <h2 id="form-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Register Employer Interest</h2>
          <p className="text-slate-600 mb-6 max-w-2xl">Tell us what you need. We reply within one working day and will keep you updated as the programme launches.</p>
          <InterestForm />
        </section>

        <section id="institutions" aria-labelledby="inst-h" className="scroll-mt-24 bg-primary text-white rounded-md p-8 md:p-12">
          <span className="inline-block bg-amber text-ink text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm mb-3">For institutions</span>
          <h2 id="inst-h" className="text-2xl md:text-3xl font-extrabold text-white mb-3">Prepare students for German training, ethically</h2>
          <p className="text-white/90 text-lg max-w-3xl leading-relaxed mb-8">Colleges, polytechnics and CTEVT/ITI centres in Nepal and India can partner with us to prepare students for Ausbildung, including German language learning and documentation. Students pay no placement fee. Institutions pay a transparent Programme Fee for facilitation, agreed in the MoU before any student is selected.</p>
          <div className="mb-8"><Steps items={INST_STEPS} /></div>
          <Link to="/schedule-a-call" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Request Institutional Partnership Pack <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
        </section>

        <section aria-labelledby="trust-h" className="max-w-4xl">
          <h2 id="trust-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-3">An ethical model you can verify</h2>
          <p className="text-slate-600 leading-relaxed">Candidates pay no placement fee. Employers pay an agreed service fee for confirmed placements. Institutions pay a transparent Programme Fee for facilitation. Any third-party costs, such as language courses, translations, visa fees or travel, are listed in writing before a candidate commits. We prepare and track every file, but visa and recognition decisions rest with the authorities, and we never promise outcomes we do not control.</p>
        </section>

        <section aria-labelledby="final-h" className="bg-ink text-white rounded-md p-8 md:p-14 text-center">
          <h2 id="final-h" className="text-2xl md:text-4xl font-extrabold text-white mb-3 max-w-3xl mx-auto">Be among the first employers in the Germany Ausbildung programme</h2>
          <p className="text-white/85 max-w-2xl mx-auto mb-8">Register your interest now, or partner with us to prepare your students.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="#interest" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Register Employer Interest</a>
            <a href="#institutions" className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-ink font-bold px-6 py-3 rounded-md">Institution Partnership</a>
          </div>
        </section>
      </div>
    </div>
  );
};
export default GermanyAusbildung;
