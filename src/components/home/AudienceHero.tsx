// Homepage hero: one neutral headline and three clear paths (employers, students, job seekers), each with ONE primary action.
// Replaces the old single-message hero that mixed all three audiences.
import { Link } from "react-router-dom";
import { Briefcase, GraduationCap, Users, ArrowRight, type LucideIcon } from "lucide-react";
import BackgroundPhoto from "../BackgroundPhoto";
import { PHOTOS } from "@/config/images";
import { useTr } from "@/i18n/useTr";
import { track } from "@/lib/track";

interface Path { id: string; icon: LucideIcon; title: string; body: string; cta: string; to: string; more: string; moreTo: string }

const AudienceHero = () => {
  const { tr } = useTr();
  const paths: Path[] = [
    {
      id: "employers", icon: Briefcase, to: "/employers/request-talent", moreTo: "/manpower-recruitment",
      title: tr("I'm hiring", "Търся служители"),
      body: tr("Vetted, document-ready workers and professionals for your business in the EU, GCC, Australia and New Zealand.", "Проверени работници и специалисти с готови документи за вашия бизнес в ЕС, ССЗ, Австралия и Нова Зеландия."),
      cta: tr("Request talent", "Заявете кадри"), more: tr("How hiring works", "Как работи наемането"),
    },
    {
      id: "students", icon: GraduationCap, to: "/wisescore", moreTo: "/student-recruitment",
      title: tr("I want to study abroad", "Искам да уча в чужбина"),
      body: tr("A clear roadmap to universities in Europe and India: scholarships, documents, legalization and visa.", "Ясен път към университети в Европа и Индия: стипендии, документи, легализация и виза."),
      cta: tr("Check my WiseScore", "Проверете WiseScore"), more: tr("Explore destinations", "Разгледайте държави"),
    },
    {
      id: "job-seekers", icon: Users, to: "/jobs", moreTo: "/job-seekers/how-to-apply",
      title: tr("I want to work abroad", "Искам да работя в чужбина"),
      body: tr("Verified overseas jobs. Placement is free for workers: never pay anyone to apply.", "Проверени работни места в чужбина. Подборът е безплатен за работниците: не плащайте на никого, за да кандидатствате."),
      cta: tr("Browse jobs", "Разгледайте обяви"), more: tr("How to apply", "Как да кандидатствате"),
    },
  ];
  return (
    <section className="relative isolate overflow-hidden text-white" aria-labelledby="home-hero">
      <BackgroundPhoto src={PHOTOS.hero} overlay="flat" priority />
      <div className="page-container relative py-14 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 inline-block rounded-sm bg-amber px-3 py-1 text-sm font-semibold text-amber-foreground">
            {tr("Registered recruitment agency · Sofia, Bulgaria · Kathmandu, Nepal", "Регистрирана агенция за подбор · София, България · Катманду, Непал")}
          </p>
          <h1 id="home-hero" className="text-4xl text-white md:text-5xl">{tr("International manpower recruitment for employers in Europe and beyond", "Международен подбор на работна сила за работодатели в Европа и извън нея")}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/90">{tr("Students and job seekers: choose your path below. Each one starts with a single step.", "Студенти и кандидати за работа: изберете своя път по-долу. Всеки започва с една стъпка.")}</p>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {paths.map((p) => (
            <li key={p.id} className="flex flex-col rounded-md bg-white p-6 text-ink shadow-lg">
              <p.icon className="mb-3 h-7 w-7 text-primary" aria-hidden />
              <h2 className="text-xl">{p.title}</h2>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted-foreground">{p.body}</p>
              <Link to={p.to} onClick={() => track("home_hero_click", { audience: p.id, target: "primary" })}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-sm bg-amber px-5 py-3 font-semibold text-amber-foreground transition hover:brightness-95">
                {p.cta}<ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link to={p.moreTo} onClick={() => track("home_hero_click", { audience: p.id, target: "secondary" })}
                className="mt-3 text-center text-sm font-semibold text-primary underline-offset-4 hover:underline">{p.more}</Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-white/90">
          <Link to="/intern-recruitment" className="font-semibold underline underline-offset-4">{tr("Internships", "Стажове")}</Link>
          {" · "}
          <Link to="/australia" className="font-semibold underline underline-offset-4">Australia</Link>
          {" · "}
          <Link to="/new-zealand" className="font-semibold underline underline-offset-4">{tr("New Zealand", "Нова Зеландия")}</Link>
        </p>
      </div>
    </section>
  );
};
export default AudienceHero;
