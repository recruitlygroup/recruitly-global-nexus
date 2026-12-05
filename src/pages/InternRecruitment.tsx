// src/pages/InternRecruitment.tsx — replaces the existing file.
// Same structure as EducationalConsultancy / ManpowerRecruitment: PageHero + bordered sections
// inside a max-w-7xl container. Employer path first; institutions second.
// Forms write to the existing `employer_hiring_requests` table (extra fields are packed into `message`).
// TODO (recommended): add a dedicated `institution_partnership_requests` table and point InstitutionForm at it.
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, CheckCircle2, Loader2, Send, ShieldCheck, CalendarClock, Users, FileCheck2,
  ClipboardCheck, UserCheck, Plane, Handshake, FileSignature, GraduationCap, Building2, BadgeCheck,
} from "lucide-react";
import PageHero from "@/components/PageHero";
import { useSEO } from "@/hooks/useSEO";
import { supabase } from "@/integrations/supabase/client";

/* ───────────────────────── Data ───────────────────────── */

const BENEFITS = [
  { icon: CalendarClock, title: "Cover seasonal peaks", body: "Plan April–October headcount before the season starts, not after it has begun." },
  { icon: GraduationCap, title: "Trained before arrival", body: "Interns come from hotel management and culinary programmes with classroom and practical training behind them." },
  { icon: Users,         title: "Cultural adaptability", body: "Multilingual, service-minded teams used to international guests and demanding shift patterns." },
  { icon: ShieldCheck,   title: "Low risk", body: "A written programme, a fixed duration and an institution behind every intern. Issues are escalated to us, not left with your GM." },
  { icon: FileCheck2,    title: "Compliance handled", body: "Training agreements, visa documentation, insurance and arrival logistics prepared and tracked by one team." },
  { icon: BadgeCheck,    title: "Ethical by design", body: "Students pay no placement fee. No debt-bonded hiring, no hidden charges, no grey-market sub-agents." },
];

const HOST_STEPS = [
  { icon: ClipboardCheck, title: "Submit your inquiry", body: "Tell us your property, roles, headcount and season dates. Takes two minutes." },
  { icon: Handshake,      title: "Brief and match",     body: "We reply within one working day, confirm roles, accommodation and training plan, then open selection." },
  { icon: UserCheck,      title: "Interview your shortlist", body: "Review candidate files and interview online. You approve every intern." },
  { icon: Plane,          title: "Documentation and arrival", body: "We prepare the documentation file, coordinate visas and travel, and monitor the placement." },
];

type Country = { slug: string; flag: string; name: string; badge: string; flagship: string; secondary: string; terms: string; cta: string; primary?: boolean };

const COUNTRIES: Country[] = [
  { slug: "Greece", flag: "🇬🇷", name: "Internship in Greece", badge: "Open · 2026–27 intake", primary: true,
    flagship: "Hospitality & Culinary: front office, F&B service, kitchen, housekeeping",
    secondary: "Also: Agriculture & Dairy, Caregiving",
    terms: "Seasonal placements aligned to the April–October season. Stipend and accommodation agreed with each host before selection.",
    cta: "Request Interns for Greece" },
  { slug: "New Zealand", flag: "🇳🇿", name: "Internship in New Zealand", badge: "Enquire",
    flagship: "Hospitality & Culinary: hotels, lodges, restaurants",
    secondary: "Also: Agriculture & Dairy, Caregiving",
    terms: "Duration and stipend set per programme and confirmed in writing.",
    cta: "View Programme" },
  { slug: "Australia", flag: "🇦🇺", name: "Internship in Australia", badge: "Subclass 407 Training Visa",
    flagship: "Hospitality & Culinary: structured, workplace-based training",
    secondary: "Also: Automotive & Heavy Diesel, Construction & Welding",
    terms: "Built around a formal training plan for the Subclass 407 pathway. Stipend per host agreement.",
    cta: "View Programme" },
  { slug: "Japan", flag: "🇯🇵", name: "Internship in Japan", badge: "Enquire",
    flagship: "Hospitality & Culinary: hotels and ryokan-style properties",
    secondary: "Also: Caregiving, Automotive",
    terms: "Duration and allowance depend on the programme route and are confirmed before selection.",
    cta: "View Programme" },
  { slug: "India", flag: "🇮🇳", name: "Internship in India", badge: "Enquire",
    flagship: "Hospitality & Culinary: 4- and 5-star hotel groups",
    secondary: "Also: Agriculture & Dairy, Automotive & Heavy Diesel",
    terms: "Shorter industry-training formats suited to college calendars. Stipend per host.",
    cta: "View Programme" },
];

