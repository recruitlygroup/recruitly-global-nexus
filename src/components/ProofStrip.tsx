// src/components/ProofStrip.tsx — verifiable trust facts for /intern-recruitment.
// Everything shown here comes from existing site data (SITE, team, partners) or src/config/proof.ts.
import { Building2, MapPin, GraduationCap, FileCheck2, MessageCircle, Mail } from "lucide-react";
import { SITE } from "@/config/site";
import { RUBISCO, APOSTILLE_SEWA } from "@/data/pages/seekers";
import { PROOF_ITEMS } from "@/config/proof";
import binitaPhoto from "@/assets/team-binita.jpeg";
import ashokPhoto from "@/assets/team-ashok.png";

const FACTS = [
  { icon: Building2, title: "Registered agency", body: "An officially registered recruitment agency in Sofia, Bulgaria. Strandscha St 44, 1303 Sofia Center." },
  { icon: MapPin, title: "Office in Kathmandu", body: "Our Nepal team works from Baneshwor, Kathmandu, handling candidate screening and document support." },
  { icon: GraduationCap, title: RUBISCO.name, body: "Training partner in Nepal. CTEVT-certified courses in dairy management and agricultural technology, supporting our Agriculture & Dairy track." },
  { icon: FileCheck2, title: APOSTILLE_SEWA.name, body: "Document partner in Nepal. Ward and municipality attestation, MOFA Nepal and embassy legalisation." },
];

const PEOPLE = [
  { name: "Ashok Adhikari", role: "Head of Operations", email: "ashok@recruitlygroup.com", photo: ashokPhoto },
  { name: "Binita Pahadi", role: "Assistant Manager", email: "binita@recruitlygroup.com", photo: binitaPhoto },
];

const ProofStrip = () => (
  <section aria-labelledby="proof-h">
    <h2 id="proof-h" className="text-2xl md:text-3xl font-extrabold text-primary mb-2">Who stands behind these programmes</h2>
    <p className="text-slate-600 mb-8 max-w-3xl">Real offices, real partners and named people you can contact directly before you commit to anything.</p>

    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {FACTS.map((f) => (
        <div key={f.title} className="bg-white border border-border rounded-md p-6">
          <f.icon className="w-6 h-6 text-accent mb-3" aria-hidden="true" />
          <h3 className="font-bold text-primary mb-1">{f.title}</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{f.body}</p>
        </div>
      ))}
    </div>

    {PROOF_ITEMS.length > 0 && (
      <div className="bg-white border border-border rounded-md p-6 mb-8">
        <h3 className="font-bold text-primary mb-3">Hosts and partners</h3>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-700">
          {PROOF_ITEMS.map((p) => (
            <li key={p.name}><strong>{p.name}</strong> <span className="text-slate-500">· {p.detail}</span></li>
          ))}
        </ul>
      </div>
    )}

    <div className="bg-white border border-border rounded-md p-6 flex flex-col lg:flex-row lg:items-center gap-6">
      <div className="flex flex-wrap gap-6">
        {PEOPLE.map((p) => (
          <div key={p.name} className="flex items-center gap-3">
            <img src={p.photo} alt={p.name} width={56} height={56} loading="lazy" className="w-14 h-14 rounded-full object-cover" />
            <div>
              <p className="font-bold text-foreground leading-tight">{p.name}</p>
              <p className="text-sm text-slate-600">{p.role}</p>
              <a href={`mailto:${p.email}`} className="text-sm text-accent underline underline-offset-2">{p.email}</a>
            </div>
          </div>
        ))}
      </div>
      <div className="lg:ml-auto flex flex-wrap gap-4 text-sm font-semibold">
        <a href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-primary hover:text-accent"><MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp {SITE.phoneDisplay}</a>
        <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 text-primary hover:text-accent"><Mail className="w-4 h-4" aria-hidden="true" /> {SITE.email}</a>
      </div>
    </div>
  </section>
);
export default ProofStrip;
