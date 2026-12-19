// When to show the yellow "not verified" banner and the 1 January amounts-year banner.
import type { CountryConfig } from "./types";
import { daysBetween, parseISO, todayISO } from "./dates";

export const STALE_AFTER_DAYS = 120;
export type StaleReason = "unverified" | "never_checked" | "stale";

export function rulesBanner(c: CountryConfig, today: string = todayISO()): { show: boolean; reasons: StaleReason[]; daysOld: number | null } {
  const reasons: StaleReason[] = [];
  if (!c.verified) reasons.push("unverified");
  const age = c.lastVerified ? daysBetween(c.lastVerified, today) : null;
  if (!c.lastVerified) reasons.push("never_checked");
  else if (age === null || age > STALE_AFTER_DAYS) reasons.push("stale");
  return { show: reasons.length > 0, reasons, daysOld: age };
}

/** On and after 1 January of the year after the amounts year, the amounts may have changed. Returns that year, else null. */
export function amountsYearBanner(c: CountryConfig, today: string = todayISO()): number | null {
  const y = c.monthlyAmountRules.amountsYear;
  const t = parseISO(today);
  if (y == null || !t) return null;
  return t.y > y ? t.y : null;
}
