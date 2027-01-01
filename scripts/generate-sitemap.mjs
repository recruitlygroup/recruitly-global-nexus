// scripts/generate-sitemap.mjs
//
// Regenerates public/sitemap.xml before every build ("prebuild" in package.json).
//
//  - Static public pages, niche/role pages and blog posts are derived here from
//    the same sources the app uses (published .md posts + staticBlogPosts.ts).
//  - /universities/* and /study-abroad* entries come from the database/Excel
//    import and cannot be rebuilt offline, so they are carried over unchanged
//    from the existing public/sitemap.xml.
//  - Redirecting, "coming soon" (noindex), auth-gated and external URLs are
//    deliberately NOT listed.
//
// Run manually:  node scripts/generate-sitemap.mjs

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fetchAllRows } from "./lib/supabase-rest.mjs";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// Candidate-video trade pages that are marked `indexed: true` in src/data/candidateVideos.ts (a trade with no videos yet is not listed).
function liveCandidateVideoTrades() {
  const src = readFileSync(join(ROOT, "src/data/candidateVideos.ts"), "utf8");
  return src.split(/\n\s*(?:\{\s*)?slug: "/).slice(1).filter((b) => /indexed: true/.test(b)).map((b) => b.match(/^([a-z0-9-]+)"/)?.[1]).filter(Boolean);
}
const SITE = "https://www.recruitlygroup.com"; // must match the live canonical host exactly
const OUT = join(ROOT, "public", "sitemap.xml");
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const entries = new Map(); // path -> { lastmod?, changefreq?, priority }
const add = (path, priority, changefreq, lastmod) => {
  if (lastmod && lastmod > TODAY) lastmod = TODAY; // a future <lastmod> makes search engines distrust the whole sitemap
  if (!entries.has(path)) entries.set(path, { priority, changefreq, lastmod });
};

// 1) Real, indexable static pages (see src/App.tsx). Order = priority order.
const PAGES = [
  ["/", "1.0", "weekly"],
  ["/student-recruitment", "0.9", "monthly"],
  ["/college-guide", "0.8", "weekly"],
  ["/manpower-recruitment", "0.9", "monthly"],
  ["/intern-recruitment", "0.8", "monthly"],
  ["/intern-recruitment/greece", "0.8", "monthly"],
  ["/intern-recruitment/hong-kong", "0.7", "monthly"],
  ["/intern-recruitment/vietnam", "0.7", "monthly"],
  ["/intern-recruitment/france", "0.7", "monthly"],
  ["/intern-recruitment/usa", "0.8", "monthly"],
  ["/intern-recruitment/new-zealand", "0.6", "monthly"],
  ["/intern-recruitment/cyprus", "0.6", "monthly"],
  ["/intern-recruitment/australia", "0.6", "monthly"],
  ["/intern-recruitment/japan", "0.6", "monthly"],
  ["/intern-recruitment/india", "0.6", "monthly"],
  ["/germany-ausbildung", "0.7", "monthly"],
  ["/learn", "0.8", "monthly"],
  ["/learn/german", "0.8", "monthly"],
  ["/learn/imat", "0.8", "monthly"],
  ["/required-documents", "0.9", "monthly"],
  ["/financial-documents", "0.8", "monthly"],
  ["/austria-financial-documents", "0.8", "monthly"],
  ["/korea-token-practice", "0.8", "weekly"],
  ["/lithuania-financial-documents", "0.8", "monthly"],
  ["/slovakia-financial-documents", "0.8", "monthly"],
  ["/slovenia-financial-documents", "0.8", "monthly"],
  ["/application-support", "0.7", "monthly"],
  ["/doctors/australia-pathway", "0.7", "monthly"],
  ["/intern-in-nepal", "0.8", "monthly"],
  ["/intern-in-nepal/host", "0.7", "monthly"],
  ["/jobs", "0.9", "daily"],
  ["/universities", "0.8", "monthly"],
  ["/programs", "0.7", "weekly"],
  ["/blog", "0.7", "weekly"],
  ["/why-recruitly", "0.7", "monthly"],
  ["/solutions", "0.7", "monthly"],
  ["/industries", "0.6", "monthly"],
  ["/resources", "0.6", "monthly"],
  ["/solutions/temporary-staffing", "0.7", "monthly"],
  ["/solutions/permanent-recruitment", "0.7", "monthly"],
  ["/solutions/outsourcing", "0.7", "monthly"],
  ["/solutions/training", "0.6", "monthly"],
  ["/solutions/diversity-inclusion", "0.5", "monthly"],
  ["/job-seekers/working-with-us", "0.7", "monthly"],
  ["/job-seekers/faq", "0.6", "monthly"],
  ["/employers/why-us", "0.7", "monthly"],
  ["/employers/how-we-work", "0.7", "monthly"],
  ["/partners", "0.8", "monthly"],
  ["/employers/hire-from-nepal", "0.8", "monthly"],
  ["/employers/meet-our-candidates", "0.8", "monthly"],
  ["/employers/hire-in", "0.8", "monthly"],
  ["/employers/hire-in/germany", "0.8", "monthly"],
  ["/employers/hire-in/ireland", "0.8", "monthly"],
  ["/employers/hire-in/bulgaria", "0.8", "monthly"],
  ["/employers/hire-in/romania", "0.8", "monthly"],
  ["/employers/hire-in/slovenia", "0.8", "monthly"],
  ["/employers/hire-in/slovenia/kit", "0.8", "monthly"],
  ["/employers/hire-in/slovenia/documents", "0.8", "monthly"],
  ["/employers/candidate-videos", "0.8", "weekly"],
  ...liveCandidateVideoTrades().map((slug) => [`/employers/candidate-videos/${slug}`, "0.8", "weekly"]),
  ["/employers/hire-in/cyprus", "0.8", "monthly"],
  ["/employers/hire-in/maldives", "0.8", "monthly"],
  ["/employers/hire-in/uae", "0.9", "monthly"],
  ["/new-zealand/beauty-therapists", "0.9", "monthly"],
  ["/employers/hire-in/mauritius", "0.8", "monthly"],
  ["/employers/hire-from-the-eu", "0.8", "monthly"],
  ["/employers/hire-from-the-gcc", "0.8", "monthly"],
  ["/employers/faq", "0.6", "monthly"],
  ["/about", "0.6", "monthly"],
  ["/contact", "0.6", "monthly"],
  ["/careers", "0.4", "monthly"],
  ["/investors", "0.3", "yearly"],
];
for (const [p, pr, cf] of PAGES) add(p, pr, cf);

