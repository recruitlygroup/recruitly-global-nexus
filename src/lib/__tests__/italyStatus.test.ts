// Run: npx tsx src/lib/__tests__/italyStatus.test.ts
import { dateStatus as s, daysBetween } from "../italyStatus";
let fail = 0;
const eq = (n: string, g: unknown, w: unknown) => { const ok = JSON.stringify(g) === JSON.stringify(w); if (!ok) fail++; console.log(ok ? "PASS" : "FAIL", n, ok ? "" : `got ${JSON.stringify(g)} want ${JSON.stringify(w)}`); };
const at = (d: string) => new Date(`${d}T12:00:00Z`);
eq("closed after deadline", s({ opens: "2026-06-10", deadline: "2026-07-22" }, at("2026-12-04")).status, "closed");
eq("workbook said 'Open' but deadline passed -> closed", s({ opens: "2026-06-01", deadline: "2026-08-05" }, at("2026-12-04")).status, "closed");
eq("upcoming before opens", s({ opens: "2026-12-10", deadline: "2027-03-01" }, at("2026-12-04")).status, "upcoming");
eq("open in window", s({ opens: "2026-09-15", deadline: "2027-03-01" }, at("2026-12-04")).status, "open");
eq("closing soon within 14 days", s({ opens: "2026-09-15", deadline: "2026-12-15" }, at("2026-12-04")).status, "closing-soon");
eq("deadline day itself still open", s({ opens: "2026-09-15", deadline: "2026-12-04" }, at("2026-12-04")).status, "closing-soon");
eq("day after deadline closed", s({ opens: "2026-09-15", deadline: "2026-12-03" }, at("2026-12-04")).status, "closed");
eq("deadline only, future", s({ deadline: "2027-03-01" }, at("2026-12-04")).status, "deadline-set");
eq("text-only dates -> not announced", s({ opensText: "Mid Dec 2026 (Expected)" }, at("2026-12-04")).status, "not-announced");
eq("Italy time boundary", s({ opens: "2026-09-15", deadline: "2026-12-04" }, new Date("2026-12-04T23:30:00Z")).status, "closed");
eq("daysBetween", daysBetween("2026-12-04", "2026-12-25"), 21);
console.log(fail ? `\n${fail} FAILED` : "\nall passed"); process.exit(fail ? 1 : 0);
