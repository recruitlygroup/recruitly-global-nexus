// Catches render and lazy-chunk failures so a broken page shows a recovery screen instead of a blank one.
import { Component, type ErrorInfo, type ReactNode } from "react";

interface State { failed: boolean }

export default class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("AppErrorBoundary:", error, info.componentStack); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="min-h-screen flex items-center justify-center bg-[#0a192f] px-6 text-center text-white">
        <div className="max-w-sm">
          <h1 className="text-xl font-bold">This page did not load</h1>
          <p className="mt-2 text-sm text-white/70">Your connection may have dropped, or the site was just updated. Reload to try again.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-md bg-[#fbbf24] px-5 py-2.5 font-semibold text-[#0a192f]">Reload</button>
        </div>
      </div>
    );
  }
}
