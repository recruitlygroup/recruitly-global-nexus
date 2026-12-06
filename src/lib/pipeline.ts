// Application pipeline stages. Values are the existing job_applications.status strings (no DB migration of data).
export type Stage = "pending" | "screened" | "interview_scheduled" | "shortlisted" | "selected" | "documents" | "visa" | "placed";
export type Terminal = "rejected" | "withdrawn";

export const STAGES: { key: Stage; label: string; hint: string }[] = [
  { key: "pending", label: "Applied", hint: "We received your application." },
  { key: "screened", label: "Screened", hint: "Your profile and documents were reviewed." },
  { key: "interview_scheduled", label: "Interview", hint: "Interview with Recruitly or the employer." },
  { key: "shortlisted", label: "Shortlisted", hint: "Shortlisted for the employer." },
  { key: "selected", label: "Selected", hint: "The employer selected you." },
  { key: "documents", label: "Documents", hint: "Preparing documents, medical and police certificate." },
  { key: "visa", label: "Visa", hint: "Permit and visa process." },
  { key: "placed", label: "Deployed", hint: "Travel and start of work." },
];
export const TERMINALS: { key: Terminal; label: string }[] = [
  { key: "rejected", label: "Not selected" },
  { key: "withdrawn", label: "Withdrawn" },
];
/** Older rows may still use pcc_applied; it means the documents stage. */
export const normalizeStage = (s: string) => (s === "pcc_applied" ? "documents" : s);
export const ALL_STATUSES = [...STAGES.map((s) => s.key as string), ...TERMINALS.map((t) => t.key as string)];
export const stageLabel = (s: string) => [...STAGES, ...TERMINALS].find((x) => x.key === normalizeStage(s))?.label ?? s;
export const stageIndex = (s: string) => STAGES.findIndex((x) => x.key === normalizeStage(s));
export const isTerminal = (s: string) => TERMINALS.some((t) => t.key === s);

/** 8 characters without look-alikes (0/O, 1/I). */
export function newTrackingCode(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))) {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(random(8), (b) => A[b % A.length]).join("");
}
