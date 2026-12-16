// Free resources for Ausbildung candidates, shown inside the Germany Ausbildung page.
// Anchors: #candidates, #documents, #application-kit, #mock-interview, #video. Reuses the shared content blocks.
import { Link } from "react-router-dom";
import { ArrowRight, Download, MessageCircle } from "lucide-react";
import { SITE } from "@/config/site";
import { ApplyOptions, Checklists, Comparison, Faqs, FeatureGrid, Intro, Notice, Section, Timeline } from "@/components/blocks";
import ClassEnquiry from "@/components/blocks/ClassEnquiry";
import { AUSBILDUNG_DOCUMENTS, AUSBILDUNG_KIT, AUSBILDUNG_MOCK, AUSBILDUNG_VIDEO } from "@/data/ausbildungResources";

const CONSENT_PDF = "/documents/Recruitly-Group-Candidate-Data-Consent-Form.pdf";
const WA_MSG = "I am a candidate and want help to prepare for Ausbildung in Germany.";

const Divider = ({ id, label, title, lead }: { id: string; label: string; title: string; lead: string }) => (
  <div id={id} className="scroll-mt-24 border-t-4 border-primary bg-secondary/70">
    <div className="page-container py-10">
      <span className="inline-block rounded-sm bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">{label}</span>
      <h2 className="mt-3 text-2xl font-extrabold text-primary md:text-3xl">{title}</h2>
      <p className="lead mt-2 max-w-3xl">{lead}</p>
    </div>
  </div>
);

const ConsentDownload = ({ id }: { id?: string }) => (
  <section id={id} className="bg-background">
    <div className="page-container py-8">
      <div className="flex flex-col gap-4 rounded-lg border-2 border-amber bg-card p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-xl font-extrabold text-primary">Candidate data consent form (PDF)</h3>
          <p className="mt-1 max-w-2xl text-muted-foreground">Tick your programme, choose what we may share with clients and publish, then sign. Fill it on your phone or computer, or print it, sign it and send us a photo or scan on WhatsApp or email. You can say no to sharing and publishing and still apply.</p>
        </div>
        <a href={CONSENT_PDF} download className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-6 py-3 font-bold text-white hover:bg-accent/90"><Download className="h-4 w-4" aria-hidden /> Download the form</a>
      </div>
    </div>
  </section>
);

const CandidateResources = () => {
  const kit = AUSBILDUNG_KIT;
  const mock = AUSBILDUNG_MOCK;
  const docs = AUSBILDUNG_DOCUMENTS;
  const vid = AUSBILDUNG_VIDEO;
  return (
    <div>
      <div id="candidates" className="scroll-mt-24 bg-primary text-primary-foreground">
        <div className="page-container py-12 md:py-16">
          <span className="inline-block rounded-sm bg-amber px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink">For candidates · Free</span>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold text-white md:text-4xl">Prepare for Ausbildung in Germany with our free kit</h2>
          <p className="mt-3 max-w-3xl text-lg text-white/90">Everything to get an application ready: the documents to collect, your CV and cover letter, an introduction video, and interview practice. Placement is free for candidates. Book a level check and we will tell you what to study next, and we introduce you to employers when you match.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to="/learn/german#enquiry" className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-6 py-3 font-bold text-white hover:bg-accent/90">Book a free level check <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <a href={`${SITE.whatsappUrl}?text=${encodeURIComponent(WA_MSG)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-white px-6 py-3 font-bold text-white hover:bg-white hover:text-primary"><MessageCircle className="h-4 w-4" aria-hidden /> Chat on WhatsApp</a>
            <a href={CONSENT_PDF} download className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-white px-6 py-3 font-bold text-white hover:bg-white hover:text-primary"><Download className="h-4 w-4" aria-hidden /> Consent form (PDF)</a>
          </div>
          <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            {[["#documents", "1. Documents to collect"], ["#application-kit", "2. CV and cover letter"], ["#video", "3. Introduction video"], ["#mock-interview", "4. Interview practice"]].map(([href, label]) => (
              <li key={href}><a href={href} className="block rounded-md bg-white/10 px-4 py-3 font-semibold text-white hover:bg-white/20">{label}</a></li>
            ))}
          </ul>
        </div>
      </div>

      <Divider id="documents" label="Step 1" title="Documents to collect" lead="Get your file ready before an employer asks, so you can answer within a day." />
      {docs.notice && <Notice {...docs.notice} />}
      {docs.checklists && <Checklists c={docs.checklists} />}
      <ConsentDownload id="consent-form" />
      <section className="bg-background"><div className="page-container pb-8"><p className="text-slate-700">Applying for more than Ausbildung? See the <Link to="/required-documents" className="font-semibold text-primary underline underline-offset-4">one-page checklist for every programme</Link>, with sections for internship, work and study, and a PDF to download.</p></div></section>

      <Divider id="application-kit" label="Step 2" title="CV, cover letter, photo and folder" lead="What a complete German application contains, and how to write each part in your own words." />
      {kit.notice && <Notice {...kit.notice} />}
      {kit.intro && <Intro intro={kit.intro} />}
      {kit.timeline && <Timeline t={kit.timeline} />}
      {kit.checklists && <Checklists c={kit.checklists} />}
      {kit.features && <FeatureGrid f={kit.features} />}
      {kit.comparison && <Comparison c={kit.comparison} />}

      <Divider id="video" label="Step 3" title="Your introduction video" lead="A short German video helps an employer hear you before they read your file." />
      {vid.intro && <Intro intro={vid.intro} />}
      {vid.comparison && <Comparison c={vid.comparison} />}
      {vid.checklists && <Checklists c={vid.checklists} />}
      <ConsentDownload />

      <Divider id="mock-interview" label="Step 4" title="Practise your interview" lead="A 20-minute practice format with situation cards, role-play scenarios and a scoring sheet." />
      {mock.notice && <Notice {...mock.notice} />}
      {mock.intro && <Intro intro={mock.intro} />}
      {mock.timeline && <Timeline t={mock.timeline} />}
      {mock.features && <FeatureGrid f={mock.features} />}
      {mock.comparison && <Comparison c={mock.comparison} />}
      {mock.checklists && <Checklists c={mock.checklists} />}

      <Section id="enquiry" title="Ready to prepare with us?" lead="Book a free level check. We will tell you which exam level to aim for and how to prepare. German classes and interview practice are separate paid services, and placement stays free for workers." tone="tint">
        {kit.enquiry && <ClassEnquiry {...kit.enquiry} />}
      </Section>
      <ApplyOptions context="I read the Ausbildung resources and want help to apply for Ausbildung in Germany." />
      {kit.faqs && <Faqs f={kit.faqs} />}
    </div>
  );
};
export default CandidateResources;
