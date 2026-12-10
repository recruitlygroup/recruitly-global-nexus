import { useEffect, type ReactNode } from "react";
import { Routes, useLocation, useNavigate } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { SITE_URL, addBg, canHavePrefix, hasBgVersion, isBgPath, normalise, stripBg } from "@/lib/langPath";

/** Matches routes against the path without the /bg prefix, so every page exists in both languages. */
export function LocalizedRoutes({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const location = isBgPath(loc.pathname) ? { ...loc, pathname: stripBg(loc.pathname) } : loc;
  return <Routes location={location}>{children}</Routes>;
}

/** Keeps the URL and the chosen language in step (/bg/... <-> Bulgarian) and publishes hreflang for translated pages. */
export function LangUrlSync() {
  const { lang } = useI18n();
  const loc = useLocation();
  const navigate = useNavigate();
  const bgUrl = isBgPath(loc.pathname);

  useEffect(() => {
    if (!canHavePrefix(loc.pathname)) return;
    const tail = `${loc.search}${loc.hash}`;
    if (lang === "bg" && !bgUrl) navigate(`${addBg(loc.pathname)}${tail}`, { replace: true });
    else if (lang === "en" && bgUrl) navigate(`${stripBg(loc.pathname)}${tail}`, { replace: true });
  }, [lang, bgUrl, loc.pathname, loc.search, loc.hash, navigate]);

  useEffect(() => {
    document.querySelectorAll("link[data-hreflang]").forEach((n) => n.remove());
    const base = normalise(stripBg(loc.pathname));
    if (!hasBgVersion(base)) return;
    const en = `${SITE_URL}${base === "/" ? "" : base}` || SITE_URL;
    const bg = `${SITE_URL}${addBg(base)}`;
    for (const [l, href] of [["en", en], ["bg", bg], ["x-default", en]] as const) {
      const el = document.createElement("link");
      el.rel = "alternate"; el.hreflang = l; el.href = href; el.dataset.hreflang = "1";
      document.head.appendChild(el);
    }
  }, [loc.pathname]);

  return null;
}
