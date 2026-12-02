// Always-one-tap conversion: appears after the visitor scrolls past the hero, hides while the vacancy form itself is on screen.
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { track } from "@/lib/track";

const NzStickyCta = ({ onClick }: { onClick: () => void }) => {
  const [pastHero, setPastHero] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 500);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    const el = document.getElementById("vacancy");
    const io = el ? new IntersectionObserver(([e]) => setFormVisible(e.isIntersecting), { threshold: 0.2 }) : null;
    if (el && io) io.observe(el);
    return () => { window.removeEventListener("scroll", onScroll); io?.disconnect(); };
  }, []);
  if (!pastHero || formVisible) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-accent bg-background/95 p-3 shadow-lg backdrop-blur print:hidden md:inset-x-auto md:bottom-6 md:right-6 md:rounded-lg md:border-2">
      <button type="button" onClick={() => { track("nz_sticky_cta_click"); onClick(); }}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/90 md:w-auto">
        Need staff? Submit a vacancy <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
};
export default NzStickyCta;
