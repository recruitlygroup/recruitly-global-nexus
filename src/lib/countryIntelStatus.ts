import type { IntakeWindow } from "@/data/countryIntel/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const mdText = (md: string | null) => { if (!md) return ""; const [m, d] = md.split("-").map(Number); return `${d} ${MONTHS[m - 1]}`; };
const at = (y: number, md: string) => { const [m, d] = md.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 23, 59, 59)); };
const DAY = 86_400_000;

export interface IntakeStatus { status: "open" | "closing-soon" | "upcoming" | "closed" | "rolling" | "unknown"; label: string; deadline: Date | null }

/** Status of a recurring intake relative to `now`: the next deadline is the first one that has not passed. */
export const intakeStatus = (w: IntakeWindow, now: Date): IntakeStatus => {
  if (w.kind === "rolling" || (!w.deadline && !w.deadlineDate)) return { status: "rolling", label: "Rolling: no fixed deadline", deadline: null };
  const long = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  if (w.deadlineDate) {
    const dl = new Date(`${w.deadlineDate}T23:59:59Z`); const days = Math.ceil((dl.getTime() - now.getTime()) / DAY);
    if (days < 0) return { status: "closed", label: `Closed ${long(dl)}`, deadline: dl };
    if (!w.opensDate && days > 30) return { status: "upcoming", label: `Deadline: ${long(dl)}`, deadline: dl };
    if (w.opensDate && now < new Date(`${w.opensDate}T00:00:00Z`)) return { status: "upcoming", label: `Opens ${long(new Date(`${w.opensDate}T00:00:00Z`))}`, deadline: dl };
    if (days <= 30) return { status: "closing-soon", label: `Closing soon: ${long(dl)} (${days} day${days === 1 ? "" : "s"} left)`, deadline: dl };
    return { status: "open", label: `Open until ${long(dl)}`, deadline: dl };
  }
  const y = now.getUTCFullYear();
  let dl = at(y, w.deadline!); if (dl < now) dl = at(y + 1, w.deadline!);
  const days = Math.ceil((dl.getTime() - now.getTime()) / DAY);
  const fmt = dl.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  if (w.opens) {
    let op = at(dl.getUTCFullYear(), w.opens); if (op > dl) op = at(dl.getUTCFullYear() - 1, w.opens);
    if (now < op) return { status: "upcoming", label: `Opens ${op.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}`, deadline: dl };
  }
  if (!w.opens && days > 30) return { status: "upcoming", label: `Deadline: ${fmt}`, deadline: dl };
  if (days <= 30) return { status: "closing-soon", label: `Closing soon: ${fmt} (${days} day${days === 1 ? "" : "s"} left)`, deadline: dl };
  return { status: "open", label: `Open until ${fmt}`, deadline: dl };
};
export const BADGE: Record<IntakeStatus["status"], string> = {
  "open": "bg-emerald-100 text-emerald-900", "closing-soon": "bg-amber-100 text-amber-900",
  "upcoming": "bg-sky-100 text-sky-900", "closed": "bg-slate-200 text-slate-600", "rolling": "bg-slate-100 text-slate-800", "unknown": "bg-slate-100 text-slate-800",
};

const isoText = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** Human text for the dates a university published for an intake. */
export const whenText = (w: IntakeWindow): string => {
  const base = w.deadlineDate
    ? (w.opensDate ? `${isoText(w.opensDate)} to ${isoText(w.deadlineDate)}` : `Deadline ${isoText(w.deadlineDate)}`)
    : w.kind === "window" ? `${mdText(w.opens)} to ${mdText(w.deadline)}` : w.kind === "deadline" ? `Deadline ${mdText(w.deadline)}` : "No fixed date";
  return w.exam ? `${base}. Exam: ${w.exam}` : base;
};
export const repeatsText = (w: IntakeWindow) => (w.deadlineDate ? "Specific intake" : "Repeats each year");
