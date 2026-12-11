// Bulgarian lives under /bg/<path>; English keeps the plain path. Only paths listed in bg-routes.json have a real
// Bulgarian page (translated copy + head); every other /bg/... URL points its canonical at the English page.
import bgRoutes from "@/config/bg-routes.json";
import { BG_BLOG_SLUGS } from "@/lib/blog-bg";

export const SITE_URL = "https://www.recruitlygroup.com";
const BG_SET = new Set<string>(bgRoutes as string[]);
// Private / app areas never get a /bg URL.
const NO_PREFIX = /^\/(admin|auth|login|dashboard|student-dashboard|profile|settings|reset-password|blog\/login)/;

export const isBgPath = (p: string) => p === "/bg" || p.startsWith("/bg/");
export const stripBg = (p: string) => (isBgPath(p) ? p.slice(3) || "/" : p);
export const addBg = (p: string) => (p === "/" ? "/bg" : `/bg${p}`);
export const normalise = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
export const canHavePrefix = (p: string) => !NO_PREFIX.test(stripBg(p));
export const hasBgVersion = (p: string) => {
  const base = normalise(stripBg(p));
  if (BG_SET.has(base)) return true;
  const m = base.match(/^\/blog\/([a-z0-9-]+)$/);
  return !!m && BG_BLOG_SLUGS.has(m[1]);
};

/** Canonical for the page being viewed: self for translated Bulgarian pages, the English page otherwise. */
export const localizeCanonical = (url: string, pathname: string): string => {
  if (!isBgPath(pathname)) return url;
  const path = url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) || "/" : null;
  if (path === null) return url;
  const base = normalise(stripBg(path));
  return `${SITE_URL}${hasBgVersion(base) ? addBg(base) : base}`.replace(/\/$/, "") || SITE_URL;
};
