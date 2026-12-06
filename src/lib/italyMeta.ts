// Titles/descriptions for the Italy pages. Used by the React pages AND the static prerender so they always match.
export const ITALY_BASE = "/study-in-italy";
export const ITALY_META = {
  hub: { path: ITALY_BASE, title: "Study in Italy: Deadlines, Scholarships & University Guides | Recruitly Group", description: "Live Italy university deadlines and application calls, regional scholarship windows, and a guide to each university, updated as we publish." },
  deadlines: { path: `${ITALY_BASE}/deadlines`, title: "Italy University Deadlines & Application Calls 2027/28 | Recruitly Group", description: "Every Italian university application call in one tracker: opening dates, deadlines, fees and English requirements, with live open or closed status." },
  scholarships: { path: `${ITALY_BASE}/scholarships`, title: "Italy Regional Scholarship (DSU) Deadlines & Documents | Recruitly Group", description: "Regional scholarship bodies by Italian university: application windows, document routes (apostille, translation, self-declaration) and requirements." },
  universities: { path: `${ITALY_BASE}/universities`, title: "Italian Universities: Deadlines, Scholarships & Guides | Recruitly Group", description: "Browse Italian universities with their next application deadline, regional scholarship details and our in-depth university guides." },
};
export const universityMeta = (name: string, slug: string) => ({
  path: `${ITALY_BASE}/universities/${slug}`,
  title: `${name}: Deadlines, Scholarship & Guides | Recruitly Group`,
  description: `${name}: application call dates and deadlines, regional scholarship window and documents, and our latest guides for international students.`,
});
