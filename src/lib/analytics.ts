// Google Analytics 4 (gtag.js). Nothing is loaded or sent until the visitor chooses "Accept all", and never on admin,
// login or private token pages. NEVER put names, phone numbers, emails, message text or document details in an event.
import { stripBg, isBgPath } from "@/lib/langPath";

export const GA_ID = "G-RH1Y6GB7BM";

// Keep in step with the same pattern in index.html.
const PRIVATE = /^\/(admin-recruitly-secure|blog\/login|auth|dashboard|candidate-dashboard|profile-settings|recruiter-dashboard|partner-dashboard|employer|review-opportunity|confirm-email)(\/|$)/i;
const KEEP_PARAMS = /^(utm_[a-z]+|gclid|gbraid|wbraid)$/;

type W = Window & { dataLayer?: unknown[]; __loadGtm?: () => void; [k: `ga-disable-${string}`]: boolean };
const w = () => window as unknown as W;

export const isPrivatePath = (path: string) => PRIVATE.test(isBgPath(path) ? stripBg(path) : path);

const consented = () => { try { return localStorage.getItem("recruitly.cookie-consent") === "all"; } catch { return sessionConsent; } };
let sessionConsent = false;
let loaded = false;
let lastPage = "";

// gtag.js only reads real `arguments` objects from the dataLayer, not arrays.
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (w().dataLayer = w().dataLayer || []).push(arguments);
}

/** Origin + path, keeping only campaign parameters. Tokens, tracking codes, searches and #fragments are dropped. */
export function cleanUrl(href: string): string {
  const u = new URL(href, window.location.origin);
  const keep = new URLSearchParams();
  u.searchParams.forEach((v, k) => { if (KEEP_PARAMS.test(k) && !v.includes("@")) keep.append(k, v); });
  const q = keep.toString();
  return `${u.origin}${u.pathname}${q ? `?${q}` : ""}`;
}

/** True when this page may be tracked; also loads the tag the first time it may. */
function ready(): boolean {
  const allowed = consented() && !isPrivatePath(window.location.pathname);
  w()[`ga-disable-${GA_ID}`] = !allowed; // Google's own off switch, so automatic hits stop too
  if (!allowed) return false;
  if (!loaded) {
    loaded = true;
    w().__loadGtm?.();
    gtag("js", new Date());
    gtag("config", GA_ID, { send_page_view: false, page_location: cleanUrl(window.location.href) });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  }
  return true;
}

/** One page_view per page. Repeated calls for the same page are ignored. */
export function trackPageView() {
  try {
    if (!ready()) { lastPage = ""; return; }
    const page = cleanUrl(window.location.href);
    if (page === lastPage) return;
    let referrer = lastPage;
    if (!referrer && document.referrer) {
      const r = new URL(document.referrer);
      referrer = r.origin === window.location.origin && isPrivatePath(r.pathname) ? r.origin : cleanUrl(r.href);
    }
    lastPage = page;
    gtag("set", { page_location: page, page_referrer: referrer });
    gtag("event", "page_view", { send_to: GA_ID, page_location: page, page_referrer: referrer, page_title: document.title });
  } catch { /* analytics must never break the page */ }
}

function send(event: string, params: Record<string, string> = {}) {
  try {
    if (!ready()) return;
    gtag("event", event, { send_to: GA_ID, page_path: window.location.pathname, page_location: cleanUrl(window.location.href), ...params });
  } catch { /* analytics must never break the page */ }
}

export const trackWhatsApp = () => send("whatsapp_click");
export const trackPhone = () => send("phone_click");
/** A form that was accepted. `formName` is a fixed label written in the code, never something the visitor typed. */
export const trackLead = (formName: string) => send("generate_lead", { form_name: formName });

/** Deletes the Google Analytics cookies when someone withdraws consent. */
function removeGaCookies() {
  const parts = window.location.hostname.split(".");
  const domains = ["", ...parts.slice(0, -1).map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^_ga(_|$)/.test(n))
    .forEach((n) => domains.forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/${d}`; }));
}

export function setAnalyticsConsent(granted: boolean) {
  sessionConsent = granted;
  if (granted) trackPageView();
  else { w()[`ga-disable-${GA_ID}`] = true; lastPage = ""; removeGaCookies(); }
}

/** Counts taps on WhatsApp chat links and phone links anywhere on the site. The link itself is never sent. */
export function watchContactLinks(): () => void {
  const onClick = (e: MouseEvent) => {
    const href = (e.target as Element | null)?.closest?.("a[href]")?.getAttribute("href") ?? "";
    if (/^tel:/i.test(href)) trackPhone();
    else if (/^(https?:\/\/(wa\.me\/\+?\d|api\.whatsapp\.com\/send\/?\?(.*&)?phone=)|whatsapp:\/\/send\?(.*&)?phone=)/i.test(href)) trackWhatsApp();
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
