// scripts/prerender-core.mjs — runs after prerender-content.mjs ("postbuild").
//
// Gives every remaining indexable route its OWN static <head> (title, description, canonical, og:*) and a short crawlable body,
// so Google no longer sees the homepage canonical in the raw HTML of /about, /jobs, /universities/<slug> and similar.
//   1. Core pages        — literal titles below + PageSpec seo (InfoPage routes), legal pages, section hubs, roles, niche pages.
//   2. /study-abroad/*   — from COUNTRY_LIST (same source as the page).
//   3. /universities/*   — read from Supabase at build time (anon key). If the database cannot be read, these are skipped and
//                          the sitemap keeps its previous entries (see generate-sitemap.mjs).
// The React app still boots and replaces #root. Never overwrites a file an earlier prerender step already wrote.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { fitTitle, fitDescription } from "./lib/seo-limits.mjs";
import { fetchAllRows } from "./lib/supabase-rest.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const SITE = "https://www.recruitlygroup.com";
const shellPath = join(DIST, "index.html");
if (!existsSync(shellPath)) { console.error("prerender-core: dist/index.html missing, run `vite build` first."); process.exit(1); }
const shell = readFileSync(shellPath, "utf8");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  return re.test(html) ? html.replace(re, (_, a, b) => `${a}${esc(value)}${b}`) : html;
};
let written = 0;
const skipped = [];
function emit(path, { title: rawTitle, description: rawDesc, body = "" }) {
  const title = fitTitle(rawTitle), description = fitDescription(rawDesc);
  const file = join(DIST, path, "index.html");
  if (existsSync(file)) { skipped.push(path); return; } // an earlier step already wrote a richer page
  const url = `${SITE}${path}`;
  let h = shell.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
  h = setMeta(h, "name", "description", description);
  for (const k of ["og:title", "og:description"]) h = setMeta(h, "property", k, k === "og:title" ? title : description);
  h = setMeta(h, "property", "og:url", url);
  h = setMeta(h, "name", "twitter:title", title);
  h = setMeta(h, "name", "twitter:description", description);
  h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  h = h.replace(/<meta\s+name="keywords"[^>]*>\s*/i, "");
  h = h.replace('<div id="root"></div>', `<div id="root"><main><h1>${esc(rawTitle.replace(/\s*[|–-]\s*(Recruitly Group)\s*$/, ""))}</h1><p>${esc(description)}</p>${body}</main></div>`);
  mkdirSync(join(DIST, path), { recursive: true });
  writeFileSync(file, h);
  written++;
}