const PARTNER_STEPS = [
  { icon: Handshake,      title: "Discovery Call",   body: "We review your curriculum, internship requirements, cohort size and target destinations." },
  { icon: FileSignature,  title: "MoU Signing",      body: "A written agreement sets responsibilities, the Programme Fee, and student-protection commitments." },
  { icon: ClipboardCheck, title: "Cohort Selection & Documentation", body: "Eligible students are shortlisted with your placement office. We prepare training agreements and visa files." },
  { icon: Plane,          title: "Deployment & Monitoring", body: "Pre-departure orientation, arrival support and regular check-ins, with reports back to your institution." },
];

const ROLE_OPTIONS = [
  "Hospitality: Front Office", "Hospitality: F&B Service", "Culinary: Kitchen / Commis", "Hospitality: Housekeeping",
  "Agriculture & Dairy", "Automotive & Heavy Diesel", "Construction / Welding", "Caregiving", "Mixed / Other",
];

const input = "mt-1 w-full h-10 rounded-md border border-border bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";
const label = "block text-sm font-medium text-foreground";

/* ───────────────────────── Forms ───────────────────────── */

const Success = ({ msg }: { msg: string }) => (
  <div className="flex flex-col items-center text-center py-10 gap-3">
    <div className="w-14 h-14 rounded-full bg-green-50 border border-green-200 flex items-center justify-center"><CheckCircle2 className="w-7 h-7 text-green-600" /></div>
    <p className="font-bold text-lg text-foreground">Request received</p>
    <p className="text-sm text-muted-foreground max-w-sm">{msg}</p>
    <p className="text-sm text-muted-foreground">Urgent? <a className="text-accent underline underline-offset-2" href="https://wa.me/9779743208282" target="_blank" rel="noopener noreferrer">WhatsApp +977 974 320 8282</a></p>
  </div>
);

const HostForm = ({ country, setCountry }: { country: string; setCountry: (c: string) => void }) => {
  const [f, setF] = useState({ company: "", propertyType: "", location: "", name: "", jobTitle: "", email: "", phone: "", role: "", quantity: "", start: "", duration: "", accommodation: "", notes: "" });
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false); const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.company.trim() || !f.email.trim() || !f.role) { setErr("Company, work email and roles needed are required."); return; }
    setErr(""); setBusy(true);
    const { error } = await supabase.from("employer_hiring_requests").insert([{
      role: f.role, email: f.email.trim(), company_name: f.company.trim(),
      quantity: f.quantity ? parseInt(f.quantity) : null, target_country: country || null,
      message: [
        "[INTERN HOST INQUIRY]",
        f.name && `Contact: ${f.name}${f.jobTitle ? ` (${f.jobTitle})` : ""}`, f.phone && `Phone: ${f.phone}`,
        f.propertyType && `Property: ${f.propertyType}`, f.location && `Location: ${f.location}`,
        f.start && `Start: ${f.start}`, f.duration && `Duration: ${f.duration}`, f.accommodation && `Accommodation: ${f.accommodation}`,
        f.notes,
      ].filter(Boolean).join("\n"),
    }]);
    setBusy(false);
    if (error) setErr("Submission failed. Please try again or WhatsApp us."); else setDone(true);
  };

  if (done) return <Success msg="We will review your requirement and reply within one working day with a proposed programme and timeline." />;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={label}>Property / company name *<input className={input} value={f.company} onChange={set("company")} /></label></div>
        <div><label className={label}>Property type
          <select className={input} value={f.propertyType} onChange={set("propertyType")}><option value="">Select</option>
            {["5-star hotel", "4-star hotel", "Resort", "Restaurant / F&B group", "Other business"].map((o) => <option key={o}>{o}</option>)}</select></label></div>
        <div><label className={label}>Destination country
          <select className={input} value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.map((c) => <option key={c.slug}>{c.slug}</option>)}</select></label></div>
        <div><label className={label}>City / island<input className={input} value={f.location} onChange={set("location")} placeholder="e.g. Crete, Rhodes, Athens" /></label></div>
        <div><label className={label}>Your name<input className={input} value={f.name} onChange={set("name")} /></label></div>
        <div><label className={label}>Job title<input className={input} value={f.jobTitle} onChange={set("jobTitle")} placeholder="General Manager, HR Manager…" /></label></div>
        <div><label className={label}>Work email *<input type="email" className={input} value={f.email} onChange={set("email")} /></label></div>
        <div><label className={label}>Phone / WhatsApp<input className={input} value={f.phone} onChange={set("phone")} /></label></div>
        <div><label className={label}>Roles needed *
          <select className={input} value={f.role} onChange={set("role")}><option value="">Select</option>{ROLE_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select></label></div>
        <div><label className={label}>Number of interns<input type="number" min={1} className={input} value={f.quantity} onChange={set("quantity")} /></label></div>
        <div><label className={label}>Preferred start date<input type="month" className={input} value={f.start} onChange={set("start")} /></label></div>
        <div><label className={label}>Duration
          <select className={input} value={f.duration} onChange={set("duration")}><option value="">Select</option>
            {["3–4 months", "5–6 months", "7–9 months", "Not sure yet"].map((o) => <option key={o}>{o}</option>)}</select></label></div>
        <div className="sm:col-span-2"><label className={label}>Accommodation / meals provided?
          <select className={input} value={f.accommodation} onChange={set("accommodation")}><option value="">Select</option>
            {["Accommodation and meals", "Accommodation only", "Meals only", "Neither", "To be discussed"].map((o) => <option key={o}>{o}</option>)}</select></label></div>
        <div className="sm:col-span-2"><label className={label}>Anything else we should know?
          <textarea rows={3} className={`${input} h-auto py-2`} value={f.notes} onChange={set("notes")} /></label></div>
      </div>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      <button type="submit" disabled={busy} className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md disabled:opacity-60">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Submit Host Inquiry
      </button>
      <p className="text-xs text-muted-foreground">We use your details only to respond to this inquiry. See our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
    </form>
  );
};

