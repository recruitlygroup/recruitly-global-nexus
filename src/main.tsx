import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import AppErrorBoundary from "./components/AppErrorBoundary";
import "./index.css";

// After a deploy, a phone that kept the old page may ask for a script file that no longer exists. Reload once to pick up the new build.
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  try {
    if (sessionStorage.getItem("chunk-reload") === "1") return;
    sessionStorage.setItem("chunk-reload", "1");
  } catch { /* storage blocked: still try the reload below */ }
  window.location.reload();
});
window.addEventListener("load", () => { try { setTimeout(() => sessionStorage.removeItem("chunk-reload"), 10000); } catch { /* ignore */ } });

createRoot(document.getElementById("root")!).render(<AppErrorBoundary><App /></AppErrorBoundary>);
