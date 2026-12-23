// One candidate card. The thumbnail is a plain image; no YouTube player loads until the visitor presses play (see PlayerModal).
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { specialtyLabel } from "./labels";
import { yearsLabel, type CandidateVideo } from "@/lib/candidateVideos";

interface Props { v: CandidateVideo; specialties: { value: string; label: string }[]; onPlay: (v: CandidateVideo) => void; onRequest: (v: CandidateVideo) => void }

const VideoCard = ({ v, specialties, onPlay, onRequest }: Props) => {
  const placed = v.availability === "placed";
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <button type="button" onClick={() => onPlay(v)} aria-label={`Play skills video of ${v.first_name}, candidate ${v.candidate_code}`}
        className="group relative aspect-video w-full bg-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <img src={`https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover ${placed ? "opacity-70" : ""}`} />
        <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/5">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"><Play className="h-6 w-6" aria-hidden /></span>
        </span>
        <Badge className={`absolute left-3 top-3 ${placed ? "bg-muted text-muted-foreground" : "bg-emerald-600 text-white"} border-transparent hover:bg-current`}>{placed ? "Placed" : "Available"}</Badge>
      </button>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">ID {v.candidate_code}</p>
        <h3 className="mt-1 text-lg font-bold leading-tight">{v.first_name}</h3>
        {v.experience_years != null && <p className="mt-1 text-sm text-muted-foreground">{yearsLabel(v.experience_years)}</p>}
        {v.specialties.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Skills">
            {v.specialties.map((s) => <li key={s} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">{specialtyLabel(specialties, s)}</li>)}
          </ul>
        )}
        <Button type="button" className="mt-4 w-full" variant={placed ? "outline" : "default"} disabled={placed} onClick={() => onRequest(v)}>
          {placed ? "Already placed" : "Request this candidate"}
        </Button>
      </div>
    </article>
  );
};
export default VideoCard;