const InstitutionForm = () => {
  const [f, setF] = useState({ institution: "", type: "", country: "", name: "", role: "", email: "", phone: "", students: "", programmes: "", notes: "" });
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false); const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.institution.trim() || !f.email.trim()) { setErr("Institution name and official email are required."); return; }
    setErr(""); setBusy(true);
    const { error } = await supabase.from("employer_hiring_requests").insert([{
      role: "Institutional Partnership", email: f.email.trim(), company_name: f.institution.trim(),
      quantity: f.students ? parseInt(f.students) : null, target_country: f.country || null,
      message: [
        "[INSTITUTION PARTNERSHIP REQUEST]", f.type && `Type: ${f.type}`,
        f.name && `Contact: ${f.name}${f.role ? ` (${f.role})` : ""}`, f.phone && `Phone: ${f.phone}`,
        f.programmes && `Programmes: ${f.programmes}`, f.notes,
      ].filter(Boolean).join("\n"),
    }]);
    setBusy(false);
    if (error) setErr("Submission failed. Please try again or WhatsApp us."); else setDone(true);
  };

  if (done) return <Success msg="Our partnerships team will send the Institutional Partnership Pack and propose a discovery call within one working day." />;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={label}>Institution name *<input className={input} value={f.institution} onChange={set("institution")} /></label></div>
        <div><label className={label}>Institution type
          <select className={input} value={f.type} onChange={set("type")}><option value="">Select</option>
            {["Hotel management college", "University", "Polytechnic", "CTEVT / TVET institute", "ITI centre", "Other"].map((o) => <option key={o}>{o}</option>)}</select></label></div>
        <div><label className={label}>Country
          <select className={input} value={f.country} onChange={set("country")}><option value="">Select</option>
            {["Nepal", "India", "UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Other"].map((o) => <option key={o}>{o}</option>)}</select></label></div>
        <div><label className={label}>Programmes needing internships<input className={input} value={f.programmes} onChange={set("programmes")} placeholder="e.g. BHM, Culinary Arts, Diploma in Agriculture" /></label></div>
        <div><label className={label}>Contact name<input className={input} value={f.name} onChange={set("name")} /></label></div>
        <div><label className={label}>Role<input className={input} value={f.role} onChange={set("role")} placeholder="Principal, Placement Officer…" /></label></div>
        <div><label className={label}>Official email *<input type="email" className={input} value={f.email} onChange={set("email")} /></label></div>
        <div><label className={label}>Phone / WhatsApp<input className={input} value={f.phone} onChange={set("phone")} /></label></div>
        <div><label className={label}>Students needing internships per year<input type="number" min={1} className={input} value={f.students} onChange={set("students")} /></label></div>
        <div className="sm:col-span-2"><label className={label}>Notes<textarea rows={3} className={`${input} h-auto py-2`} value={f.notes} onChange={set("notes")} /></label></div>
      </div>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      <button type="submit" disabled={busy} className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-6 py-3 rounded-md disabled:opacity-60">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Request Institutional Partnership Pack
      </button>
    </form>
  );
};

