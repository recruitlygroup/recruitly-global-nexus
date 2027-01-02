// "Study in Austria" YouTube series, in episode order (episode number = position). Add new episodes at the end.
// Shown on /student-recruitment/austria and listed as VideoObject JSON-LD by scripts/prerender-content.mjs.
export const AUSTRIA_VIDEOS: { id: string; title: string; uploadDate: string }[] = [
  { id: "MhF4v1OIlfk", title: "Zero tuition", uploadDate: "2026-12-07" },
  { id: "AFbQA9ge1bw", title: "5 application steps", uploadDate: "2026-12-13" },
  { id: "LSIqvLrnM84", title: "Proof of funds", uploadDate: "2026-12-19" },
  { id: "apH0D--d4qo", title: "Document legalisation", uploadDate: "2026-12-21" },
  { id: "PZiCM4QH9Do", title: "Student visa and residence permit", uploadDate: "2026-12-25" },
  { id: "NVxdWENFtMU", title: "Language requirements", uploadDate: "2026-12-27" },
  { id: "x1BMXBLpIKc", title: "Work while studying", uploadDate: "2026-12-30" },
  { id: "jB9jxnu9qDM", title: "Accommodation and arrival", uploadDate: "2027-01-02" },
  { id: "arou_kwLSEc", title: "Health insurance", uploadDate: "2027-01-02" },
  { id: "a4oDu9RqTJg", title: "Staying after graduation (Red-White-Red Card)", uploadDate: "2027-01-02" },
];

/** Roadmap step id → video shown inside that step. */
export const AUSTRIA_STEP_VIDEOS: Record<string, string> = {
  finance: "LSIqvLrnM84",
  legalization: "apH0D--d4qo",
  visa: "PZiCM4QH9Do",
};
