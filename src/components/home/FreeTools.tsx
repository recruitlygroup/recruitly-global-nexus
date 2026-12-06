// Free tools that give students a reason to come back: assessment, CEE predictor and live Italy deadlines.
import { Link } from "react-router-dom";
import { Calculator, CalendarClock, Compass, type LucideIcon } from "lucide-react";
import { useTr } from "@/i18n/useTr";

const FreeTools = () => {
  const { tr } = useTr();
  const tools: { icon: LucideIcon; title: string; body: string; to: string }[] = [
    { icon: Compass, to: "/wisescore", title: "WiseScore", body: tr("Free profile check: which programmes fit your education and goals.", "Безплатна проверка на профила: кои програми подхождат на образованието и целите ви.") },
    { icon: Calculator, to: "/student-recruitment/india", title: tr("CEE rank and admission predictor", "CEE прогноза за ранг и прием"), body: tr("Enter your CEE roll number to see likely colleges in Nepal and India.", "Въведете CEE номера си, за да видите вероятни колежи в Непал и Индия.") },
    { icon: CalendarClock, to: "/study-in-italy/deadlines", title: tr("Italy deadlines and scholarships", "Срокове и стипендии за Италия"), body: tr("Which university calls are open, closing soon or coming next.", "Кои приеми са отворени, скоро затварят или предстоят.") },
  ];
  return (
    <section aria-labelledby="free-tools" className="bg-card">
      <div className="page-container py-14 md:py-20">
        <h2 id="free-tools" className="text-ink">{tr("Free tools for students", "Безплатни инструменти за студенти")}</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {tools.map((x) => (
            <li key={x.to}>
              <Link to={x.to} className="group block h-full rounded-md border border-border bg-white p-6 transition hover:border-primary">
                <x.icon className="mb-3 h-7 w-7 text-primary" aria-hidden />
                <h3 className="text-lg text-ink group-hover:text-primary">{x.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{x.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
export default FreeTools;