// 1a) Australia B2B market routes — same JSON the pages and prerender script use (added first so its priority wins).
const marketRoutes = JSON.parse(readFileSync(join(ROOT, "src/config/market-routes.json"), "utf8"));
for (const [p, m] of Object.entries(marketRoutes)) add(p, m.priority, "monthly");

// 1a-bg) Bulgarian versions (/bg/<path>) of the pages that are really translated (scripts/build-bg-routes.mjs)
for (const p of JSON.parse(readFileSync(join(ROOT, "src/config/bg-routes.json"), "utf8"))) add(`/bg${p}`, "0.6", "monthly");

// 1a-bg-blog) Bulgarian blog posts (src/content/blogs-bg/<slug>.md -> /bg/blog/<slug>)
const bgBlogDir = join(ROOT, "src/content/blogs-bg");
if (existsSync(bgBlogDir)) for (const f of readdirSync(bgBlogDir).filter((f) => f.endsWith(".md"))) add(`/bg/blog/${f.replace(/\.md$/, "")}`, "0.6", "monthly");

// 1b) Student country hubs (src/data/studyCountries.ts — one `slug:` per country)
const countries = readFileSync(join(ROOT, "src/data/studyCountries.ts"), "utf8");
for (const m of countries.matchAll(/^\s*slug:\s*"([a-z0-9-]+)"/gm)) { add(`/student-recruitment/${m[1]}`, "0.8", "monthly"); if (m[1] !== "italy") add(`/study-in-${m[1]}`, "0.8", "monthly"); }

