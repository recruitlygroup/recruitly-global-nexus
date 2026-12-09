// src/pages/InternRecruitment.tsx — full replacement.
// Order: Hero → Intro → Country cards → Hosts → Host Inquiry form (Web3Forms) → Institutions → Trust → Final CTA.
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Loader2, Send } from "lucide-react";
import PageHero from "@/components/PageHero";
import { useSEO } from "@/hooks/useSEO";
import { INTERN_COUNTRIES, type InternStatus } from "@/data/internCountries";

const WEB3FORMS_KEY = "4fb30386-6a59-42c3-9477-add9efb13dad";

/* ───────── Data ───────── */

type Card = {
  key: string; name: string; flag: string; badge: string; status: InternStatus; flagship?: boolean;
  category: string; summary: string; highlights: string[];
  /** Set when the destination has its own page. Otherwise the card opens the enquiry form. */
  to?: string;
};

// Destinations with a page come from src/data/internCountries.ts, so a new country appears here automatically.
const PAGE_CARDS: Card[] = INTERN_COUNTRIES.map((c) => ({
  key: c.slug, name: c.name, flag: c.flag, badge: c.statusLabel, status: c.status, flagship: c.slug === "greece",
  category: c.card.category, summary: c.card.summary, highlights: c.card.highlights, to: `/intern-recruitment/${c.slug}`,
}));

// Destinations we run enquiries for but have no confirmed programme page yet. They are shown as "Enquire", never as open vacancies.
const ENQUIRY_CARDS: Card[] = [
  { key: "cyprus", name: "Cyprus", flag: "🇨🇾", badge: "2027 Season · Enquire", status: "enquire", category: "European hospitality internship",
    summary: "Seasonal hotel placements for the 2027 season. Duration, stipend and accommodation are agreed with the host before selection.",
    highlights: ["Kitchen, F&B service, front office, housekeeping", "Programme page in preparation"] },
  { key: "new-zealand", name: "New Zealand", flag: "🇳🇿", badge: "Enquire", status: "enquire", category: "Hospitality and care internship",
    summary: "Duration and stipend are set per programme and confirmed in writing before selection.",
    highlights: ["Hospitality, agriculture and caregiving tracks", "Programme page in preparation"] },
  { key: "australia", name: "Australia", flag: "🇦🇺", badge: "Subclass 407 · Enquire", status: "enquire", category: "Training visa internship",
    summary: "Built around a formal training plan for the Subclass 407 Training Visa. Stipend per host agreement.",
    highlights: ["Hospitality, automotive, construction tracks", "Programme page in preparation"] },
  { key: "japan", name: "Japan", flag: "🇯🇵", badge: "Enquire", status: "enquire", category: "Hospitality and care internship",
    summary: "Duration and allowance depend on the programme route and are confirmed before selection.",
    highlights: ["Hospitality, caregiving and automotive tracks", "Programme page in preparation"] },
  { key: "india", name: "India", flag: "🇮🇳", badge: "Enquire", status: "enquire", category: "Industry training",
    summary: "Industry-training formats suited to college calendars. Stipend set by the host.",
    highlights: ["Hospitality, agriculture and automotive tracks", "Programme page in preparation"] },
];

const CARDS: Card[] = [...PAGE_CARDS, ...ENQUIRY_CARDS];

// Full literal class names so Tailwind can see them (no string interpolation).
const CARD_SPAN = "lg:col-span-2";

const BENEFITS = [
  { t: "Seasonal coverage", b: "Secure peak-season headcount months ahead, with confirmed start dates." },
  { t: "Pre-vetted talent", b: "Students are screened, interviewed and trained before they are shortlisted to you." },
  { t: "Low risk", b: "A written programme, a fixed duration and an institution behind every intern. Issues come to us first." },
  { t: "Ethical model", b: "No placement fee for Greece students, no debt-bonded hiring and no hidden charges. Partner fees are published." },
  { t: "Full documentation support", b: "Training agreements, visa files, insurance and arrival logistics prepared and tracked." },
  { t: "Culturally adaptable teams", b: "Service-minded, multilingual interns used to international guests and demanding shifts." },
];

