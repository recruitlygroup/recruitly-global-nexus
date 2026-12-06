// Shared hero + disclaimer for the Italy pages.
import { Link } from "react-router-dom";
import { fmtDate } from "@/lib/italyStatus";
import { ITALY } from "@/lib/italyIntel";

export const ItalyHero = ({ eyebrow, title, lead, crumbs }: { eyebrow: string; title: string; lead: string; crumbs?: { label: string; to?: string }[] }) => (
  <section className="relative isolate overflow-hidden bg-ink text-white">
    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ink via-primary-dark to-primary opacity-95" aria-hidden />
    <div className="page-container py-12 md:py-16">
      {crumbs && <nav aria-label="Breadcrumb" className="mb-3 text-sm text-white/70">{crumbs.map((c, i) => (<span key={c.label}>{i > 0 && " / "}{c.to ? <Link to={c.to} className="underline">{c.label}</Link> : c.label}</span>))}</nav>}
      <p className="eyebrow-on-dark mb-3">{eyebrow}</p>
      <h1 className="max-w-3xl text-white">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-white/80">{lead}</p>
      <p className="mt-3 text-sm text-white/60">Data updated {fmtDate(ITALY.generatedAt.slice(0, 10))}. Open / closed status is calculated live from the dates.</p>
    </div>
  </section>
);

export const Disclaimer = () => (
  <p className="rounded-md border border-border bg-secondary/50 p-4 text-sm text-muted-foreground">
    Compiled from our own research of university and regional-body announcements. Dates and requirements change, so always confirm on the university or scholarship body's official page before you apply.
    This is general information, not immigration or legal advice.
  </p>
);
