// Click-to-play. The iframe exists only while the dialog is open, so a page of 100 candidates never loads 100 players.
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { CandidateVideo } from "@/lib/candidateVideos";

interface Props { video: CandidateVideo | null; onClose: () => void; onRequest: (v: CandidateVideo) => void }

const PlayerModal = ({ video, onClose, onRequest }: Props) => (
  <Dialog open={!!video} onOpenChange={(o) => !o && onClose()}>
    <DialogContent className={`max-h-[96vh] overflow-y-auto p-4 sm:p-6 ${video?.is_vertical ? "max-w-md" : "max-w-3xl"}`}>
      {video && (
        <>
          <DialogHeader>
            <DialogTitle>{video.first_name} <span className="text-sm font-normal text-muted-foreground">ID {video.candidate_code}</span></DialogTitle>
            <DialogDescription className="sr-only">Skills video of candidate {video.candidate_code}</DialogDescription>
          </DialogHeader>
          <div className={`mx-auto overflow-hidden rounded-md bg-black ${video.is_vertical ? "aspect-[9/16] h-[min(68vh,640px)]" : "aspect-video w-full"}`}>
            <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${video.youtube_id}?autoplay=1&rel=0&modestbranding=1`} title={`Skills video of ${video.first_name}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
          {video.availability === "available" && (
            <Button type="button" className="w-full sm:w-auto sm:self-end" onClick={() => onRequest(video)}>Request this candidate</Button>
          )}
        </>
      )}
    </DialogContent>
  </Dialog>
);
export default PlayerModal;
