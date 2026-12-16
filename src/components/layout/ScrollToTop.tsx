import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// A new page opens at the top; Back/Forward keeps the browser's own scroll position; /page#section scrolls to that section.
// Pages load lazily, so a #section target may not exist yet: keep looking for it for a few seconds.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  useEffect(() => {
    const id = hash ? decodeURIComponent(hash.slice(1)) : "";
    if (id) {
      let tries = 0;
      let timer: ReturnType<typeof setTimeout>;
      const seek = () => {
        const el = document.getElementById(id);
        if (el) { el.scrollIntoView(); return; }
        if (++tries < 40) timer = setTimeout(seek, 100);
        else if (navType !== "POP") window.scrollTo(0, 0);
      };
      seek();
      return () => clearTimeout(timer);
    }
    if (navType === "POP") return;
    window.scrollTo(0, 0);
  }, [pathname, hash, navType]);
  return null;
}
