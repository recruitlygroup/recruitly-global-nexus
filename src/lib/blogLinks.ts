// Contextual internal links for blog posts: which service page / tool is the natural next step, and which posts are related.
// Pure functions (no React) so they are unit-tested and reusable by the prerender step later.

export interface NextStep { heading: string; body: string; primary: { label: string; to: string }; secondary: { label: string; to: string } }

const EMPLOYER_CAT = /employer|hiring|workforce|industrial|construction|transport|support services|hospitality|healthcare recruitment|compliance/i;
const EMPLOYER_TITLE = /\b(employers?|hire|hiring)\b/i;
const COUNTRY_HUBS: [RegExp, string, string][] = [
  [/slovakia/i, "/student-recruitment/slovakia", "Study in Slovakia guide"],
  [/slovenia/i, "/student-recruitment/slovenia", "Study in Slovenia guide"],
  [/austria/i, "/student-recruitment/austria", "Study in Austria guide"],
  [/lithuania/i, "/student-recruitment/lithuania", "Study in Lithuania guide"],
];

export function nextStepFor(post: { title: string; tags?: string[] }): NextStep {
  const tags = post.tags ?? [];
  const category = tags[0] ?? "";
  const hay = `${post.title} ${tags.join(" ")}`;

  if (EMPLOYER_CAT.test(category) || (EMPLOYER_TITLE.test(post.title) && !/study|student|university/i.test(post.title))) {
    if (/australia/i.test(hay)) return { heading: "Hiring for Australia?", body: "See how we source and prepare skilled workers for Australian employers.", primary: { label: "Request talent", to: "/employers/request-talent" }, secondary: { label: "Australia hiring hub", to: "/australia" } };
    if (/new zealand/i.test(hay)) return { heading: "Hiring for New Zealand?", body: "See how we source workers for New Zealand employers.", primary: { label: "Request talent", to: "/employers/request-talent" }, secondary: { label: "New Zealand hiring hub", to: "/new-zealand" } };
    return { heading: "Need to hire?", body: "Tell us the roles, numbers and timeline. We will come back with a clear plan.", primary: { label: "Request talent", to: "/employers/request-talent" }, secondary: { label: "How hiring works", to: "/employers/how-we-work" } };
  }
  if (/italy|italian/i.test(hay)) return { heading: "Applying to Italy?", body: "Check which university calls are open and when regional scholarships close.", primary: { label: "See Italy deadlines", to: "/study-in-italy/deadlines" }, secondary: { label: "Check my WiseScore", to: "/wisescore" } };
  if (/\bcee\b|mbbs|bds|india/i.test(hay)) return { heading: "Planning CEE or study in India?", body: "Use the CEE rank and admission predictor to see likely colleges.", primary: { label: "Try the CEE predictor", to: "/student-recruitment/india" }, secondary: { label: "Check my WiseScore", to: "/wisescore" } };
  for (const [re, to, label] of COUNTRY_HUBS) if (re.test(hay)) return { heading: "Thinking about this country?", body: "Follow the step-by-step roadmap and check your profile.", primary: { label, to }, secondary: { label: "Check my WiseScore", to: "/wisescore" } };
  if (/student|study|nursing|university|scholarship|visa|apostille|ausbildung/i.test(hay)) return { heading: "Not sure where you stand?", body: "Take the free WiseScore check to see which programmes fit your profile.", primary: { label: "Check my WiseScore", to: "/wisescore" }, secondary: { label: "Explore study destinations", to: "/student-recruitment" } };
  return { heading: "Questions about this topic?", body: "Talk to our team. We reply on WhatsApp and email.", primary: { label: "Talk to us", to: "/contact" }, secondary: { label: "Browse more articles", to: "/blog" } };
}

// A shared destination is the strongest topic signal (a Romania guide should link to other Romania posts first).
const PLACES = ["romania", "slovenia", "maldives", "mauritius", "turkey", "ireland", "germany", "slovakia", "italy", "austria", "lithuania", "georgia", "philippines", "australia", "new zealand", "bulgaria", "poland", "india", "croatia", "cyprus", "greece"];
const placesIn = (title: string) => PLACES.filter((p) => new RegExp(`\\b${p}\\b`, "i").test(title));

interface Cand { id: string; title: string; tags?: string[] }
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !["with", "from", "your", "that", "this", "what", "guide", "2026", "2027"].includes(w));

/** Same category beats shared tags beats shared title words. Never returns the current post; deterministic order. */
export function relatedPosts<T extends Cand>(current: Cand, all: T[], n = 3): T[] {
  const cTags = new Set((current.tags ?? []).map((t) => t.toLowerCase()));
  const cCat = current.tags?.[0]?.toLowerCase();
  const cWords = new Set(words(current.title));
  const cPlaces = new Set(placesIn(current.title));
  // Rare title words (a country, a university) identify the topic; common ones ("workers", "hire") are ignored.
  const df = new Map<string, number>();
  for (const p of all) for (const w of new Set(words(p.title))) df.set(w, (df.get(w) ?? 0) + 1);
  const tdf = new Map<string, number>();
  for (const p of all) for (const t of new Set((p.tags ?? []).map((x) => x.toLowerCase()))) tdf.set(t, (tdf.get(t) ?? 0) + 1);
  const tagWeight = (t: string) => ((tdf.get(t) ?? 0) / Math.max(1, all.length) < 0.1 ? 3 : 0);
  const weight = (w: string) => ((df.get(w) ?? 0) / Math.max(1, all.length) < 0.1 ? 1 : 0); // template words are a weak signal; destinations and tags decide
  return all
    .filter((p) => p.id !== current.id)
    .map((p) => {
      let score = 0;
      for (const pl of placesIn(p.title)) if (cPlaces.has(pl)) score += 25;
      if (cCat && p.tags?.[0]?.toLowerCase() === cCat) score += 4;
      for (const t of new Set((p.tags ?? []).map((x) => x.toLowerCase()))) if (cTags.has(t)) score += tagWeight(t);
      for (const w of new Set(words(p.title))) if (cWords.has(w)) score += weight(w);
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.p.title.localeCompare(b.p.title))
    .slice(0, n)
    .map((x) => x.p);
}
