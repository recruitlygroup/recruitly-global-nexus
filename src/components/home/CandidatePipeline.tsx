// Homepage block for employers: the live candidate pipeline by trade, with counts from the candidate_videos table.
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Video } from "lucide-react";
import { TRADES } from "@/data/candidateVideos";
import { fetchTradeCounts } from "@/lib/candidateVideos";

const CandidatePipeline = () => {
  const { data: counts } = useQuery({ queryKey: ["candidate-trade-counts"], queryFn: fetchTradeCounts, staleTime: 5 * 60_000 });
  const trades = TRADES.filter((t) => t.live);
  return (
    <section className="bg-secondary/40 py-14" aria-labelledby="pipeline-h">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">For employers</p>
        <h2 id="pipeline-h" className="mt-1 text-2xl font-extrabold text-primary md:text-3xl">Our candidate pipeline: watch them before you hire</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Short skills videos of workers ready to be placed. Pick a trade, watch the candidates and request the ones you want to interview.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trades.map((t) => {
            const c = counts?.[t.slug];
            return (
              <Link key={t.slug} to={`/employers/candidate-videos/${t.slug}`} className="group flex items-center justify-between rounded-lg border border-border bg-card p-5 transition-colors hover:border-accent">
                <span>
                  <span className="block text-lg font-bold text-primary">{t.name}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {c && c.total > 0 ? `${c.available} available · ${c.total} video${c.total === 1 ? "" : "s"}` : "Watch skills videos"}
                  </span>
                </span>
                <ArrowRight className="h-5 w-5 text-accent transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            );
          })}
        </div>
        <Link to="/employers/candidate-videos" className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 font-bold text-white hover:bg-accent/90">
          <Video className="h-4 w-4" aria-hidden /> See all candidate videos
        </Link>
      </div>
    </section>
  );
};
export default CandidatePipeline;
