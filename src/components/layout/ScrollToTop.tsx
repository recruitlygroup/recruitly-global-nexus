import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// A new page opens at the top; Back/Forward keeps the browser's own scroll position; /page#section scrolls to that section.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  useEffect(() => {
    if (navType === "POP") return;
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, navType]);
  return null;
}
