// Parts shared by the hub and the trade pages: trust chips, the 4 steps, and the consent note.
import { BadgeCheck, FileCheck2, MapPin } from "lucide-react";
import { Section } from "@/components/blocks";
import { STEPS } from "@/data/candidateVideos";

export const TrustChips = () => (
  <section className="border-b border-border bg-background">
    <ul className="page-container flex flex-wrap gap-3 py-5">
      {[
        { icon: MapPin, text: "Registered agency in Sofia and Kathmandu" },
        { icon: FileCheck2, text: "Documents checked" },
        { icon: BadgeCheck, text: "Placement is free for workers" },
      ].map(({ icon: Icon, text }) => (
        <li key={text} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium"><Icon className="h-4 w-4 text-primary" aria-hidden />{text}</li>
      ))}
    </ul>
  </section>
);

export const HowItWorks = () => (
  <Section title="How hiring works" lead="Four steps from watching a video to a worker arriving.">
    <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((s, i) => (
        <li key={s.title} className="rounded-lg border border-border bg-card p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground" aria-hidden>{i + 1}</span>
          <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>
        </li>
      ))}
    </ol>
  </Section>
);

export const ConsentNote = () => (
  <p className="page-container py-6 text-center text-sm text-muted-foreground">
    Videos are published with the candidate's written consent. We show first names only, and never publish surnames or phone numbers.
  </p>
);
