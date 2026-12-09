// Homepage proof: company stats and the logistics case study. All figures come from src/data/proof.ts (owner-supplied).
import { Link } from "react-router-dom";
import { SITE_STATS, CASE_STUDY } from "@/data/proof";
import { useTr } from "@/i18n/useTr";

const ProofBand = () => {
  const { tr } = useTr();
  return (
    <section aria-labelledby="proof-heading" className="border-b border-border bg-background">
      <div className="page-container py-12 md:py-16">
        <h2 id="proof-heading" className="text-ink">{tr("Recruitment in numbers", "Подборът в цифри")}</h2>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-5 md:divide-x md:divide-border">
          {SITE_STATS.map((s) => (
            <div key={s.label} className="flex flex-col md:px-6 first:md:pl-0">
              <dt className="order-2 mt-1 text-sm leading-snug text-muted-foreground">{tr(s.label, s.bg)}</dt>
              <dd className="text-4xl font-extrabold tracking-tight text-primary">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 grid gap-6 rounded-md border border-border bg-card p-6 md:grid-cols-[1.4fr_1fr] md:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{tr(CASE_STUDY.tag, "Казус")}</p>
            <h3 className="mt-2 text-2xl text-ink">{tr(CASE_STUDY.title, "Европейски логистичен работодател: 28 наети шофьори")}</h3>
            <Link to="/employers/request-talent" className="mt-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
              {tr("Request talent for your fleet", "Заявете кадри за вашия автопарк")}
            </Link>
          </div>
          <dl className="grid grid-cols-2 gap-4 self-center">
            {CASE_STUDY.metrics.map((m) => (
              <div key={m.label}>
                <dd className="text-4xl font-extrabold text-primary">{m.value}</dd>
                <dt className="mt-1 text-sm text-muted-foreground">{tr(m.label, m.bg)}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};
export default ProofBand;