const HOST_STEPS = [
  { t: "Submit your inquiry", b: "Tell us your property, roles, headcount and dates. It takes about two minutes." },
  { t: "Brief and match", b: "We reply within one working day to confirm roles, conditions and the training plan." },
  { t: "Interview your shortlist", b: "Review candidate files, interview online and approve the interns you want." },
  { t: "Documentation and arrival", b: "We prepare the files, coordinate visas and travel, and monitor the placement." },
];

const PARTNER_STEPS = [
  { t: "Discovery Call", b: "We review your programmes, cohort sizes and preferred destinations." },
  { t: "MoU Signing", b: "A written agreement fixes responsibilities, the Programme Fee and student protections." },
  { t: "Cohort Selection & Documentation", b: "We shortlist eligible students with your placement office and prepare their files." },
  { t: "Deployment & Monitoring", b: "Pre-departure orientation, arrival support and regular reports back to you." },
];

const ESTABLISHMENTS = ["5-star Hotel/Resort", "4-star Hotel/Resort", "Boutique Hotel", "Restaurant/F&B Group", "Other"];
const ROLES = ["Culinary/Kitchen", "F&B Service", "Front Office", "Housekeeping", "Agriculture & Dairy", "Automotive & Heavy Diesel", "Construction/Welding", "Caregiving", "Other"];
const PROVIDES = ["Monthly stipend", "Staff accommodation", "Duty meals", "Airport pickup", "Uniforms"];

const field = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-base font-normal focus:outline-none focus:ring-2 focus:ring-primary/40";
const lbl = "block text-sm font-semibold text-foreground";

/* ───────── Small pieces ───────── */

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

/* ───────── Host form (Web3Forms) ───────── */

