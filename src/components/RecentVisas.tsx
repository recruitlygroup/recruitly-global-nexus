// Short videos of candidates whose visas were approved. The player loads only when a card is opened.
import { useState } from "react";
import { Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { RECENT_VISAS } from "@/data/clientTestimonials";
import { useI18n } from "@/i18n/I18nProvider";

const RecentVisas = () => {
  const { lang } = useI18n();
  const bg = lang === "bg";
  const [open, setOpen] = useState<(typeof RECENT_VISAS)[number] | null>(null);
  return (
    <div>
      <h3 className="text-2xl font-bold text-ink">{bg ? "Скорошни одобрени визи" : "Recent visa approvals"}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{bg ? "Визите се решават от имиграционните власти; одобрението не е гарантирано." : "Immigration authorities decide every visa; approval is not guaranteed."}</p>
      <ul className="mt-5 flex flex-wrap gap-5">
        {RECENT_VISAS.map((v) => (
          <li key={v.youtubeId} className="w-44">
            <button type="button" onClick={() => setOpen(v)} className="group block w-full text-left" aria-label={`${bg ? "Гледайте" : "Watch"}: ${v.firstName}, ${bg ? v.visaBg : v.visa}`}>
              <span className="relative block aspect-[9/16] overflow-hidden rounded-md bg-ink">
                <img src={`https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center bg-ink/20 group-hover:bg-ink/40">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber text-amber-foreground"><Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden /></span>
                </span>
              </span>
              <span className="mt-2 block font-bold text-ink">{v.firstName}</span>
              <span className="block text-sm text-muted-foreground">{bg ? v.visaBg : v.visa}</span>
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[96vh] max-w-md overflow-y-auto p-4">
          {open && (
            <>
              <DialogTitle>{open.firstName}</DialogTitle>
              <DialogDescription>{bg ? open.visaBg : open.visa}</DialogDescription>
              <div className="mx-auto aspect-[9/16] h-[min(68vh,640px)] overflow-hidden rounded-md bg-black">
                <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${open.youtubeId}?autoplay=1&rel=0`} title={`${open.firstName}, ${open.visa}`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RecentVisas;
