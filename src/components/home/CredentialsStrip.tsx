// Slim trust strip directly under the hero: only facts the company can stand behind.
// Add the company registration number in SITE.registrationNo (src/config/site.ts) and it appears here automatically.
import { Link } from "react-router-dom";
import { BadgeCheck, MapPin, Wallet } from "lucide-react";
import { SITE } from "@/config/site";
import { useTr } from "@/i18n/useTr";

const CredentialsStrip = () => {
  const { tr } = useTr();
  const reg = (SITE as { registrationNo?: string }).registrationNo;
  const items = [
    { icon: BadgeCheck, text: tr(`Registered recruitment agency, Sofia, Bulgaria${reg ? ` (company no. ${reg})` : ""}`, `Регистрирана агенция за подбор, София, България${reg ? ` (ЕИК ${reg})` : ""}`) },
    { icon: MapPin, text: tr("Offices in Sofia and Kathmandu (Baneshwor)", "Офиси в София и Катманду (Банешвор)") },
    { icon: Wallet, text: tr("Placement is free for workers", "Подборът е безплатен за работниците") },
  ];
  return (
    <section aria-label={tr("Credentials", "Удостоверения")} className="border-b border-border bg-card">
      <div className="page-container flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between">
        <ul className="grid gap-3 md:grid-cols-3 md:gap-8">
          {items.map((i) => (
            <li key={i.text} className="flex items-start gap-2.5 text-sm text-ink"><i.icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" aria-hidden /><span>{i.text}</span></li>
          ))}
        </ul>
        <Link to="/security-and-scams" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">{tr("How to verify us", "Как да ни проверите")}</Link>
      </div>
    </section>
  );
};
export default CredentialsStrip;
