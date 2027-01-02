// Candidate introduction videos. Click-to-load keeps the page fast: no YouTube script runs until the visitor presses play.
import { useState } from "react";
import { Play } from "lucide-react";
import { Section } from "./index";
import type { PageSpec } from "./spec";

export const Video = ({ id, title }: { id: string; title: string }) => {
  const [on, setOn] = useState(false);
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg bg-ink">
      {on ? (
        <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Play video: ${title}`} className="group relative h-full w-full">
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/10">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground"><Play className="h-6 w-6" aria-hidden /></span>
          </span>
        </button>
      )}
    </div>
  );
};

const CandidateVideos = ({ v }: { v: NonNullable<PageSpec["videos"]> }) => (
  <Section id="candidates" title={v.title} lead={v.lead} tone="tint">
    {v.items.length === 0 ? (
      <p className="max-w-3xl rounded-lg border border-border bg-card p-6 text-muted-foreground">{v.emptyNote}</p>
    ) : (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {v.items.map((i) => (
          <figure key={i.id}>
            <Video id={i.id} title={i.title} />
            <figcaption className="mt-3"><span className="block font-semibold">{i.title}</span>{i.caption && <span className="text-sm text-muted-foreground">{i.caption}</span>}</figcaption>
          </figure>
        ))}
      </div>
    )}
    {v.playlists && v.playlists.length > 0 && (
      <ul className="mt-8 flex flex-wrap gap-3">
        {v.playlists.map((p) => (
          <li key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border-2 border-primary px-5 py-3 font-bold text-primary hover:bg-primary hover:text-primary-foreground"><Play className="h-4 w-4" aria-hidden /> {p.label}</a></li>
        ))}
      </ul>
    )}
  </Section>
);
export default CandidateVideos;
