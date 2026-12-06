// Typed access to src/data/italy/generated.json (built by scripts/build-italy-intel.mjs). Static, tiny, no network calls.
import raw from "@/data/italy/generated.json";
import { dateStatus, STATUS_ORDER } from "@/lib/italyStatus";

export interface ItalyGuide { slug: string; title: string; date: string | null; category: string | null }
export interface ItalyUniversity { slug: string; name: string; aliases: string[]; guides: ItalyGuide[] }
export interface ItalyCall {
  id: string; university: string; universitySlug: string; call: string; level: "bachelor" | "master" | "both" | null;
  fee: string | null; english: string | null; opens: string | null; opensText: string | null; opensApprox?: string | null;
  deadline: string | null; deadlineText: string | null; deadlineApprox?: string | null; deadlineNote?: string | null;
  cgpa: string | null; intake: string; note?: string | null; source: "workbook" | "blog"; blogSlug?: string; updatedAt?: string | null;
}
export interface ItalyScholarship {
  id: string; university: string; universitySlug: string; body: string | null; portalListed: boolean; docCategory: string | null; requirements: string[];
  opens: string | null; opensText: string | null; deadline: string | null; deadlineText: string | null; cycle: string; note?: string | null;
  source: "workbook" | "blog"; blogSlug?: string; updatedAt?: string | null;
}
export interface ItalyData { generatedAt: string; universities: ItalyUniversity[]; calls: ItalyCall[]; scholarships: ItalyScholarship[]; warnings: string[] }

export const ITALY = raw as unknown as ItalyData;
export const getUniversity = (slug?: string) => ITALY.universities.find((u) => u.slug === slug);
export const callsFor = (slug: string) => ITALY.calls.filter((c) => c.universitySlug === slug);
export const scholarshipFor = (slug: string) => ITALY.scholarships.find((s) => s.universitySlug === slug);

type Sortable = { opens: string | null; deadline: string | null; deadlineApprox?: string | null; opensApprox?: string | null };
/** Status group first, then the date that matters for that group. */
export function sortCalls<T extends Sortable>(list: T[], now = new Date()): T[] {
  const key = (c: T) => { const s = dateStatus(c, now).status; return [STATUS_ORDER[s], s === "upcoming" ? (c.opens ?? "9") : (c.deadline ?? c.deadlineApprox ?? c.opensApprox ?? "9999")] as const; };
  return [...list].sort((a, b) => { const [ka, da] = key(a), [kb, db] = key(b); return ka - kb || String(da).localeCompare(String(db)); });
}

/** Next live call for a university (for badges on cards). */
export function nextCall(slug: string, now = new Date()): ItalyCall | null {
  const live = callsFor(slug).filter((c) => ["open", "closing-soon", "deadline-set", "upcoming"].includes(dateStatus(c, now).status));
  return sortCalls(live, now)[0] ?? null;
}

// Name matching for other features (e.g. WiseScore results): same normalisation as the build script.
const SYN: Record<string, string> = { padua: "padova", genoa: "genova", florence: "firenze", naples: "napoli", turin: "torino", milan: "milano", rome: "roma", venice: "venezia" };
export const italyKey = (s: string) => {
  const t = s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/\(.*?\)/g, " ")
    .replace(/\bdell['`’]/g, " ").replace(/["'`’]/g, "").replace(/\b(universita|university|univesity|degli|studi|di|del|della|delle|dei|of|the)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
  return t.split(" ").map((w) => SYN[w] ?? w).join(" ");
};
const KEY_INDEX = (() => { const m = new Map<string, string>(); for (const u of ITALY.universities) for (const n of [u.name, ...u.aliases]) m.set(italyKey(n), u.slug); return m; })();
export const findItalyUniversity = (name: string) => getUniversity(KEY_INDEX.get(italyKey(name)));
