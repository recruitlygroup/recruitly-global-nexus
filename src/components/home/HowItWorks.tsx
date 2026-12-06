// "How it works": one short process per audience, as tabs. Steps mirror the real flow on the audience pages; no timelines or promises.
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTr } from "@/i18n/useTr";

const HowItWorks = () => {
  const { tr } = useTr();
  const flows = [
    { id: "employers", label: tr("Employers", "Работодатели"), to: "/employers/how-we-work", cta: tr("See the full hiring process", "Вижте целия процес"), steps: [
      [tr("Share your requirements", "Споделете изискванията"), tr("Roles, numbers, location and start date.", "Позиции, брой, място и начална дата.")],
      [tr("We source and screen", "Търсим и подбираме"), tr("Candidates are checked against your criteria.", "Кандидатите се проверяват спрямо вашите критерии.")],
      [tr("You interview and select", "Вие интервюирате и избирате"), tr("You decide who joins your team.", "Вие решавате кой се присъединява към екипа.")],
      [tr("We support the paperwork", "Съдействаме с документите"), tr("Document attestation, permits and travel preparation.", "Заверка на документи, разрешителни и подготовка за пътуване.")],
    ] },
    { id: "students", label: tr("Students", "Студенти"), to: "/student-recruitment", cta: tr("Explore study destinations", "Разгледайте държави"), steps: [
      [tr("Get your free WiseScore", "Вземете безплатен WiseScore"), tr("Answer a few questions about your education and goals.", "Отговорете на няколко въпроса за образованието и целите си.")],
      [tr("Shortlist universities", "Изберете университети"), tr("Compare programmes, deadlines and scholarships.", "Сравнете програми, срокове и стипендии.")],
      [tr("Prepare documents and apply", "Подгответе документите и кандидатствайте"), tr("Including legalization and admission forms.", "Включително легализация и формуляри за прием.")],
      [tr("Visa and departure", "Виза и заминаване"), tr("Guidance through visa steps and pre-departure.", "Насоки за визовите стъпки и подготовката преди заминаване.")],
    ] },
    { id: "job-seekers", label: tr("Job seekers", "Търсещи работа"), to: "/job-seekers/how-to-apply", cta: tr("How to apply", "Как да кандидатствате"), steps: [
      [tr("Browse verified jobs", "Разгледайте проверени обяви"), tr("Filter by country, category and salary.", "Филтрирайте по държава, категория и заплата.")],
      [tr("Apply", "Кандидатствайте"), tr("Through WhatsApp or the online form. No fee.", "През WhatsApp или онлайн формуляр. Без такса.")],
      [tr("Interview and document check", "Интервю и проверка на документи"), tr("We confirm your qualifications and papers.", "Потвърждаваме квалификацията и документите ви.")],
      [tr("Visa and departure", "Виза и заминаване"), tr("Support with the process before you travel.", "Съдействие в процеса преди пътуването.")],
    ] },
  ];
  return (
    <section aria-labelledby="how-it-works" className="bg-white">
      <div className="page-container py-14 md:py-20">
        <h2 id="how-it-works" className="text-center text-ink">{tr("How it works", "Как работи")}</h2>
        <Tabs defaultValue="employers" className="mt-8">
          <TabsList className="mx-auto flex w-fit flex-wrap">
            {flows.map((f) => <TabsTrigger key={f.id} value={f.id}>{f.label}</TabsTrigger>)}
          </TabsList>
          {flows.map((f) => (
            <TabsContent key={f.id} value={f.id} className="mt-8">
              <ol className="grid gap-6 md:grid-cols-4">
                {f.steps.map(([title, body], i) => (
                  <li key={title} className="border-t-2 border-ink pt-4">
                    <span className="text-sm font-bold text-primary">{i + 1}</span>
                    <h3 className="mt-1 text-lg text-ink">{title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{body}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-center"><Link to={f.to} className="font-semibold text-primary underline-offset-4 hover:underline">{f.cta} →</Link></p>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
};
export default HowItWorks;