// 2) Specialisation (niche) + role pages
const niche = readFileSync(join(ROOT, "src/pages/niche/nicheData.ts"), "utf8");
for (const m of niche.matchAll(/^\s*slug:\s*"([a-z0-9-]+)"/gm)) add(`/specializations/${m[1]}`, "0.8", "monthly");
const roles = readFileSync(join(ROOT, "src/data/roles.ts"), "utf8");
for (const m of roles.matchAll(/\{\s*slug:\s*"([a-z0-9-]+)"\s*,\s*photo:/g)) add(`/roles/${m[1]}`, "0.7", "monthly");

// 3) Blog posts: published markdown posts (drafts excluded, same rule as the app)…
const blogDir = join(ROOT, "src/content/blogs");
for (const f of readdirSync(blogDir).filter((f) => f.endsWith(".md"))) {
  const raw = readFileSync(join(blogDir, f), "utf8");
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  if (!/^status:\s*["']?published["']?\s*$/m.test(fm)) continue;
  const d = fm.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1];
  if (d && d > TODAY) console.warn(`generate-sitemap: WARNING ${f} is dated ${d}, which is in the future. Use the real publish date (readers see it).`);
  const fmSlug = fm.match(/^slug:\s*[\"']?([a-z0-9-]+)[\"']?\s*$/m)?.[1]; // app routes by frontmatter slug when present
  add(`/blog/${fmSlug ?? f.replace(/\.md$/, "")}`, "0.6", "monthly", d);
}
// …plus the hand-written posts in staticBlogPosts.ts
const stat = readFileSync(join(ROOT, "src/data/staticBlogPosts.ts"), "utf8");
for (const m of stat.matchAll(/^\s*slug:\s*"([a-z0-9-]+)"/gm)) add(`/blog/${m[1]}`, "0.6", "monthly");

// 3a) Verified country pages (src/data/countryIntel/<country>.ts)
for (const c of ["georgia", "slovakia", "austria", "lithuania", "slovenia", "india"]) {
  const src = readFileSync(join(ROOT, `src/data/countryIntel/${c}.ts`), "utf8");
  add(`/study-in-${c}/deadlines`, "0.8", "weekly"); add(`/study-in-${c}/universities`, "0.7", "monthly");
  for (const m of src.matchAll(/^ {6}slug: "([a-z0-9-]+)", name:/gm)) add(`/study-in-${c}/universities/${m[1]}`, "0.6", "monthly");
}

// 3b) Italy hub, trackers and one page per university (generated by scripts/build-italy-intel.mjs)
if (existsSync(join(ROOT, "src/data/italy/generated.json"))) {
  const italy = JSON.parse(readFileSync(join(ROOT, "src/data/italy/generated.json"), "utf8"));
  const lm = String(italy.generatedAt).slice(0, 10);
  add("/study-in-italy", "0.9", "weekly", lm); add("/study-in-italy/deadlines", "0.9", "daily", lm);
  add("/study-in-italy/scholarships", "0.8", "weekly", lm); add("/study-in-italy/universities", "0.8", "weekly", lm);
  for (const u of italy.universities) add(`/study-in-italy/universities/${u.slug}`, "0.6", "weekly", lm);
}

// 4) DB-driven entries. /study-abroad/<country> comes from COUNTRY_LIST (same data the page uses).
//    /universities/<slug> is read from Supabase at build time so deleted records drop out of the sitemap. If the database
//    cannot be read (offline build, missing env), fall back to carrying the previous entries over unchanged.
const gen = readFileSync(join(ROOT, "src/data/generated.ts"), "utf8");
for (const m of gen.matchAll(/"slug":\s*"([a-z0-9-]+)"/g)) add(`/study-abroad/${m[1]}`, "0.6", "monthly");
let carried = [];
// Published, open job opportunities (needs the opportunities migration; silently skipped if the columns are missing).
const dbJobs = await fetchAllRows("job_listings", "slug,updated_at", "slug.asc", "publish_state=eq.published&status=ilike.open&slug=not.is.null");
if (dbJobs) {
  for (const j of dbJobs) if (/^[a-z0-9-]+$/.test(j.slug ?? "")) add(`/jobs/${j.slug}`, "0.7", "weekly", (j.updated_at ?? "").slice(0, 10) || undefined);
  console.log(`generate-sitemap: ${dbJobs.length} job pages read from the database`);
}
// Only universities with real admission details are listed; near-empty records are thin content and stay out of the sitemap.
const dbUnis = await fetchAllRows("universities", "slug", "slug.asc", "has_detail=eq.true");
if (dbUnis && dbUnis.length >= 100) {
  for (const u of dbUnis) if (/^[a-z0-9-]+$/.test(u.slug ?? "")) add(`/universities/${u.slug}`, "0.5", "monthly");
  console.log(`generate-sitemap: ${dbUnis.length} universities read from the database`);
} else if (existsSync(OUT)) {
  const prev = readFileSync(OUT, "utf8");
  carried = [...prev.matchAll(/<url>[\s\S]*?<\/url>/g)]
    .map((m) => m[0])
    .filter((u) => /<loc>[^<]*\/universities\//.test(u) && !/\/study-in-[a-z]+\//.test(u));
  if (carried.length === 0) {
    console.error("generate-sitemap: database unreadable and no /universities/ entries in the existing public/sitemap.xml.");
    console.error("Refusing to overwrite it (would drop ~1,800 URLs). Restore the file from git and re-run.");
    process.exit(1);
  }
  console.warn(`generate-sitemap: database unreadable, carried over ${carried.length} /universities/ URLs unchanged.`);
}

// 5) Write
const own = [...entries].map(([p, e]) => {
  const loc = esc(SITE + (p === "/" ? "/" : p));
  return `  <url><loc>${loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}<changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`;
});
const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  own.join("\n") + "\n" +
  carried.map((u) => "  " + u.trim()).join("\n") + "\n" +
  `</urlset>\n`;

writeFileSync(OUT, xml, "utf8");
console.log(`generate-sitemap: wrote ${own.length + carried.length} URLs (${own.length} generated, ${carried.length} carried over) -> public/sitemap.xml  [${TODAY}]`);
