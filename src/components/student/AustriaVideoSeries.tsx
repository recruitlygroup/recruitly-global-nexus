// Austria video series: click-to-load players (youtube-nocookie), so no YouTube script runs until play is pressed.
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Video } from "@/components/blocks/CandidateVideos";
import { AUSTRIA_STEP_VIDEOS, AUSTRIA_VIDEOS } from "@/data/austriaVideos";

const label = (i: number) => `Study in Austria Ep ${i + 1}: ${AUSTRIA_VIDEOS[i].title}`;

export const AustriaStepVideo = ({ stepId }: { stepId: string }) => {
  const i = AUSTRIA_VIDEOS.findIndex((v) => v.id === AUSTRIA_STEP_VIDEOS[stepId]);
  if (i < 0) return null;
  return (
    <figure className="mt-5 max-w-md">
      <Video id={AUSTRIA_VIDEOS[i].id} title={label(i)} />
      <figcaption className="mt-2 text-sm text-slate-600">Watch Ep {i + 1}: {AUSTRIA_VIDEOS[i].title}</figcaption>
    </figure>
  );
};

const AustriaVideoSeries = () => (
  <section aria-labelledby="videos-heading">
    <h2 id="videos-heading" className="text-2xl md:text-3xl font-extrabold text-primary mb-6">
      Watch the Study in Austria series (Ep 1-{AUSTRIA_VIDEOS.length})
    </h2>
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {AUSTRIA_VIDEOS.map((v, i) => (
        <li key={v.id} className="bg-white border border-border rounded-md p-3">
          <Video id={v.id} title={label(i)} />
          <p className="mt-3 text-xs font-bold uppercase text-slate-500">Episode {i + 1}</p>
          <h3 className="font-bold text-primary">{v.title}</h3>
        </li>
      ))}
    </ul>
    <p className="mt-6 text-sm text-slate-600">Rules can change. Always confirm with official sources before applying.</p>
    <Link to="/austria-financial-documents" className="mt-4 inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-white font-bold px-6 py-3 rounded-md">
      Use our free documents tool <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </Link>
  </section>
);

export default AustriaVideoSeries;
