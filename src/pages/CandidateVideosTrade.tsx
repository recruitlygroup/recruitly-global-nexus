// /employers/candidate-videos/:trade. Filters, a paged grid of video cards, a click-to-play modal and a request modal.
import { useMemo, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CtaBar, Faqs, Hero, Section } from "@/components/blocks";
import VideoCard from "@/components/candidateVideos/VideoCard";
import PlayerModal from "@/components/candidateVideos/PlayerModal";
import RequestModal from "@/components/candidateVideos/RequestModal";
import { ConsentNote, HowItWorks, TrustChips } from "@/components/candidateVideos/Sections";
import { FAQS, getTrade } from "@/data/candidateVideos";
import { fetchVideos, PAGE_SIZE, type CandidateVideo, type VideoFilters } from "@/lib/candidateVideos";
import { useSEO } from "@/hooks/useSEO";
import { SITE } from "@/config/site";

const EXPERIENCE = [{ v: 0, l: "Any experience" }, { v: 1, l: "1+ years" }, { v: 3, l: "3+ years" }, { v: 5, l: "5+ years" }];
const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`;

export default function CandidateVideosTrade() {
  const { trade: slug } = useParams();
  const trade = getTrade(slug);
  const [params, setParams] = useSearchParams();
  const [playing, setPlaying] = useState<CandidateVideo | null>(null);
  const [requesting, setRequesting] = useState<CandidateVideo | null>(null);

  const filters: VideoFilters = useMemo(() => ({
    minYears: Math.max(0, Math.min(60, Number(params.get("exp")) || 0)),
    availableOnly: params.get("available") === "1",
    specialties: (params.get("skills") ?? "").split(",").filter((s) => trade?.specialties.some((t) => t.value === s)),
  }), [params, trade]);
  const filtered = filters.minYears > 0 || filters.availableOnly || filters.specialties.length > 0;

  const q = useInfiniteQuery({
    queryKey: ["candidate-videos", slug, filters],
    enabled: !!trade?.live,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchVideos(trade!.slug, filters, pageParam),
    getNextPageParam: (last, all) => (all.length * PAGE_SIZE < last.total ? all.length : undefined),
    staleTime: 60_000,
  });
  const rows = q.data?.pages.flatMap((p) => p.rows) ?? [];
  const total = q.data?.pages[0]?.total ?? 0;
  const noVideosYet = q.isSuccess && total === 0 && !filtered;

  useSEO({
    title: trade?.seoTitle || "Candidate videos | Recruitly Group", description: trade?.seoDescription || "Watch candidate skills videos from Nepal.",
    canonicalUrl: `${SITE.url}/employers/candidate-videos/${slug}`,
    // A page with no published videos yet is thin content: keep it out of search until there is something to see.
    noIndex: !trade?.indexed || noVideosYet,
  });

  if (!trade || !trade.live) return <Navigate to="/employers/candidate-videos" replace />;

  const setParam = (k: string, v: string | null) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });
  const toggleSkill = (s: string) => setParam("skills", (filters.specialties.includes(s) ? filters.specialties.filter((x) => x !== s) : [...filters.specialties, s]).join(",") || null);

  return (
    <>
      <Hero hero={{ eyebrow: "Candidate videos", title: trade.h1, lead: trade.intro, primary: { label: "Watch the videos", href: "#videos" }, secondary: { label: "Message us on WhatsApp", href: SITE.whatsappUrl } }} />
      <TrustChips />

      <Section id="videos" title="Watch and choose" lead="Press play to see a candidate at work. Press Request when you want to meet someone.">
        <nav aria-label="Breadcrumb" className="-mt-6 mb-6 text-sm text-muted-foreground"><Link to="/employers/candidate-videos" className="underline-offset-2 hover:underline">All trades</Link> / {trade.name}</nav>

        <div className="mb-8 space-y-5 rounded-lg border border-border bg-card p-4 sm:p-6" role="search" aria-label="Filter candidates">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="f-exp" className="font-semibold">Experience</Label>
              <select id="f-exp" value={filters.minYears} onChange={(e) => setParam("exp", e.target.value === "0" ? null : e.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3 text-base sm:text-sm">
                {EXPERIENCE.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
            </div>
            <div>
              <span className="text-sm font-semibold">Availability</span>
              <div className="mt-1.5 flex gap-2" role="group" aria-label="Availability">
                <button type="button" aria-pressed={!filters.availableOnly} className={chip(!filters.availableOnly)} onClick={() => setParam("available", null)}>All</button>
                <button type="button" aria-pressed={filters.availableOnly} className={chip(filters.availableOnly)} onClick={() => setParam("available", "1")}>Available now</button>
              </div>
            </div>
          </div>
          <div>
            <span className="text-sm font-semibold">Specialty</span>
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Specialty">
              {trade.specialties.map((s) => <button key={s.value} type="button" aria-pressed={filters.specialties.includes(s.value)} className={chip(filters.specialties.includes(s.value))} onClick={() => toggleSkill(s.value)}>{s.label}</button>)}
            </div>
          </div>
          {filtered && <Button type="button" variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>}
        </div>

        <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">{q.isSuccess ? `Showing ${rows.length} of ${total} candidate${total === 1 ? "" : "s"}` : "\u00A0"}</p>

        {q.isLoading && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-80 animate-pulse rounded-lg bg-muted" />)}</div>}
        {q.isError && <p className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-900" role="alert">We could not load the videos right now. <Button type="button" variant="link" className="px-1" onClick={() => q.refetch()}>Try again</Button> or <a className="underline" href={SITE.whatsappUrl}>message us on WhatsApp</a>.</p>}
        {noVideosYet && <p className="rounded-lg border border-border bg-card p-6 text-muted-foreground">We are adding {trade.name.toLowerCase()} videos now. Tell us what you need and we will send you matching candidates: <Link className="font-semibold text-primary underline" to="/employers/request-talent">request talent</Link>.</p>}
        {q.isSuccess && total === 0 && filtered && <p className="rounded-lg border border-border bg-card p-6 text-muted-foreground">No candidates match these filters. Try fewer filters, or <Link className="font-semibold text-primary underline" to="/employers/request-talent">tell us what you need</Link>.</p>}

        {rows.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((v) => <VideoCard key={v.id} v={v} specialties={trade.specialties} onPlay={setPlaying} onRequest={setRequesting} />)}
          </div>
        )}
        {q.hasNextPage && (
          <div className="mt-10 text-center">
            <Button type="button" size="lg" variant="secondary" disabled={q.isFetchingNextPage} onClick={() => q.fetchNextPage()}>{q.isFetchingNextPage && <Loader2 className="animate-spin" aria-hidden />}Load more candidates</Button>
          </div>
        )}
      </Section>

      <HowItWorks />
      <Faqs f={{ items: FAQS }} />
      <CtaBar title={`Need ${trade.name.toLowerCase()} for your business?`} body="Tell us how many people you need and where. We reply with matching candidates." primary={{ label: "Request talent", to: "/employers/request-talent" }} />
      <ConsentNote />

      <PlayerModal video={playing} onClose={() => setPlaying(null)} onRequest={(v) => { setPlaying(null); setRequesting(v); }} />
      <RequestModal video={requesting} trade={trade} onClose={() => setRequesting(null)} />
    </>
  );
}
