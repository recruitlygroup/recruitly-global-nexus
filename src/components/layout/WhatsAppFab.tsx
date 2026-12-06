// Persistent "Chat on WhatsApp" button on every public page. Opens a chat with a pre-filled message that matches the
// section the visitor is in (student / employer / intern / general), so the team knows the context from the first message.
// The number comes from SITE.whatsappUrl: change it there and every button updates.
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { SITE } from "@/config/site";
import { audienceFromPath } from "@/config/nav";
import { track } from "@/lib/track";
import { useI18n } from "@/i18n/I18nProvider";

const MESSAGES = {
  student: "Hi Recruitly, I'm a student and I'd like advice on studying abroad.",
  manpower: "Hi Recruitly, I'm an employer and I'd like to hire staff.",
  intern: "Hi Recruitly, I'm interested in an international internship.",
  general: "Hi Recruitly, I'd like to ask about your services.",
} as const;

const WhatsAppFab = () => {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const { active } = audienceFromPath(pathname);
  const key = active ?? "general";
  const href = `${SITE.whatsappUrl}?text=${encodeURIComponent(MESSAGES[key])}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { source: "floating_button", audience: key, path: pathname })}
      aria-label={t("wa.label")}
      className="group fixed bottom-[5.25rem] right-3 z-[45] flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-3 text-white shadow-lg transition hover:bg-[#1ebe5b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E] lg:bottom-5 lg:right-5"
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
      <span className="hidden text-sm font-semibold sm:inline">{t("wa.label")}</span>
    </a>
  );
};

export default WhatsAppFab;
