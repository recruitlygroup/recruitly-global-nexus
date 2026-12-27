// Cookie consent: essential-only vs accept-all. Drives Google Consent Mode (analytics_storage) for GTM.
// Defaults are set to "denied" in index.html BEFORE GTM loads, and a stored "all" is re-applied there too.
// The footer's "Cookie settings" button calls openCookieSettings() to reopen this banner.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { setAnalyticsConsent } from "@/lib/analytics";

const KEY = "recruitly.cookie-consent"; // "all" | "essential"
const OPEN_EVENT = "recruitly:open-cookie-settings";

declare global { interface Window { dataLayer?: unknown[]; __loadGtm?: () => void } }

export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));

function gtag(..._args: unknown[]) {
  // GTM needs the real `arguments` object, not an array
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer = window.dataLayer || []).push(arguments);
}

const applyConsent = (choice: "all" | "essential") => {
  gtag("consent", "update", { analytics_storage: choice === "all" ? "granted" : "denied" });
  // Google Analytics and Tag Manager only load once the visitor accepts, so "Essential only" sends nothing to Google.
  setAnalyticsConsent(choice === "all");
};

const CookieConsent = () => {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Show after a short pause so the page is readable first; consent stays "denied" until the visitor chooses.
    let timer: ReturnType<typeof setTimeout> | undefined;
    try { if (!localStorage.getItem(KEY)) timer = setTimeout(() => setOpen(true), 1500); } catch { timer = setTimeout(() => setOpen(true), 1500); }
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => { window.removeEventListener(OPEN_EVENT, reopen); if (timer) clearTimeout(timer); };
  }, []);

  const choose = (choice: "all" | "essential") => {
    try { localStorage.setItem(KEY, choice); } catch { /* ignore */ }
    applyConsent(choice);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="region"
      aria-label={t("cookie.region")}
      className="fixed inset-x-3 bottom-[4.75rem] z-[70] mx-auto max-w-xl rounded-xl border border-border bg-card p-3.5 shadow-popover sm:p-5 animate-fade-in lg:inset-x-auto lg:bottom-5 lg:left-5 lg:mx-0"
    >
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 hidden h-5 w-5 flex-shrink-0 text-accent sm:block" aria-hidden />
        <div>
          <h2 className="hidden text-sm font-bold sm:block sm:text-base">{t("cookie.title")}</h2>
          <p className="text-xs leading-snug line-clamp-3 sm:mt-1 sm:line-clamp-none sm:text-sm sm:leading-relaxed text-muted-foreground">
            {t("cookie.body")}{" "}
            <Link to="/cookies" className="font-medium text-primary underline underline-offset-2">{t("cookie.policy")}</Link>
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:mt-4 sm:flex sm:flex-wrap">
            <Button size="sm" onClick={() => choose("all")}>{t("cookie.accept")}</Button>
            <Button size="sm" variant="secondary" onClick={() => choose("essential")}>{t("cookie.reject")}</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