/* ───────────────────────── Page ───────────────────────── */

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const InternRecruitment = () => {
  useSEO({
    title: "International Intern Recruitment: Hospitality & Culinary in Greece | Recruitly Group",
    description: "Pre-vetted Hospitality & Culinary interns from Nepal, India and the GCC for 4- and 5-star properties in Greece. Zero placement fee to students. Partnerships for hotel management colleges and technical institutes.",
    canonicalUrl: "https://www.recruitlygroup.com/intern-recruitment",
  });
  const [country, setCountry] = useState("Greece");
  const pickCountry = (c: string) => { setCountry(c); setTimeout(() => scrollToId("host-inquiry"), 0); };

  return (
    <div className="bg-background">
      {/* 1 · Hero */}
      <PageHero
        eyebrow="Intern Recruitment · Greece 2026–27 intake open"
        title="Reliable international interns for Greek hospitality"
        subtitle="Pre-vetted Hospitality & Culinary interns from Nepal, India and the GCC, placed with 4- and 5-star properties in Greece. Also available: Agriculture & Dairy, Automotive & Heavy Diesel, Construction & Welding, and Caregiving."
        photo="interns.jpg" photoAlt="Hospitality interns working in a hotel kitchen"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <a href="#host-inquiry" className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Request Interns / Become a Host <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
          <a href="#institution-partnership" className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-primary font-bold px-6 py-3 rounded-md">Partner as an Institution</a>
        </div>
        <p className="text-sm text-white/80 mt-4">Zero placement fee to students · Structured programmes · Visa and documentation support</p>
      </PageHero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-16">
        {/* 2 · Employers */}
        <section id="employers" aria-labelledby="employers-h" className="scroll-mt-24">
          <span className="inline-block bg-accent text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm mb-3">For hosts · Priority intake</span>
          <h2 id="employers-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-3">Build your 2026–27 season team before the season starts</h2>
          <p className="text-slate-600 max-w-3xl leading-relaxed mb-8">
            Recruitly places pre-vetted, motivated students from the strong hospitality and technical education systems of Nepal, India and the GCC with 4- and 5-star hotels, resorts and businesses. Every placement runs on a structured programme with visa and documentation support, and a model that never charges the student a placement fee.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {BENEFITS.map((b) => (
              <div key={b.title} className="bg-white border border-border rounded-md p-6">
                <b.icon className="w-6 h-6 text-accent mb-3" aria-hidden="true" />
                <h3 className="font-bold text-primary mb-1">{b.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{b.body}</p>
              </div>
            ))}
          </div>
          <h3 className="text-xl font-extrabold text-primary mb-5">How to request interns</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {HOST_STEPS.map((s, i) => (
              <div key={s.title} className="bg-white border border-border rounded-md p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center">{i + 1}</span>
                  <s.icon className="w-5 h-5 text-accent" aria-hidden="true" />
                </div>
                <h4 className="font-bold text-primary mb-1">{s.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          <a href="#host-inquiry" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Discuss Your 2026–27 Needs <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
        </section>

        {/* 3 · Country cards */}
        <section aria-labelledby="programmes-h">
          <h2 id="programmes-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Internship programmes by country</h2>
          <p className="text-slate-600 mb-8 max-w-2xl">Greece is our immediate priority. Other destinations are open for host and institution enquiries.</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COUNTRIES.map((c) => (
              <button key={c.slug} type="button" onClick={() => pickCountry(c.slug)}
                className={`text-left bg-white border rounded-md p-6 flex flex-col group hover:border-accent transition-colors ${c.primary ? "border-accent lg:col-span-2" : "border-border"}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl" aria-hidden="true">{c.flag}</span>
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-sm ${c.primary ? "bg-accent text-white" : "bg-slate-100 text-slate-600"}`}>{c.badge}</span>
                </div>
                <h3 className="text-lg font-extrabold text-primary group-hover:text-accent mb-2">{c.name}</h3>
                <p className="text-sm font-semibold text-foreground mb-1">{c.flagship}</p>
                <p className="text-sm text-slate-600 mb-2">{c.secondary}</p>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{c.terms}</p>
                <span className="mt-auto flex items-center gap-2 text-sm font-semibold text-primary group-hover:text-accent">{c.cta} <ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
              </button>
            ))}
          </div>
        </section>

        {/* 4 · Institutions */}
        <section id="institution-partnership" aria-labelledby="inst-h" className="scroll-mt-24">
          <span className="inline-block bg-primary text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm mb-3">For institutions</span>
          <h2 id="inst-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-3">Meet your mandatory internship requirement, ethically</h2>
          <p className="text-slate-600 max-w-3xl leading-relaxed mb-4">
            Hotel management colleges, polytechnics and CTEVT/ITI centres must place students into recognised internships. We give your placement office access to structured international host programmes, without pushing costs or risk onto your students.
          </p>
          <ul className="space-y-2 mb-8 max-w-3xl">
            <li className="flex gap-2 text-slate-700"><CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" /><span><strong>Zero Placement Fee to students.</strong> Your students never pay us to be placed.</span></li>
            <li className="flex gap-2 text-slate-700"><CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" /><span><strong>Transparent International Internship Programme Fee.</strong> The institution pays a fixed, written fee for facilitation: host sourcing, documentation, pre-departure orientation and monitoring. It is set out in the MoU before any student is selected.</span></li>
          </ul>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {PARTNER_STEPS.map((s, i) => (
              <div key={s.title} className="bg-white border border-border rounded-md p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center">{i + 1}</span>
                  <s.icon className="w-5 h-5 text-accent" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-primary mb-1">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#institution-form" className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-6 py-3 rounded-md">Request Institutional Partnership Pack <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
            <Link to="/schedule-a-call" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">Schedule a Call</Link>
          </div>
        </section>

        {/* 5 · Trust */}
        <section aria-labelledby="trust-h">
          <h2 id="trust-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">How the ethical model works</h2>
          <p className="text-slate-600 max-w-3xl leading-relaxed mb-8">
            Hosts pay an agreed service fee for confirmed placements. Institutions pay the Programme Fee for facilitation services. Students pay no placement fee. Any third-party costs, such as government visa fees, insurance or travel, are listed in writing before a student accepts a place.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white border border-border rounded-md p-6">
              <Building2 className="w-6 h-6 text-accent mb-3" aria-hidden="true" />
              <h3 className="font-bold text-primary mb-3">What hosts receive</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {["Pre-vetted, interviewed candidates", "Role-matched shortlist you approve", "Training agreement and documentation file", "Visa, insurance and arrival coordination", "A named contact throughout the placement"].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />{t}</li>)}
              </ul>
            </div>
            <div className="bg-white border border-border rounded-md p-6">
              <GraduationCap className="w-6 h-6 text-accent mb-3" aria-hidden="true" />
              <h3 className="font-bold text-primary mb-3">What institutions receive</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {["Verified international host placements", "A written MoU with clear responsibilities", "Cohort documentation and pre-departure orientation", "Regular monitoring and progress reports", "Zero placement fee charged to students"].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />{t}</li>)}
              </ul>
            </div>
            <div className="bg-white border border-border rounded-md p-6">
              <ShieldCheck className="w-6 h-6 text-accent mb-3" aria-hidden="true" />
              <h3 className="font-bold text-primary mb-3">Compliance and visa support</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-3">For Greece, we map the correct traineeship and national visa route for each cohort, and prepare the host, institution and intern documentation, including a tripartite training agreement.</p>
              <p className="text-sm text-slate-600 leading-relaxed">We prepare and track files. Final visa decisions rest with the Greek authorities, and we never promise outcomes we do not control.</p>
            </div>
          </div>
        </section>

        {/* Forms */}
        <section id="host-inquiry" aria-labelledby="host-form-h" className="scroll-mt-24 bg-white border border-accent/40 rounded-md p-6 md:p-10">
          <h2 id="host-form-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Submit Host Inquiry</h2>
          <p className="text-slate-600 mb-6 max-w-2xl">Tell us what your property needs for the 2026–27 intake. We reply within one working day.</p>
          <HostForm country={country} setCountry={setCountry} />
        </section>

        <section id="institution-form" aria-labelledby="inst-form-h" className="scroll-mt-24 bg-white border border-border rounded-md p-6 md:p-10">
          <h2 id="inst-form-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Request the Institutional Partnership Pack</h2>
          <p className="text-slate-600 mb-6 max-w-2xl">Programme overview, MoU outline, Programme Fee structure and the student-protection framework.</p>
          <InstitutionForm />
        </section>

        {/* 6 · Final CTA */}
        <section aria-labelledby="final-h" className="bg-primary text-white rounded-md p-8 md:p-12 text-center">
          <h2 id="final-h" className="text-2xl md:text-4xl font-extrabold text-white mb-3">The Greek season will not wait. Neither should your staffing plan.</h2>
          <p className="text-white/80 max-w-2xl mx-auto leading-relaxed mb-8">Hosts: secure your 2026–27 intake. Institutions: get your students into verified international placements.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="#host-inquiry" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">Submit Host Inquiry <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
            <a href="#institution-form" className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-primary font-bold px-6 py-3 rounded-md">Institution Partnership</a>
          </div>
        </section>
      </div>
    </div>
  );
};
export default InternRecruitment;
