// Trade-role landing page: /roles/<slug> for the roles in data/tradeRoles.ts. Openings are read live from job_listings.
import { useMemo } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useJobBoard } from "@/hooks/useJobBoard";
import { findTradeRole, TRADE_ROLES } from "@/data/tradeRoles";
import { findNavLabelKey } from "@/config/nav";
import { SITE } from "@/config/site";
import { useSEO } from "@/hooks/useSEO";
import { useI18n } from "@/i18n/I18nProvider";
import { useTr } from "@/i18n/useTr";

const STEPS = ["role.step1", "role.step2", "role.step3", "role.step4", "role.step5", "role.step6", "role.step7"];

const TradeRolePage = () => {
  const slug = useLocation().pathname.replace(/\/+$/, "").split("/").pop();
  const role = findTradeRole(slug);
  const { t } = useI18n();
  const { tr } = useTr();
  const { jobs, loading } = useJobBoard();
  useSEO({
    title: role?.seoTitle ?? SITE.name,
    description: role?.seoDescription ?? "",
    canonicalUrl: `${SITE.url}/roles/${slug}`,
  });

  const open = useMemo(
    () => (role ? jobs.filter((j) => j.status !== "CLOSED" && role.match.test(j.job_title.toLowerCase())) : []),
    [jobs, role],
  );
  const vacancies = open.reduce((n, j) => n + (j.vacancies || 0), 0);
  if (!role) return <Navigate to="/manpower-recruitment" replace />;

  return (
    <div className="bg-background">
      <section className="bg-ink text-white">
        <div className="page-container py-14 md:py-20">
          <p className="text-sm font-semibold text-white/70">{tr("Roles we fill", "Позиции, които подбираме")}</p>
          <h1 className="mt-2 text-4xl text-white md:text-6xl">{role.title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90">{role.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/employers/request-talent" className="rounded-sm bg-amber px-6 py-3.5 font-semibold text-amber-foreground hover:brightness-95">
              {tr("Request these workers", "Заявете тези работници")}
            </Link>
            <Link to="/jobs" className="rounded-sm border border-white px-6 py-3.5 font-semibold text-white hover:bg-white hover:text-ink">
              {tr("Apply for a job", "Кандидатствайте за работа")}
            </Link>
          </div>
        </div>
      </section>

      <div className="page-container space-y-14 py-14 md:py-20">
        <section aria-labelledby="trade-openings">
          <h2 id="trade-openings" className="text-ink">{tr("Open positions right now", "Свободни позиции в момента")}</h2>
          {loading ? (
            <p className="mt-4 text-muted-foreground">{tr("Loading current openings…", "Зареждане на текущите обяви…")}</p>
          ) : open.length === 0 ? (
            <p className="mt-4 max-w-2xl text-muted-foreground">
              {tr("There are no open positions in this category at the moment. Employers can still send a request and we will source for it.", "В момента няма свободни позиции в тази категория. Работодателите могат да изпратят заявка и ние ще потърсим кандидати.")}
            </p>
          ) : (
            <>
              <p className="mt-3 text-muted-foreground">
                {open.length} {tr("positions", "позиции")}{vacancies > 0 ? ` · ${vacancies.toLocaleString()} ${tr("vacancies", "места")}` : ""}
              </p>
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {open.map((j) => (
                  <li key={j.id}>
                    <Link to={j.slug ? `/jobs/${j.slug}` : "/jobs"} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 hover:bg-muted/40">
                      <span className="font-semibold text-ink">{j.job_title}</span>
                      <span className="text-sm text-muted-foreground">
                        {j.country}{j.vacancies ? ` · ${j.vacancies} ${tr("vacancies", "места")}` : ""}{j.salary_display ? ` · ${j.salary_display}` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="trade-process">
          <h2 id="trade-process" className="text-ink">{t("role.process")}</h2>
          <ol className="mt-6 grid max-w-4xl gap-x-12 gap-y-4 md:grid-cols-2">
            {STEPS.map((k, i) => (
              <li key={k} className="flex items-start gap-4 border-b border-border pb-4">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</span>
                <span className="pt-1 text-foreground">{t(k)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted-foreground">{t("role.free")}</p>
        </section>

        <section aria-labelledby="trade-related">
          <h2 id="trade-related" className="text-ink">{tr("Related", "Свързани страници")}</h2>
          <ul className="mt-5 flex flex-wrap gap-3">
            {role.industries.map((path) => (
              <li key={path}>
                <Link to={path} className="inline-flex items-center rounded-sm border border-ink px-4 py-2.5 text-sm font-semibold text-ink hover:bg-ink hover:text-white">
                  {t(findNavLabelKey(path) ?? "menu.industries")}
                </Link>
              </li>
            ))}
            {TRADE_ROLES.filter((r) => r.slug !== role.slug).map((r) => (
              <li key={r.slug}>
                <Link to={`/roles/${r.slug}`} className="inline-flex items-center gap-2 rounded-sm border border-border px-4 py-2.5 text-sm font-semibold text-ink hover:border-ink">
                  {r.title} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default TradeRolePage;
