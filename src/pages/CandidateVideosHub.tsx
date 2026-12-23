// /employers/candidate-videos: the hub. Lists the trades; live trades link to their page, the rest say "coming soon".
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Video } from "lucide-react";
import { CtaBar, Faqs, Hero, Section } from "@/components/blocks";
import { ConsentNote, HowItWorks, TrustChips } from "@/components/candidateVideos/Sections";
import { FAQS, TRADES } from "@/data/candidateVideos";
import { fetchTradeCounts } from "@/lib/candidateVideos";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";

export default function CandidateVideosHub() {
  useSEO({
    title: "Candidate Videos: Watch Skilled Workers | Recruitly Group",
    description: "Employers can watch short skills videos of skilled workers, filter them and request the ones they like. Welders, CNC operators, caregivers, nail technicians and more. Placement is free for workers.",
    canonicalUrl: `${SITE.url}/employers/candidate-videos`,
  });
  const counts = useQuery({ queryKey: ["candidate-video-counts"], queryFn: fetchTradeCounts, staleTime: 5 * 60_000 });

  return (
    <>
      <Hero hero={{ eyebrow: "For employers", title: "Watch our candidates at work before you hire", lead: "Short skills videos of skilled workers ready for Europe and the Gulf. Choose a trade, watch the videos, filter by experience and request the candidates you like.", primary: { label: "Choose a trade", href: "#trades" }, secondary: { label: "Message us on WhatsApp", href: SITE.whatsappUrl } }} />
      <TrustChips />
      <Section id="trades" title="Choose a trade" lead="We add new trades as new candidate videos are recorded.">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TRADES.map((t) => {
            const c = counts.data?.[t.slug];
            const body = (
              <>
                <span className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10 text-primary"><Video className="h-6 w-6" aria-hidden /></span>
                <h3 className="mt-4 text-xl font-bold">{t.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {!t.live ? "Videos coming soon" : c ? `${c.total} video${c.total === 1 ? "" : "s"}, ${c.available} available now` : "Watch the videos"}
                </p>
                {t.live && <span className="mt-4 inline-flex items-center gap-1 font-semibold text-primary">Watch videos <ArrowRight className="h-4 w-4" aria-hidden /></span>}
              </>
            );
            return (
              <li key={t.slug}>
                {t.live
                  ? <Link to={`/employers/candidate-videos/${t.slug}`} className="block h-full rounded-lg border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">{body}</Link>
                  : <div className="h-full rounded-lg border border-dashed border-border bg-card/60 p-6">{body}</div>}
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-muted-foreground">Looking for a trade that is not listed yet? <Link className="font-semibold text-primary underline" to="/employers/request-talent">Tell us what you need</Link>.</p>
      </Section>
      <HowItWorks />
      <Faqs f={{ items: FAQS }} />
      <CtaBar title="Ready to hire skilled workers?" body="Tell us the trade, how many people you need and your start date." primary={{ label: "Request talent", to: "/employers/request-talent" }} />
      <ConsentNote />
    </>
  );
}
