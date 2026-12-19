// Small date helpers on ISO date strings (YYYY-MM-DD). All arithmetic is in UTC so the result never depends on the visitor's timezone.
export const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseISO(s: string | null | undefined): { y: number; m: number; d: number } | null {
  if (!s || !ISO_RE.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null; // rejects 2026-02-31
  return { y, m, d };
}

export const toISO = (y: number, m: number, d: number) => `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export const todayISO = (now = new Date()) => toISO(now.getFullYear(), now.getMonth() + 1, now.getDate());

/** Whole years completed on `ref` by someone born on `birth`. The birthday itself counts as the new age. */
export function ageOn(birth: string, ref: string): number | null {
  const b = parseISO(birth); const r = parseISO(ref);
  if (!b || !r) return null;
  let age = r.y - b.y;
  if (r.m < b.m || (r.m === b.m && r.d < b.d)) age -= 1;
  return age;
}

/** Subtract whole months; the day is clamped to the end of the shorter month (31 Mar minus 1 month = 28/29 Feb). */
export function minusMonths(iso: string, months: number): string | null {
  const p = parseISO(iso);
  if (!p) return null;
  const total = p.y * 12 + (p.m - 1) - months;
  const y = Math.floor(total / 12); const m = (total % 12 + 12) % 12 + 1;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return toISO(y, m, Math.min(p.d, last));
}

/** Days from a to b (positive when b is later). */
export function daysBetween(a: string, b: string): number | null {
  const pa = parseISO(a); const pb = parseISO(b);
  if (!pa || !pb) return null;
  return Math.round((Date.UTC(pb.y, pb.m - 1, pb.d) - Date.UTC(pa.y, pa.m - 1, pa.d)) / 86_400_000);
}
