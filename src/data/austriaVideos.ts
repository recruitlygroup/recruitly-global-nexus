// "Study in Austria" YouTube series, in episode order (episode number = position). Add new episodes at the end.
// Shown on /student-recruitment/austria and listed as VideoObject JSON-LD by scripts/prerender-content.mjs.
export const AUSTRIA_VIDEOS: { id: string; title: string }[] = [
  { id: "MhF4v1OIlfk", title: "Zero tuition" },
  { id: "AFbQA9ge1bw", title: "5 application steps" },
  { id: "LSIqvLrnM84", title: "Proof of funds" },
  { id: "apH0D--d4qo", title: "Document legalisation" },
  { id: "PZiCM4QH9Do", title: "Student visa and residence permit" },
  { id: "NVxdWENFtMU", title: "Language requirements" },
  { id: "x1BMXBLpIKc", title: "Work while studying" },
  { id: "jB9jxnu9qDM", title: "Accommodation and arrival" },
  { id: "arou_kwLSEc", title: "Health insurance" },
  { id: "a4oDu9RqTJg", title: "Staying after graduation (Red-White-Red Card)" },
];

/** Roadmap step id → video shown inside that step. */
export const AUSTRIA_STEP_VIDEOS: Record<string, string> = {
  finance: "LSIqvLrnM84",
  legalization: "apH0D--d4qo",
  visa: "PZiCM4QH9Do",
};