const vite = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
try {
  // ---- 1. Core pages ----
  const app = readFileSync(join(ROOT, "src/App.tsx"), "utf8");
  const [{ SEEKER_PAGES }, { EMPLOYER_PAGES }, { COMPANY_PAGES }, { LEGAL }, { HUB_SECTIONS }, { homeEn }, { layoutEn }, { ROLES }, { NICHE_PAGES }, { COUNTRY_LIST }, { SITE: S }] = await Promise.all([
    vite.ssrLoadModule("/src/data/pages/seekers.ts"), vite.ssrLoadModule("/src/data/pages/employers.ts"), vite.ssrLoadModule("/src/data/pages/company.ts"),
    vite.ssrLoadModule("/src/data/pages/legal.ts"), vite.ssrLoadModule("/src/config/nav.ts"), vite.ssrLoadModule("/src/i18n/messages/home.ts"),
    vite.ssrLoadModule("/src/i18n/messages/layout.ts"), vite.ssrLoadModule("/src/data/roles.ts"), vite.ssrLoadModule("/src/pages/niche/nicheData.ts"),
    vite.ssrLoadModule("/src/data/generated.ts"), vite.ssrLoadModule("/src/config/site.ts"),
  ]);
  const t = { ...layoutEn, ...homeEn };
  const { LEARN_PAGES } = await vite.ssrLoadModule("/src/data/pages/learn.ts");
  const { INTERN_NEPAL_PAGES } = await vite.ssrLoadModule("/src/data/pages/internNepal.ts");
  const { MBBS_AUSTRALIA_PAGES } = await vite.ssrLoadModule("/src/data/pages/mbbsAustralia.ts");
  const { REQUIRED_DOCUMENTS_PAGES } = await vite.ssrLoadModule("/src/data/pages/requiredDocuments.ts");
  const { MEET_CANDIDATES_PAGES } = await vite.ssrLoadModule("/src/data/pages/meetCandidates.ts");
  const { APPLICATION_SUPPORT_PAGES } = await vite.ssrLoadModule("/src/data/pages/applicationSupport.ts");
  const { COUNTRY_HIRING_PAGES } = await vite.ssrLoadModule("/src/data/pages/countryHiring.ts");
  const { SLOVENIA_EMPLOYER_KIT_PAGES } = await vite.ssrLoadModule("/src/data/pages/sloveniaEmployerKit.ts");
  const INFO = { ...SEEKER_PAGES, ...EMPLOYER_PAGES, ...COMPANY_PAGES, ...LEARN_PAGES, ...INTERN_NEPAL_PAGES, ...MBBS_AUSTRALIA_PAGES, ...MEET_CANDIDATES_PAGES, ...REQUIRED_DOCUMENTS_PAGES, ...APPLICATION_SUPPORT_PAGES, ...COUNTRY_HIRING_PAGES, ...SLOVENIA_EMPLOYER_KIT_PAGES };

  // Literal SEO from the page components (kept in step by hand; each line cites its source file).
  const LITERAL = {
    "/student-recruitment": ["Student Recruitment | Study in Europe & India – Recruitly Group", "Get expert guidance to study in Italy, Austria, Lithuania, Slovakia, Slovenia and India. WiseScore assessment, step-by-step country roadmaps, legalization and visa support."], // EducationalConsultancy.tsx
    "/manpower-recruitment": ["Hire Top Talent from Bulgaria, Nepal, the GCC & the EU | Recruitly Group", "Recruitly Group is a Bulgarian-registered recruitment agency legally supplying skilled drivers, nurses, hospitality staff, engineers and artisans from Bulgaria, Nepal, the GCC and EU countries."], // ManpowerRecruitment.tsx
    "/intern-recruitment": ["International Internship Programs for Students: Greece, USA, France, Hong Kong, Vietnam | Recruitly Group", "Hospitality and professional internships abroad for Nepalese students: Greece, USA J-1, France, Hong Kong and Vietnam. Eligibility, visas and full costs shown for each programme."], // InternRecruitment.tsx
    "/jobs": ["International Job Board | Verified Jobs in Europe & GCC – Recruitly Group", "Browse verified job openings in Europe and GCC. Filter by country, category, and salary. Apply directly via WhatsApp or our secure application form."], // JobBoard.tsx
    "/universities": ["Search Universities Abroad | Recruitly Group", "Search universities across Europe, Asia and North America. See official websites, admission requirements and programs."], // Universities.tsx
    "/programs": ["Study Programs Abroad | Recruitly Group", "Search bachelor's and master's programs by country, level and field, with tuition and official links where available."], // Programs.tsx
    "/blog": ["Blog | Tips on Study Abroad, Jobs & Travel – Recruitly Group", "Read expert articles on studying in Europe, overseas jobs, visa tips, apostille processes, and travel guides — all from Recruitly Group's blog."], // BlogArchive.tsx
  };
  LITERAL["/financial-documents"] = ["Financial Documents for Student Visa | Recruitly Group", "Free tool for Nepali students: ward office letters in Nepali and English as sign-ready PDFs and a proof-of-funds checklist for your destination country. Runs in your browser."]; // FinancialDocuments.tsx
  LITERAL["/austria-financial-documents"] = ["Austria Financial Documents for Nepali Students | Recruitly Group", "Free tool for Nepali students: proof of funds for the Austria student residence permit, ward office letters in Nepali and English as sign-ready PDFs, and a document checklist."]; // FinancialDocuments.tsx (country AT)
  LITERAL["/korea-token-practice"] = ["Korea Embassy Token Practice Form for Nepali Students | Recruitly Group", "Practise the Korean Embassy document verification registration before 8 January 2027 and see your mistakes. Free. Not the official form."]; // KoreaTokenPractice.tsx
  LITERAL["/lithuania-financial-documents"] = ["Lithuania Financial Documents for Nepali Students | Recruitly Group", "Free tool for Nepali students: proof of funds for the Lithuania student residence permit, ward office letters in Nepali and English as sign-ready PDFs, and a document checklist."]; // FinancialDocuments.tsx (country LT)
  LITERAL["/slovakia-financial-documents"] = ["Slovakia Financial Documents for Nepali Students | Recruitly Group", "Free tool for Nepali students: proof of funds for Slovakia study residence, ward office letters in Nepali and English as sign-ready PDFs, and a document checklist."]; // FinancialDocuments.tsx (country SK)
  LITERAL["/slovenia-financial-documents"] = ["Slovenia Financial Documents for Nepali Students | Recruitly Group", "Free tool for Nepali students: proof of funds for the Slovenia study residence permit, ward office letters in Nepali and English as sign-ready PDFs, and a document checklist."]; // FinancialDocuments.tsx (country SI)
  LITERAL["/employers/hire-in/slovenia/documents"] = ["Slovenia Employer Documents: Contract Draft, Authorisation, Card Signature | Recruitly Group", "Free tool for Slovenian employers hiring from Nepal: bilingual fixed-term employment contract draft, worker authorisation letter and residence-card signature sheet as PDFs. Runs in your browser."]; // SloveniaEmployerDocuments.tsx
  // Candidate video showcase: titles come from the component and the trade data so they cannot drift. Only `indexed` trades are emitted.
  const cvHub = readFileSync(join(ROOT, "src/pages/CandidateVideosHub.tsx"), "utf8").match(/title:\s*"([^"]+)",\s*description:\s*"([^"]+)"/);
  if (cvHub) LITERAL["/employers/candidate-videos"] = [cvHub[1], cvHub[2]];
  for (const block of readFileSync(join(ROOT, "src/data/candidateVideos.ts"), "utf8").split(/\n\s*(?:\{\s*)?slug: "/).slice(1)) {
    const slug = block.match(/^([a-z0-9-]+)"/)?.[1];
    if (slug && /indexed: true/.test(block)) {
      const t = block.match(/seoTitle: "([^"]+)"/)?.[1], d = block.match(/seoDescription: "([^"]+)"/)?.[1];
      if (t && d) LITERAL[`/employers/candidate-videos/${slug}`] = [t, d];
    }
  }
  const gm = readFileSync(join(ROOT, "src/pages/GermanyAusbildung.tsx"), "utf8").match(/useSEO\(\{\s*title:\s*"([^"]+)",\s*description:\s*"([^"]+)"/);
  if (gm) LITERAL["/germany-ausbildung"] = [gm[1], gm[2]]; // read from the component so it cannot drift
  for (const [p, [title, description]] of Object.entries(LITERAL)) emit(p, { title, description });

  // InfoPage / LegalPage / SectionHub routes parsed from App.tsx
  for (const m of app.matchAll(/<Route\s+path="([^":*]+)"\s+element=\{<InfoPage slug="([^"]+)"\s*\/>\}/g)) {
    const spec = INFO[m[2]]; if (spec?.seo) emit(m[1], { title: spec.seo.title, description: spec.seo.description });
  }
  for (const m of app.matchAll(/<Route\s+path="([^":*]+)"\s+element=\{<LegalPage slug="([^"]+)"\s*\/>\}/g)) {
    const d = LEGAL[m[2]]; if (d) emit(m[1], { title: `${d.title} | ${S.name}`, description: d.summary });
  }
  for (const m of app.matchAll(/<Route\s+path="([^":*]+)"\s+element=\{<SectionHub id="([^"]+)"\s*\/>\}/g)) {
    const sec = HUB_SECTIONS[m[2]]; if (!sec) continue;
    const [, ...items] = sec.items;
    emit(m[1], { title: `${t[sec.labelKey]} | ${S.name}`, description: t[`hub.${m[2]}.sub`], body: `<ul>${items.filter((i) => !i.external).map((i) => `<li><a href="${esc(i.path)}">${esc(t[i.labelKey] ?? i.path)}</a></li>`).join("")}</ul>` });
  }
  for (const r of ROLES) if (t[`role.${r.slug}.title`]) emit(`/roles/${r.slug}`, { title: `${t[`role.${r.slug}.title`]} | ${S.name}`, description: t[`role.${r.slug}.sum`] });
  for (const n of NICHE_PAGES) emit(`/specializations/${n.slug}`, { title: `${n.title} | Recruitly Group`, description: n.subtitle });

  // ---- 1b. /intern-recruitment/<country> from src/data/internCountries.ts ----
  const { INTERN_COUNTRIES } = await vite.ssrLoadModule("/src/data/internCountries.ts");
  for (const c of INTERN_COUNTRIES) emit(`/intern-recruitment/${c.slug}`, { title: `${c.title} | ${S.name}`, description: c.metaDescription, body: `<p>${esc(c.subtitle)}</p><ul>${c.keyFacts.map((f) => `<li>${esc(f.label)}: ${esc(f.value)}</li>`).join("")}</ul><p><a href="/intern-recruitment">All internship programmes</a></p>` });

  // ---- 2. /study-abroad/<country> ----
  for (const c of COUNTRY_LIST) emit(`/study-abroad/${c.slug}`, { title: `Study in ${c.name}: Universities, Programs & Visa | Recruitly Group`, description: `Explore universities and programs in ${c.name}, with admission information and links to official university and immigration sources.`, body: `<p><a href="/universities">Search all universities</a></p>` });

  // ---- 3. /universities/<slug> from the database ----
  const unis = await fetchAllRows("universities", "slug,university_name,country,city,type,website_url", "slug.asc", "has_detail=eq.true");
  let uniCount = 0;
  if (unis) {
    for (const u of unis) {
      if (!u.slug || !u.university_name) continue;
      const where = [u.city, u.country, u.type].filter(Boolean).join(" · ");
      emit(`/universities/${u.slug}`, {
        title: `${u.university_name}, ${u.country} — Programs & Admission | Recruitly Group`,
        description: `${u.university_name} in ${u.country}: official website, programs and admission information. Verify details with the university.`,
        body: `<p>${esc(where)}</p>${u.website_url ? `<p><a href="${esc(u.website_url)}" rel="noopener noreferrer">Official website</a></p>` : ""}<p><a href="/universities">Search universities</a> · <a href="/programs">Search programs</a></p>`,
      });
      uniCount++;
    }
  }
  // ---- 4. /jobs/<slug>: published, open opportunities (needs the opportunities migration; otherwise skipped) ----
  const jobs = await fetchAllRows("job_listings", "slug,job_title,country,summary,description,employer_name,category,salary_display,responsibilities", "slug.asc", "publish_state=eq.published&slug=not.is.null");
  let jobCount = 0;
  if (jobs) {
    for (const j of jobs) {
      if (!j.slug || !j.job_title) continue;
      const resp = (j.responsibilities ?? "").split(/\r?\n/).map((l) => l.replace(/^[-•*\s]+/, "").trim()).filter(Boolean).slice(0, 8);
      emit(`/jobs/${j.slug}`, {
        title: `${j.job_title} in ${j.country} | Recruitly Group`,
        description: (j.summary || `${j.job_title} in ${j.country}. Placement is free for workers. Apply with Recruitly Group.`).slice(0, 300),
        body: `<h1>${esc(j.job_title)} — ${esc(j.country)}</h1>${j.employer_name ? `<p>${esc(j.employer_name)}</p>` : ""}${j.summary ? `<p>${esc(j.summary)}</p>` : ""}${j.salary_display ? `<p>Salary: ${esc(j.salary_display)}</p>` : ""}${j.description ? `<p>${esc(j.description)}</p>` : ""}${resp.length ? `<ul>${resp.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}<p><a href="/jobs">All jobs</a></p>`,
      });
      jobCount++;
    }
  }
  // ---- 0. Homepage: dist/index.html is both the shell and "/", so it is rewritten last with a crawlable body ----
  {
    const T = "Recruitly Group | Recruitment Agency, Sofia, Bulgaria";
    const homeBody = `<main><h1>International manpower recruitment for employers in Europe and beyond</h1><p>Recruitly Group is an officially registered recruitment agency in Sofia, Bulgaria, with an office in Kathmandu, Nepal. Placement is free for workers.</p><ul><li><a href="/employers/request-talent">Employers: request talent</a> (<a href="/manpower-recruitment">how hiring works</a>)</li><li><a href="/student-recruitment">Students: study abroad</a></li><li><a href="/jobs">Job seekers: browse verified jobs</a></li><li><a href="/intern-recruitment">Internships</a></li></ul></main>`;
    const home = readFileSync(shellPath, "utf8").replace('<div id="root"></div>', `<div id="root">${homeBody}</div>`);
    if (home !== shell) { writeFileSync(shellPath, home); }
  }
  console.log(`prerender-core: wrote ${written} pages (${uniCount} universities${unis ? "" : ": database not read, skipped"}; ${jobCount} jobs); ${skipped.length} already existed`);
} finally {
  await vite.close();
}