const HostForm = ({ location, setLocation }: { location: string; setLocation: (v: string) => void }) => {
  const [roles, setRoles] = useState<string[]>([]);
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
    if (fd.get("botcheck")) return; // honeypot
    if (roles.length === 0) { setMsg('Please select at least one role under "Roles Needed".'); return; }
    const email = String(fd.get("email") || "");
    const payload: Record<string, string> = {
      access_key: WEB3FORMS_KEY,
      subject: "New Host Inquiry: Recruitly Intern Recruitment",
      from_name: "Recruitly Intern Recruitment Page",
      "Property / Company Name": String(fd.get("company") || ""),
      "Country & City/Island": location,
      "Type of Establishment": String(fd.get("type") || ""),
      "Roles Needed": roles.join(", "),
      "Number of Interns Needed": String(fd.get("count") || ""),
      "Preferred Start Period & Duration": String(fd.get("period") || ""),
      "Host Provides": provides.join(", ") || "Not specified",
      "Contact Person": String(fd.get("contact") || ""),
      "Job Title": String(fd.get("jobtitle") || ""),
      email,
      replyto: email,
      "Phone / WhatsApp": String(fd.get("phone") || ""),
      "Additional Notes": String(fd.get("notes") || ""),
    };
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStatus("done");
        setTimeout(() => { thanksRef.current?.focus(); thanksRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, 0);
      } else throw new Error(json.message);
    } catch {
      setStatus("error");
      setMsg("Submission failed. Please try again, or WhatsApp us on +977 974 320 8282.");
    }
  };

  if (status === "done") {
    return (
      <div ref={thanksRef} tabIndex={-1} role="status" className="text-center py-10 outline-none">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4"><CheckCircle2 className="w-9 h-9 text-green-700" aria-hidden="true" /></div>
        <h3 className="text-2xl font-extrabold text-foreground mb-2">Thank you. Your host inquiry has been received.</h3>
        <p className="text-slate-600 max-w-lg mx-auto mb-2">Our team will review your requirements and reply within one working day with a proposed programme and timeline.</p>
        <p className="text-sm text-muted-foreground">Urgent? WhatsApp <a className="text-accent underline" href="https://wa.me/9779743208282" target="_blank" rel="noopener noreferrer">+977 974 320 8282</a>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className="grid sm:grid-cols-2 gap-4">
        <label className={lbl}>Property / Company Name *<input name="company" required autoComplete="organization" className={field} /></label>
        <label className={lbl}>Country &amp; City/Island of the Property *<input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Greece, Crete" className={field} /></label>
        <label className={lbl}>Type of Establishment *
          <select name="type" required defaultValue="" className={field}><option value="" disabled>Select…</option>{ESTABLISHMENTS.map((o) => <option key={o}>{o}</option>)}</select></label>
        <label className={lbl}>Number of Interns Needed *<input name="count" type="number" min={1} required inputMode="numeric" className={field} /></label>
      </div>

      <fieldset>
        <legend className={lbl}>Roles Needed * <span className="font-normal text-muted-foreground">(select all that apply)</span></legend>
        <div className="flex flex-wrap gap-2 mt-2">{ROLES.map((r) => <Chip key={r} checked={roles.includes(r)} onChange={() => toggle(roles, setRoles, r)}>{r}</Chip>)}</div>
      </fieldset>

      <label className={lbl}>Preferred Start Period &amp; Duration *<input name="period" required placeholder="e.g. April 2027, 6 months" className={field} /></label>

      <fieldset>
        <legend className={lbl}>What can you provide?</legend>
        <div className="flex flex-wrap gap-2 mt-2">{PROVIDES.map((r) => <Chip key={r} checked={provides.includes(r)} onChange={() => toggle(provides, setProvides, r)}>{r}</Chip>)}</div>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className={lbl}>Full Name of Contact Person *<input name="contact" required autoComplete="name" className={field} /></label>
        <label className={lbl}>Job Title *<input name="jobtitle" required autoComplete="organization-title" className={field} /></label>
        <label className={lbl}>Work Email *<input name="email" type="email" required autoComplete="email" className={field} /></label>
        <label className={lbl}>Phone / WhatsApp (with country code)<input name="phone" type="tel" autoComplete="tel" placeholder="e.g. +30 …" className={field} /></label>
      </div>

      <label className={lbl}>Additional Notes <span className="font-normal text-muted-foreground">(optional)</span><textarea name="notes" rows={4} className={field} /></label>

      {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      <button type="submit" disabled={status === "sending"} className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md disabled:opacity-60">
        {status === "sending" ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
        {status === "sending" ? "Sending…" : "Submit Host Inquiry"}
      </button>
      <p className="text-xs text-muted-foreground">We use your details only to respond to this inquiry. See our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
    </form>
  );
};

/* ───────── Page ───────── */

const InternRecruitment = () => {
  useSEO({
    title: "International Internship Programs for Students: Greece, USA, France, Hong Kong, Vietnam | Recruitly Group",
    description: "Hospitality and professional internships abroad for Nepalese and South Asian students: Greece, USA J-1, France, Hong Kong and Vietnam. Eligibility, visas and full costs shown for each programme.",
    canonicalUrl: "https://www.recruitlygroup.com/intern-recruitment",
  });
  const [location, setLocation] = useState("");

  const pick = (country: string) => {
    setLocation((cur) => (cur.trim() ? cur : `${country}, `));
    setTimeout(() => document.getElementById("host-inquiry")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  return (
    <div className="bg-background">
      {/* A · Hero */}
      <PageHero
        eyebrow="2027 Intake Open"
        title="International internships in hospitality and technical trades"
        subtitle="Internship programmes for students from Nepal, India and the GCC, and pre-vetted interns for hotels, resorts and businesses. Choose a destination to see who can apply, the visa route and what it costs. Hospitality & Culinary is our flagship track."
        photo="interns.jpg" photoAlt="Interns in hands-on training"
      >
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <a href="#host-inquiry" className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Request Interns / Become a Host <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
          <a href="#institutions" className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-primary font-bold px-6 py-3 rounded-md">Partner as an Institution</a>
        </div>
        <p className="text-sm text-white/80">Structured programmes · Visa &amp; documentation support · Every fee shown before you apply</p>
      </PageHero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-16">
        {/* B · Intro */}
        <section aria-label="Introduction" className="space-y-3 max-w-4xl">
          <p className="text-lg text-slate-700 leading-relaxed">Recruitly Group places pre-vetted interns from Nepal, India and the GCC into hospitality and selected technical roles abroad. Every placement follows a structured programme with a written training plan, visa and documentation support, and a clear start and end date.</p>
          <p className="text-lg text-slate-700 leading-relaxed">Our Greece programme is employer-pays: students pay no placement fee, and hosts pay an agreed service fee for confirmed placements. Programmes run with a partner sponsor (Hong Kong, Vietnam, France, USA) carry partner fees, and we publish them on each page. Institutions pay a transparent Programme Fee for facilitation.</p>
        </section>

        {/* C · Country cards */}
        <section id="programmes" aria-labelledby="programmes-h" className="scroll-mt-24 -mt-6">
          <h2 id="programmes-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Choose your internship destination</h2>
          <p className="text-slate-600 mb-8 max-w-2xl">Select a destination to see the programme, who can apply, the visa route and the full cost. Destinations marked Enquire have no confirmed programme page yet.</p>
          <ul className="grid md:grid-cols-2 lg:grid-cols-6 gap-5">
            {CARDS.map((c) => {
              const label = c.to ? "View programme" : `Enquire about ${c.name}`;
              const stretch = "after:absolute after:inset-0 after:content-[''] focus:outline-none";
              return (
                <li key={c.key} className={`group relative flex flex-col bg-white rounded-md p-6 transition hover:-translate-y-0.5 hover:shadow-lg focus-within:ring-2 focus-within:ring-primary ${CARD_SPAN} ${c.flagship ? "border-2 border-amber shadow-lg" : "border border-border hover:border-primary"}`}>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-4xl leading-none" aria-hidden="true">{c.flag}</span>
                    <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm text-right ${c.flagship ? "bg-accent text-white" : c.status === "enquire" ? "bg-blue-50 text-blue-900" : "bg-slate-100 text-slate-600"}`}>{c.badge}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-primary mb-1">
                    {c.to
                      ? <Link to={c.to} className={stretch}>Internship in {c.name}</Link>
                      : <button type="button" onClick={() => pick(c.name)} className={`${stretch} text-left`}>Internship in {c.name}</button>}
                  </h3>
                  <p className="text-xs font-semibold text-accent mb-3">{c.category}</p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">{c.summary}</p>
                  <ul className="space-y-1.5 text-sm text-slate-700 mb-5">
                    {c.highlights.map((h) => <li key={h} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-700 shrink-0 mt-0.5" aria-hidden="true" />{h}</li>)}
                  </ul>
                  <span aria-hidden="true" className={`mt-auto w-full inline-flex items-center justify-center gap-2 font-bold px-4 py-3 rounded-md text-white transition group-hover:gap-3 ${c.flagship ? "bg-accent" : "bg-primary"}`}>
                    {label} <ArrowRight className="w-4 h-4" />
                  </span>
                </li>
              );
            })}
          </ul>
          <aside aria-labelledby="ger-h" className="mt-6 bg-white border border-dashed border-primary rounded-md p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <span className="inline-block bg-primary text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm mb-3">Beyond internships · Coming soon</span>
              <h3 id="ger-h" className="text-xl md:text-2xl font-extrabold text-primary mb-1">🇩🇪 Germany Ausbildung</h3>
              <p className="text-slate-700">Paid, multi-year vocational training with a German employer. This is a training contract, not an internship, so it has its own programme and page.</p>
              <p className="text-sm text-slate-600 mt-2"><strong>Tracks:</strong> Nursing (Pflege), Hotel &amp; Hospitality, Culinary, Elderly Care, Automotive Mechatronics, Logistics</p>
            </div>
            <Link to="/germany-ausbildung" className="shrink-0 inline-flex items-center justify-center gap-2 border-2 border-primary text-primary hover:bg-primary hover:text-white font-bold px-6 py-3 rounded-md">Register interest <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
          </aside>
        </section>

        {/* D · Employers */}
        <section id="employers" aria-labelledby="employers-h" className="scroll-mt-24">
          <span className="inline-block bg-accent text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm mb-3">For hosts</span>
          <h2 id="employers-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-3">Plan your 2027 Season team before the season starts</h2>
          <p className="text-slate-600 max-w-3xl leading-relaxed mb-8">Hotels, resorts and businesses get motivated, pre-vetted students from the strong hospitality and technical education systems of Nepal, India and the GCC. You interview and approve every intern. We handle the paperwork and stay involved throughout the placement.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {BENEFITS.map((b) => (
              <div key={b.t} className="bg-white border border-border rounded-md p-6">
                <h3 className="font-bold text-primary mb-1">{b.t}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{b.b}</p>
              </div>
            ))}
          </div>
          <h3 className="text-xl font-extrabold text-foreground mb-4">How to request interns</h3>
          <div className="mb-8"><Steps items={HOST_STEPS} /></div>
          <a href="#host-inquiry" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Discuss Your 2027 Needs <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
        </section>

        {/* E · Host Inquiry form */}
        <section id="host-inquiry" aria-labelledby="form-h" className="relative scroll-mt-24 bg-white border-2 border-amber rounded-md p-6 md:p-10 -mt-6">
          <h2 id="form-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Host Inquiry Form</h2>
          <p className="text-slate-600 mb-6 max-w-2xl">Tell us what your property needs for the 2027 Intake. We reply within one working day.</p>
          <HostForm location={location} setLocation={setLocation} />
        </section>

        {/* F · Institutions */}
        <section id="institutions" aria-labelledby="inst-h" className="scroll-mt-24 bg-primary text-white rounded-md p-8 md:p-12">
          <span className="inline-block bg-amber text-ink text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm mb-3">For institutions</span>
          <h2 id="inst-h" className="text-2xl md:text-3xl font-extrabold text-white mb-3">Meet mandatory internship requirements, ethically</h2>
          <p className="text-white/90 text-lg max-w-3xl leading-relaxed mb-8">Hotel management colleges, polytechnics and CTEVT/ITI centres need credible internship placements for every cohort. We open verified international host programmes to your students, with zero placement fee to students and a transparent International Internship Programme Fee for facilitation, set out in the MoU before any student is selected.</p>
          <div className="mb-8"><Steps items={PARTNER_STEPS} /></div>
          <Link to="/schedule-a-call" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Request Institutional Partnership Pack <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
        </section>

        {/* G · Trust */}
        <section aria-labelledby="trust-h">
          <h2 id="trust-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-3">An ethical model you can verify</h2>
          <p className="text-slate-600 max-w-3xl leading-relaxed mb-8">Greece students pay no placement fee, and hosts pay an agreed service fee for confirmed placements. Partner-sponsored programmes show their advertised fees on each page. Institutions pay a transparent Programme Fee for facilitation. Any third-party costs, such as visa fees, insurance or travel, are listed in writing before a student accepts a place.</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { t: "Hosts receive", l: ["Pre-vetted, interviewed candidates", "A shortlist you approve", "Training agreement and documentation", "A named contact throughout"] },
              { t: "Institutions receive", l: ["Verified international host placements", "A written MoU", "Orientation and monitoring", "Progress reports"] },
              { t: "Compliance and visas", l: ["We map the correct visa or traineeship route per country", "We prepare and track every file", "Final visa decisions rest with the authorities. We never promise outcomes we do not control."] },
            ].map((c) => (
              <div key={c.t} className="bg-white border border-border rounded-md p-6">
                <h3 className="font-bold text-primary mb-3">{c.t}</h3>
                <ul className="space-y-2 text-sm text-slate-600">{c.l.map((x) => <li key={x} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-700 shrink-0 mt-0.5" aria-hidden="true" />{x}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        {/* H · Final CTA */}
        <section aria-labelledby="final-h" className="bg-ink text-white rounded-md p-8 md:p-14 text-center">
          <h2 id="final-h" className="text-2xl md:text-4xl font-extrabold text-white mb-3 max-w-3xl mx-auto">Your 2027 Intake starts with one conversation</h2>
          <p className="text-white/85 max-w-2xl mx-auto mb-8">Hosts: secure your interns for the 2027 Season. Institutions: place your next cohort in verified international programmes.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="#host-inquiry" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Submit Host Inquiry</a>
            <a href="#institutions" className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-ink font-bold px-6 py-3 rounded-md">Institution Partnership</a>
          </div>
        </section>
      </div>
    </div>
  );
};
export default InternRecruitment;
