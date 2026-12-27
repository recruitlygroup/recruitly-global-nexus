import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView, watchContactLinks } from "@/lib/analytics";

/** Page views on every route change, plus WhatsApp and phone link taps. */
export default function AnalyticsTracker() {
  const { pathname, search } = useLocation();
  useEffect(() => watchContactLinks(), []);
  // Short wait so redirects and language switches settle (counted once) and the new page has set its title.
  useEffect(() => {
    const t = setTimeout(trackPageView, 600);
    return () => clearTimeout(t);
  }, [pathname, search]);
  return null;
}
