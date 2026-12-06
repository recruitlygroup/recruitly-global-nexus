// Deadline status is COMPUTED from dates every time it is shown, never stored, so it cannot go stale between deploys.
export type CallStatus = "open" | "closing-soon" | "upcoming" | "closed" | "deadline-set" | "not-announced";

export interface DateFields { opens?: string | null; deadline?: string | null; opensText?: string | null; deadlineText?: string | null }

/** Today's date (YYYY-MM-DD) in Italy. Deadlines are Italian and normally end at midnight there. */
export const todayInItaly = (now: Date = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(now);

const dayNumber = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
export const daysBetween = (fromIso: string, toIso: string) => dayNumber(toIso) - dayNumber(fromIso);

export interface StatusResult { status: CallStatus; daysToDeadline: number | null; daysToOpen: number | null }

export function dateStatus(d: DateFields, now: Date = new Date()): StatusResult {
  const today = todayInItaly(now);
  const toDeadline = d.deadline ? daysBetween(today, d.deadline) : null;
  const toOpen = d.opens ? daysBetween(today, d.opens) : null;
  let status: CallStatus;
  if (toDeadline !== null && toDeadline < 0) status = "closed";
  else if (toOpen !== null && toOpen > 0) status = "upcoming";
  else if (toDeadline !== null) status = d.opens ? (toDeadline <= 14 ? "closing-soon" : "open") : "deadline-set";
  else if (toOpen !== null) status = "open";
  else status = "not-announced";
  return { status, daysToDeadline: toDeadline, daysToOpen: toOpen };
}

export const STATUS_LABEL: Record<CallStatus, string> = {
  open: "Open", "closing-soon": "Closing soon", upcoming: "Opens soon", closed: "Closed", "deadline-set": "Deadline set", "not-announced": "Not announced yet",
};
/** Sort order on the deadline pages: act-now first, then what is coming, then unknown, then closed. */
export const STATUS_ORDER: Record<CallStatus, number> = { "closing-soon": 0, open: 1, "deadline-set": 2, upcoming: 3, "not-announced": 4, closed: 5 };

export const fmtDate = (iso?: string | null) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)) : null);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtApprox = (ym?: string | null) => (ym ? `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}` : null);
