// scripts/prerender-content.mjs — runs after prerender-routes.mjs ("postbuild").
//
// Writes dist/blog/<slug>/index.html for every published blog post (markdown + hand-written), dist/cee/<slug>/index.html for the CEE
// landing pages and dist/student-recruitment/<country>/index.html for the study-destination hubs,
// each with the correct <title>, description, canonical, Open Graph tags, JSON-LD AND the real article/page body inside #root.
// Crawlers that do not execute JavaScript (WhatsApp, Facebook, Bing, LLM crawlers) therefore see the full content.
// The React app still boots and replaces #root, so users get the normal interactive page. The static body mirrors the
// content the React page renders (same markdown, same data files) — it must never differ materially from it.
import { fitTitle, fitDescription } from "./lib/seo-limits.mjs";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { marked } from "marked";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const SITE = "https://www.recruitlygroup.com";
const shellPath = join(DIST, "index.html");
if (!existsSync(shellPath)) { console.error("prerender-content: dist/index.html missing — run `vite build` first."); process.exit(1); }
const shell = readFileSync(shellPath, "utf8");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  return re.test(html) ? html.replace(re, `$1${esc(value)}$2`) : html;
};

function page({ title: rawTitle, description: rawDesc, url, ogType = "website", body, jsonLd = [], alternates = [], htmlLang = "en", ogImage = null, ogImageAlt = "" }) {
  const title = fitTitle(rawTitle), description = fitDescription(rawDesc);
  let h = shell.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  h = setMeta(h, "name", "description", description);
  h = setMeta(h, "property", "og:title", title);
  h = setMeta(h, "property", "og:description", description);
  h = setMeta(h, "property", "og:url", url);
  h = setMeta(h, "property", "og:type", ogType);
  if (ogImage) {
    h = setMeta(h, "property", "og:image", ogImage);
    h = setMeta(h, "property", "og:image:alt", ogImageAlt);
    h = setMeta(h, "name", "twitter:image", ogImage);
  }
  h = setMeta(h, "name", "twitter:title", title);
  h = setMeta(h, "name", "twitter:description", description);
  h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  h = h.replace(/<meta\s+name="keywords"[^>]*>\s*/i, ""); // the shell carries homepage (employer/GCC) keywords; drop them from content pages
  const alt = alternates.map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}">`).join("");
  if (htmlLang !== "en") h = h.replace(/<html lang="en"/, `<html lang="${htmlLang}"`);
  const ld = jsonLd.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("");
  h = h.replace("</head>", `${alt}${ld}</head>`);
  return h.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}
// Never publish a future date in structured data (dates in the future are rejected/ignored by search engines).
const capDate = (d) => { if (!d) return d; const day = String(d).slice(0, 10); const today = new Date().toISOString().slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(day) && day > today ? today : d; };
const write = (path, html) => { const dir = join(DIST, path); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, "index.html"), html); };
// Same safety rule as the runtime sanitiser: no scripts/styles/images in the static body.
// Post bodies sometimes carry their own <h1>; the page already has one, so demote them to <h2>.
const clean = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<img[^>]*>/gi, "").replace(/<h1(\s[^>]*)?>/gi, "<h2$1>").replace(/<\/h1>/gi, "</h2>");
const nav = `<nav><a href="/">Home</a> · <a href="/blog">Blog</a> · <a href="/student-recruitment">Student recruitment</a> · <a href="/student-recruitment/india">Study in India</a> · <a href="/cee/result-2083">CEE result 2083</a></nav>`;

const vite = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
try {
  // ---- Blog posts ----
  const { normalizePost } = await vite.ssrLoadModule("/src/lib/blog-frontmatter.ts");
  const dir = join(ROOT, "src/content/blogs");
  let blogs = 0;
  // Bulgarian versions (src/content/blogs-bg/<slug>.md): the English page gets hreflang pairs, and /bg/blog/<slug> gets the Bulgarian body.
  const bgDir = join(ROOT, "src/content/blogs-bg");
  const bgFiles = existsSync(bgDir) ? readdirSync(bgDir).filter((x) => x.endsWith(".md")) : [];
  const bgSlugs = new Set(bgFiles.map((x) => x.replace(/\.md$/, "")));
  const blogAlternates = (slug) => bgSlugs.has(slug) ? [["en", `${SITE}/blog/${slug}`], ["bg", `${SITE}/bg/blog/${slug}`], ["x-default", `${SITE}/blog/${slug}`]] : [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) {
    const p = normalizePost(f.replace(/\.md$/, ""), readFileSync(join(dir, f), "utf8"));
    if (p.status !== "published") continue;
    const slug = p.slug; // the app routes by frontmatter slug, which can differ from the filename
    const url = `${SITE}/blog/${slug}`;
    const description = (p.excerpt || p.title).slice(0, 160);
    const bodyHtml = clean(marked.parse(p.body, { async: false }));
    write(`blog/${slug}`, page({
      title: `${p.title} | Recruitly Group`, description, url, ogType: "article", alternates: blogAlternates(slug),
      body: `<main><article><h1>${esc(p.title)}</h1>${p.date ? `<p><time datetime="${esc(p.date)}">${esc(p.date.slice(0, 10))}</time></p>` : ""}${bodyHtml}</article>${nav}</main>`,
      jsonLd: [{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description, datePublished: capDate(p.date) || undefined, mainEntityOfPage: url,
        author: { "@type": "Organization", name: "Recruitly Group" }, publisher: { "@type": "Organization", name: "Recruitly Group", url: SITE } }],
    }));
    blogs++;
  }
  let bgBlogs = 0;
  for (const f of bgFiles) {
    const slug = f.replace(/\.md$/, "");
    const p = normalizePost(slug, readFileSync(join(bgDir, f), "utf8"));
    if (p.status !== "published") continue;
    const url = `${SITE}/bg/blog/${slug}`;
    const description = (p.excerpt || p.title).slice(0, 160);
    // Links to other posts that also exist in Bulgarian point to their /bg version.
    const bodyHtml = clean(marked.parse(p.body, { async: false })).replace(/href="\/blog\/([a-z0-9-]+)\/?"/g, (m, s2) => bgSlugs.has(s2) ? `href="/bg/blog/${s2}"` : m);
    write(`bg/blog/${slug}`, page({
      title: `${p.title} | Recruitly Group`, description, url, ogType: "article", alternates: blogAlternates(slug), htmlLang: "bg",
      body: `<main><article><h1>${esc(p.title)}</h1>${p.date ? `<p><time datetime="${esc(p.date)}">${esc(p.date.slice(0, 10))}</time></p>` : ""}${bodyHtml}</article></main>`,
      jsonLd: [{ "@context": "https://schema.org", "@type": "BlogPosting", inLanguage: "bg", headline: p.title, description, datePublished: capDate(p.date) || undefined, mainEntityOfPage: url,
        author: { "@type": "Organization", name: "Recruitly Group" }, publisher: { "@type": "Organization", name: "Recruitly Group", url: SITE } }],
    }));
    bgBlogs++;
  }
  console.log(`prerender-content: wrote ${bgBlogs} Bulgarian blog posts under /bg/blog`);


  // ---- Hand-written posts (src/data/staticBlogPosts.ts: raw HTML bodies) ----
  const { staticBlogPosts } = await vite.ssrLoadModule("/src/data/staticBlogPosts.ts");
  let statics = 0;
  for (const p of staticBlogPosts) {
    if (existsSync(join(DIST, "blog", p.slug, "index.html"))) continue; // markdown post of the same slug wins (same as the app's merge order)
    const url = `${SITE}/blog/${p.slug}`;
    const description = (p.brief || p.title).slice(0, 160);
    const published = p.publishedAt ? new Date(p.publishedAt).toISOString() : undefined;
    write(`blog/${p.slug}`, page({
      title: `${p.title} | Recruitly Group`, description, url, ogType: "article",
      body: `<main><article><h1>${esc(p.title)}</h1>${published ? `<p><time datetime="${published}">${published.slice(0, 10)}</time></p>` : ""}${clean(p.content?.html ?? "")}</article>${nav}</main>`,
      jsonLd: [{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description, datePublished: capDate(published), mainEntityOfPage: url,
        author: { "@type": "Organization", name: "Recruitly Group" }, publisher: { "@type": "Organization", name: "Recruitly Group", url: SITE } }],
    }));
    statics++;
  }

  // ---- Study-destination hubs (src/data/studyCountries.ts — same data StudentCountryHub renders) ----
  const { STUDY_COUNTRIES } = await vite.ssrLoadModule("/src/data/studyCountries.ts");
  const href = (u) => (/^https?:/.test(u) ? u : u.startsWith("/") ? u : `/${u}`);
  const { AUSTRIA_VIDEOS } = await vite.ssrLoadModule("/src/data/austriaVideos.ts");
  const videoLd = AUSTRIA_VIDEOS.map((v, i) => ({ "@context": "https://schema.org", "@type": "VideoObject", name: `Study in Austria Ep ${i + 1}: ${v.title}`,
    description: `Episode ${i + 1} of Recruitly Group's Study in Austria video series: ${v.title}.`,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`, uploadDate: v.uploadDate }));
  for (const c of STUDY_COUNTRIES) {
    const url = `${SITE}/student-recruitment/${c.slug}`;
    const title = `Study in ${c.name}: Step-by-Step Guide for Students | Recruitly Group`;
    const description = `${c.tagline} Follow our step-by-step roadmap for ${c.name}: WiseScore, documents, legalization and visa.`;
    let body = `<main><nav aria-label="Breadcrumb"><a href="/student-recruitment">Student recruitment</a> / ${esc(c.name)}</nav><h1>Study in ${esc(c.name)}</h1><p>${esc(c.tagline)}</p>`;
    if (c.slug === "india") body += `<section><h2>CEE Rank &amp; Admission Predictor</h2><p>Enter your CEE roll number, rank or score to see your exact standing in the MECEE-BL 2027 result lists and the named Nepal scholarship and paying colleges you can target, plus India and abroad alternatives. Recruitly Group charges NPR 0 for seat booking.</p><ul><li><a href="/cee/result-2083">CEE Result 2083</a></li><li><a href="/cee/mbbs-colleges-nepal">MBBS colleges in Nepal</a></li><li><a href="/cee/bds-colleges-nepal">BDS colleges in Nepal</a></li><li><a href="/cee/bsc-nursing-colleges-nepal">BSc Nursing colleges in Nepal</a></li></ul></section>`;
    if (c.slug === "slovakia") body += `<section><h2>Slovakia guides for Nepali students</h2><ul><li><a href="/cee/study-medicine-in-slovakia">Study medicine in Slovakia: fees, exam and visa</a></li><li><a href="/study-in-slovakia/it-engineering-for-nepali-students">Study IT and engineering in Slovakia: fees and deadlines</a></li><li><a href="/blog/slovak-student-visa-from-nepal-step-by-step">Slovak student visa from Nepal</a></li><li><a href="/blog/study-medicine-in-slovakia-from-nepal-is-it-worth-it">Is medicine in Slovakia worth it?</a></li><li><a href="/blog/study-in-slovakia-comenius-university">Comenius University guide</a></li><li><a href="/blog/study-in-slovakia-stu-bratislava">STU Bratislava guide</a></li></ul></section>`;
    body += `<section><h2>Why Study in ${esc(c.name)}</h2><p>${esc(c.overview.intro)}</p>${c.overview.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}${c.overview.highlights.map((h) => `<h3>${esc(h.title)}</h3><p>${esc(h.body)}</p>`).join("")}</section>`;
    body += `<section><h2>Your step-by-step application roadmap</h2><p>Follow these ${c.steps.length} steps in order. This roadmap is specific to ${esc(c.name)}.</p><ol>${c.steps.map((st) => `<li><h3>${esc(st.title)}</h3><p>${esc(st.summary)}</p><ul>${st.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>${st.links.map((l) => `<p><a href="${esc(href(l.url))}">${esc(l.label)}</a></p>`).join("")}</li>`).join("")}</ol></section>`;
    if (c.slug === "austria") body += `<section><h2>Watch the Study in Austria series (Ep 1-${AUSTRIA_VIDEOS.length})</h2><ol>${AUSTRIA_VIDEOS.map((v) => `<li><a href="https://youtu.be/${v.id}">${esc(v.title)}</a></li>`).join("")}</ol><p>Rules can change. Always confirm with official sources before applying.</p><p><a href="/austria-financial-documents">Use our free documents tool</a></p></section>`;
    body += `<section><h2>Compare other destinations</h2><ul>${STUDY_COUNTRIES.filter((o) => o.slug !== c.slug).map((o) => `<li><a href="/student-recruitment/${o.slug}">Study in ${esc(o.name)}</a></li>`).join("")}</ul></section>${nav}</main>`;
    write(`student-recruitment/${c.slug}`, page({
      title, description, url, body,
      jsonLd: [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Student recruitment", item: `${SITE}/student-recruitment` },
        { "@type": "ListItem", position: 2, name: `Study in ${c.name}`, item: url } ] }, ...(c.slug === "austria" ? videoLd : [])],
    }));
  }

  // ---- /study-in-<country> front doors (same data CountryStudyHub renders; Italy has its own hub) ----
  for (const c of STUDY_COUNTRIES.filter((x) => x.slug !== "italy")) {
    const url = `${SITE}/study-in-${c.slug}`;
    const q = encodeURIComponent(c.name);
    const body = `<main><nav aria-label="Breadcrumb"><a href="/student-recruitment">Student recruitment</a> / ${esc(c.name)}</nav><h1>Study in ${esc(c.name)}: universities, programs and guides</h1><p>${esc(c.tagline)}</p>`
      + `<ul><li><a href="/student-recruitment/${c.slug}">Step-by-step roadmap</a></li><li><a href="/universities?country=${q}">Universities in ${esc(c.name)}</a></li><li><a href="/programs?country=${q}">Programs in ${esc(c.name)}</a></li><li><a href="/blog?country=${c.slug}">${esc(c.name)} guides</a></li><li><a href="/wisescore">WiseScore: check your chances</a></li></ul>`
      + `<section><h2>Why study in ${esc(c.name)}</h2><p>${esc(c.overview.intro)}</p>${c.overview.highlights.slice(0, 3).map((h) => `<h3>${esc(h.title)}</h3><p>${esc(h.body)}</p>`).join("")}</section>`
      + `<section><h2>Other destinations</h2><ul>${STUDY_COUNTRIES.filter((o) => o.slug !== c.slug).map((o) => `<li><a href="${o.slug === "italy" ? "/study-in-italy" : `/study-in-${o.slug}`}">Study in ${esc(o.name)}</a></li>`).join("")}</ul></section>${nav}</main>`;
    write(`study-in-${c.slug}`, page({
      title: `Study in ${c.name}: Universities, Programs, Guides | Recruitly Group`,
      description: `${c.tagline} Universities, programs, guides and a step-by-step application roadmap for ${c.name}.`,
      url, body,
      jsonLd: [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Student recruitment", item: `${SITE}/student-recruitment` },
        { "@type": "ListItem", position: 2, name: `Study in ${c.name}`, item: url } ] }],
    }));
  }

  // ---- Verified deadline + university pages for each country in src/data/countryIntel ----
  const { COUNTRY_INTEL } = await vite.ssrLoadModule("/src/data/countryIntel/index.ts");
  for (const G of Object.values(COUNTRY_INTEL)) {
    const md = (v) => { if (!v) return ""; const [m, d] = v.split("-").map(Number); return `${d} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m - 1]}`; };
    const iso = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const when = (w) => (w.deadlineDate ? `${w.opensDate ? `${iso(w.opensDate)} to ` : "deadline "}${iso(w.deadlineDate)}${w.exam ? `; exam ${w.exam}` : ""}` : w.kind === "window" ? `${md(w.opens)} to ${md(w.deadline)} each year` : w.kind === "deadline" ? `deadline ${md(w.deadline)} each year` : "rolling, no fixed deadline");
    const notices = G.notices.map((n) => `<section><h2>${esc(n.title)}</h2><p>${esc(n.body)}</p><p><a href="${n.sourceUrl}">Source: ${esc(n.sourceLabel)}</a></p></section>`).join("");
    const crumbs = (name, path) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: `Study in ${G.name}`, item: `${SITE}/study-in-${G.slug}` }, { "@type": "ListItem", position: 2, name, item: `${SITE}${path}` } ] });
    const rows = G.universities.flatMap((u) => u.intakes.map((w) => `<tr><td><a href="/study-in-${G.slug}/universities/${u.slug}">${esc(u.name)}</a></td><td>${esc(w.label)}</td><td>${esc(when(w))}</td><td>${esc(u.applicationFee ?? "Not published")}</td></tr>`)).join("");
    write(`study-in-${G.slug}/deadlines`, page({
      title: `${G.name} Admission Deadlines and Intakes | Recruitly Group`, description: `Intake windows, deadlines and application fees for universities in ${G.name}, checked against official university pages.`,
      url: `${SITE}/study-in-${G.slug}/deadlines`, jsonLd: [crumbs("Deadlines and intakes", `/study-in-${G.slug}/deadlines`)],
      body: `<main><h1>${esc(G.name)} admission deadlines and intakes</h1><p>Checked against official university pages on ${G.verifiedOn}. Dates repeat each year.</p>${notices}<table><thead><tr><th>University</th><th>Intake</th><th>Dates</th><th>Application fee</th></tr></thead><tbody>${rows}</tbody></table>${nav}</main>`,
    }));
    write(`study-in-${G.slug}/universities`, page({
      title: `Universities in ${G.name}: Fees, Intakes, How to Apply | Recruitly Group`, description: `${G.universities.length} universities in ${G.name} with application fees, intakes and how to apply, checked against official pages.`,
      url: `${SITE}/study-in-${G.slug}/universities`, jsonLd: [crumbs("Universities", `/study-in-${G.slug}/universities`)],
      body: `<main><h1>Universities in ${esc(G.name)}</h1>${notices}<ul>${G.universities.map((u) => `<li><a href="/study-in-${G.slug}/universities/${u.slug}">${esc(u.name)}</a> (${esc(u.type)}, ${esc(u.city)}): ${esc(u.programs.join(", "))}</li>`).join("")}</ul>${nav}</main>`,
    }));
    for (const u of G.universities) {
      write(`study-in-${G.slug}/universities/${u.slug}`, page({
        title: `${u.name}: Intakes, Fees, How to Apply | Recruitly Group`, description: `${u.name} in ${u.city}: intakes, application fee, English requirement and how international students apply. Checked against official pages.`,
        url: `${SITE}/study-in-${G.slug}/universities/${u.slug}`, jsonLd: [crumbs(u.name, `/study-in-${G.slug}/universities/${u.slug}`)],
        body: `<main><h1>${esc(u.name)}</h1><p>${esc(u.type)} university in ${esc(u.city)}. ${esc(u.programs.join(", "))}.</p>${u.type === "Public" ? notices : ""}<h2>Intakes and deadlines</h2>${u.intakes.length ? `<ul>${u.intakes.map((w) => `<li>${esc(w.label)}: ${esc(when(w))}${w.note ? `. ${esc(w.note)}` : ""}</li>`).join("")}</ul>` : "<p>Not yet verified from an official page.</p>"}<h2>Application fee</h2><p>${esc(u.applicationFee ?? "Not published")}${u.applicationFeeNote ? `. ${esc(u.applicationFeeNote)}` : ""}</p><h2>How to apply</h2><ol>${u.process.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><ul>${u.notes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p><a href="${u.officialUrl}">Official admissions page</a></p>${nav}</main>`,
      }));
    }
  }

  // ---- CEE landing pages (content from the same data files the React page uses) ----
  const { CEE_PAGES, CEE_FACTS } = await vite.ssrLoadModule("/src/data/ceePages.ts");
  const { NEPAL_COLLEGES } = await vite.ssrLoadModule("/src/data/nepalColleges.ts");
  const { MBBS_QUOTAS } = await vite.ssrLoadModule("/src/data/ceeCutoffs.ts");
  const { feeFor } = await vite.ssrLoadModule("/src/lib/ceePredictor.ts");
  const { NE_PAGES, NE_UI } = await vite.ssrLoadModule("/src/data/ceeCopyNe.ts");
  const { collegeContent, collegeSlug } = await vite.ssrLoadModule("/src/lib/collegeContent.ts");
  const table = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c && typeof c === "object" ? `<a href="${esc(c.href)}">${esc(c.text)}</a>` : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const quotaRows = MBBS_QUOTAS.map((q) => [q.name, q.seats2082, q.y2082[1], q.y2081[1], q.y2080[1], q.y2082[0]]);
  let ceeCount = 0;
  for (const base of CEE_PAGES) {
    for (const lang of ["en", "ne"]) {
      const ne = lang === "ne";
      if (ne && !NE_PAGES[base.slug]) continue;
      const pg = ne ? { ...base, ...NE_PAGES[base.slug] } : base;
      const prefix = ne ? "/ne" : "";
      const bp = pg.basePath ?? "/cee";
      const url = `${SITE}${prefix}${bp}/${pg.slug}`;
      const progs = pg.factsFor ?? (pg.program ? [pg.program] : Object.keys(CEE_FACTS));
      let body = `<h1>${esc(pg.h1)}</h1><p>${esc(pg.subtitle)}</p>`;
      for (const p of progs) {
        const f = CEE_FACTS[p];
        body += ne
          ? `<h2>${esc(p)}</h2><ul><li>${NE_UI.cutoff}: ${f.cutoff}</li><li>${NE_UI.qualified}: ${f.qualified}</li><li>${NE_UI.top}: ${f.top}</li><li>${esc(NE_UI.seats(String(f.seats), f.colleges))}</li><li>${NE_UI.published}: ${esc(f.published)}</li></ul>`
          : `<h2>${esc(p)}</h2><ul><li>Qualifying cut-off: ${f.cutoff}</li><li>Qualified candidates: ${f.qualified}</li><li>Top score: ${f.top}</li><li>MEC seats 2083/84: ${f.seats} in ${f.colleges} colleges</li><li>Result published: ${esc(f.published)}</li></ul>`;
      }
      if (pg.program) {
        const rows = NEPAL_COLLEGES.filter((c) => c.seats[pg.program] > 0).sort((a, b) => b.seats[pg.program] - a.seats[pg.program] || a.name.localeCompare(b.name));
        const typeLabel = (c) => (c.operator === "army" ? (ne ? "सेना-सञ्चालित" : "Army-run") : c.type === "public" ? (ne ? "सरकारी" : "Government") : (ne ? "निजी" : "Private"));
        body += `<h2>${esc(ne ? NE_UI.allColleges(pg.program) : `All ${pg.program} colleges in Nepal (MEC 2083/84)`)}</h2>` + table(
          ne ? [NE_UI.college, "प्रकार", NE_UI.location, NE_UI.seatsCol(pg.program), NE_UI.tuition] : ["College", "Type", "Location", `${pg.program} seats`, "Tuition (MEC ceiling)"],
          rows.map((c) => [{ href: `/cee/colleges/${collegeSlug(c)}`, text: c.name }, typeLabel(c), c.city ?? "", c.seats[pg.program], c.type === "public" ? (ne ? NE_UI.govFee : "Scholarship seats: subsidised fee, confirm with the college; paying seats per MEC") : feeFor(pg.program, c).text]));
        if (pg.program === "MBBS") body += `<h2>${esc(ne ? NE_UI.quotaTitle : "MBBS scholarship closing ranks by quota")}</h2>` + table(ne ? ["कोटा", "सिट २०८२", "अन्तिम र‍्याङ्क २०८२", "२०८१", "२०८०", "अन्तिम अंक २०८२"] : ["Quota", "Seats 2082", "Closing rank 2082", "2081", "2080", "Closing score 2082"], quotaRows);
      }
      if (pg.quotaTable) body += `<h2>MBBS scholarship closing ranks by quota</h2>` + table(["Quota", "Seats 2082", "Closing rank 2082", "2081", "2080", "Closing score 2082"], quotaRows);
      for (const sec of pg.sections ?? []) {
        body += `<h2>${esc(sec.h2)}</h2>` + (sec.paragraphs ?? []).map((p) => `<p>${esc(p)}</p>`).join("") + (sec.table ? table(sec.table.head, sec.table.rows) : "")
          + (sec.bullets ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : "")
          + (sec.links ? `<ul>${sec.links.map((l) => `<li><a href="${esc(l.to)}">${esc(l.label)}</a></li>`).join("")}</ul>` : "");
      }
      body += `<h2>${ne ? NE_UI.faq : "Frequently asked questions"}</h2>` + pg.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("");
      const hasNe = !!NE_PAGES[base.slug];
      write(`${prefix.slice(1)}${ne ? "/" : ""}${bp.slice(1)}/${pg.slug}`.replace(/^\//, ""), page({
        title: pg.title, description: pg.description, url, body: `<main>${body}${nav}</main>`, htmlLang: ne ? "ne" : "en",
        ...(pg.noCeeImage ? {} : { ogImage: `${SITE}/og-cee.png`, ogImageAlt: "CEE Result 2083: check your rank, score and college chances free with Recruitly Group" }),
        alternates: hasNe ? [["en", `${SITE}${bp}/${pg.slug}`], ["ne", `${SITE}/ne${bp}/${pg.slug}`], ["x-default", `${SITE}${bp}/${pg.slug}`]] : [],
        jsonLd: [{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: ne ? "ne" : "en", mainEntity: pg.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }],
      }));
      ceeCount++;
    }
  }

  // ---- One page per college (src/lib/collegeContent.ts: same generator the React page uses) ----
  let collegePages = 0;
  for (const college of NEPAL_COLLEGES) {
    const c = collegeContent(college);
    const url = `${SITE}/cee/colleges/${c.slug}`;
    let body = `<h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p><h2>${esc(college.name)} at a glance</h2>` + table(["Detail", "Information"], c.facts);
    body += `<h2>How it compares</h2><ul>${c.comparison.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
    body += `<h2>What rank do you need?</h2><ul>${c.rankNote.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><p><a href="/cee/result-2083">Check my rank &amp; college chances</a></p>`;
    for (const sim of c.similar) body += `<h2>Similar ${esc(sim.program)} colleges</h2><ul>${sim.colleges.map((x) => `<li><a href="/cee/colleges/${collegeSlug(x)}">${esc(x.name)}</a> (${x.seats[sim.program]} seats)</li>`).join("")}</ul>`;
    body += `<h2>Frequently asked questions</h2>` + c.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("");
    write(`cee/colleges/${c.slug}`, page({
      title: c.title, description: c.description, url, body: `<main>${body}${nav}</main>`,
      ogImage: `${SITE}/og-cee.png`, ogImageAlt: "CEE Result 2083: check your rank, score and college chances free with Recruitly Group",
      jsonLd: [
        { "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: college.name, url, address: { "@type": "PostalAddress", ...(college.city ? { addressLocality: college.city } : {}), addressCountry: "NP" } },
        { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      ],
    }));
    collegePages++;
  }

  // ---- Italy hub, trackers and one page per university (data: src/data/italy/generated.json) ----
  const { ITALY, sortCalls, callsFor, scholarshipFor } = await vite.ssrLoadModule("/src/lib/italyIntel.ts");
  const { dateStatus, fmtDate, fmtApprox, STATUS_LABEL } = await vite.ssrLoadModule("/src/lib/italyStatus.ts");
  const { ITALY_META, universityMeta } = await vite.ssrLoadModule("/src/lib/italyMeta.ts");
  const builtNow = new Date();
  const cellDate = (exact, text, approx) => (exact ? fmtDate(exact) : text ? `${text.replace(/\s*\(Expected\)/i, "")} (expected)` : approx ? fmtApprox(approx) : "Not announced");
  const statusText = (x) => { const r = dateStatus(x, builtNow); return r.status !== "closed" && r.daysToDeadline !== null && r.daysToDeadline >= 0 ? `${STATUS_LABEL[r.status]} (${r.daysToDeadline} days left)` : STATUS_LABEL[r.status]; };
  const levelText = (c) => (c.level === "both" ? "Bachelor's and master's" : c.level ? `${c.level[0].toUpperCase()}${c.level.slice(1)}'s` : "");
  const italyNote = `<p>Compiled from our own research. Statuses were calculated on ${fmtDate(builtNow.toISOString().slice(0, 10))}; the live page recalculates them. Always confirm dates on the university or scholarship body's official page.</p>`;
  const crumbLd = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE}${path}` })) });
  const italyPage = (meta, body, crumbs) => write(meta.path.slice(1), page({ title: meta.title, description: meta.description, url: `${SITE}${meta.path}`, body: `<main>${body}${nav}</main>`, jsonLd: [crumbLd(crumbs)] }));
  const italyCalls = sortCalls(ITALY.calls, builtNow);
  let italyCount = 0;

  italyPage(ITALY_META.deadlines, `<h1>Italy university deadlines and application calls (2027/28 intake)</h1><p>${esc(ITALY_META.deadlines.description)}</p>` + table(
    ["University", "Call", "Opens", "Deadline", "Status", "Fee", "English proof", "Academic requirement"],
    italyCalls.map((c) => [{ href: `/study-in-italy/universities/${c.universitySlug}`, text: c.university }, `${c.call}${levelText(c) ? ` (${levelText(c)})` : ""}`, cellDate(c.opens, c.opensText, c.opensApprox), cellDate(c.deadline, c.deadlineText, c.deadlineApprox), statusText(c), c.fee ?? "", c.english ?? "", c.cgpa ?? ""])) + italyNote,
    [["Home", ""], ["Study in Italy", "/study-in-italy"], ["Deadlines", ITALY_META.deadlines.path]]); italyCount++;

  italyPage(ITALY_META.scholarships, `<h1>Italy regional scholarship (DSU) deadlines and documents</h1><p>${esc(ITALY_META.scholarships.description)}</p><p>These windows belong to the ${esc(ITALY.scholarships[0]?.cycle ?? "")} cycle; regional bodies publish a new call each year.</p>` + table(
    ["University", "Regional body", "Documents route", "Opens", "Deadline", "Status"],
    ITALY.scholarships.map((x) => [{ href: `/study-in-italy/universities/${x.universitySlug}`, text: x.university }, x.body ?? "", x.docCategory ?? "", cellDate(x.opens, x.opensText), cellDate(x.deadline, x.deadlineText), statusText(x)])) + italyNote,
    [["Home", ""], ["Study in Italy", "/study-in-italy"], ["Scholarships", ITALY_META.scholarships.path]]); italyCount++;

  italyPage(ITALY_META.universities, `<h1>Italian universities: deadlines, scholarships and guides</h1><p>${esc(ITALY_META.universities.description)}</p><ul>${ITALY.universities.map((u) => `<li><a href="/study-in-italy/universities/${u.slug}">${esc(u.name)}</a>${u.guides.length ? ` (${u.guides.length} guide${u.guides.length > 1 ? "s" : ""})` : ""}</li>`).join("")}</ul>`,
    [["Home", ""], ["Study in Italy", "/study-in-italy"], ["Universities", ITALY_META.universities.path]]); italyCount++;

  const italyGuides = [...new Map(ITALY.universities.flatMap((u) => u.guides.map((g) => [g.slug, { ...g, uni: u.name }]))).values()].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6);
  const italySoon = italyCalls.filter((c) => ["closing-soon", "open", "deadline-set", "upcoming"].includes(dateStatus(c, builtNow).status)).slice(0, 6);
  italyPage(ITALY_META.hub, `<h1>Study in Italy: deadlines, scholarships and university guides</h1><p>${esc(ITALY_META.hub.description)}</p><ul><li><a href="/study-in-italy/deadlines">Deadlines and application calls</a></li><li><a href="/study-in-italy/scholarships">Regional scholarships (DSU)</a></li><li><a href="/study-in-italy/universities">University series</a></li><li><a href="/wisescore">WiseScore: check your chances</a></li></ul>`
    + (italySoon.length ? `<h2>Closing soon and coming up</h2><ul>${italySoon.map((c) => `<li><a href="/study-in-italy/universities/${c.universitySlug}">${esc(c.university)}</a>: ${esc(c.call)}, ${statusText(c)}</li>`).join("")}</ul>` : "")
    + (italyGuides.length ? `<h2>Latest university guides</h2><ul>${italyGuides.map((g) => `<li><a href="/blog/${g.slug}">${esc(g.title)}</a> (${esc(g.uni)})</li>`).join("")}</ul>` : "") + italyNote,
    [["Home", ""], ["Study in Italy", ITALY_META.hub.path]]); italyCount++;

  for (const u of ITALY.universities) {
    const meta = universityMeta(u.name, u.slug), cs = sortCalls(callsFor(u.slug), builtNow), sch = scholarshipFor(u.slug);
    let body = `<h1>${esc(u.name)}: deadlines, scholarship and guides</h1><p>${esc(meta.description)}</p><h2>Application calls</h2>` + (cs.length ? table(["Call", "Opens", "Deadline", "Status", "Fee", "English proof"], cs.map((c) => [c.call, cellDate(c.opens, c.opensText, c.opensApprox), cellDate(c.deadline, c.deadlineText, c.deadlineApprox), statusText(c), c.fee ?? "", c.english ?? ""])) : `<p>No application call recorded yet. <a href="/study-in-italy/deadlines">See all deadlines</a>.</p>`);
    if (sch) body += `<h2>Regional scholarship</h2><ul><li>Regional body: ${esc(sch.body ?? "Not confirmed")}</li><li>Documents route: ${esc(sch.docCategory ?? "Not confirmed")}</li><li>${esc(sch.cycle)} window: ${sch.opens || sch.deadline ? `${fmtDate(sch.opens) ?? "?"} to ${fmtDate(sch.deadline) ?? "?"}` : "Not announced"}</li></ul>` + (sch.requirements.length ? `<ul>${sch.requirements.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : "");
    body += `<h2>Our guides to ${esc(u.name)}</h2>` + (u.guides.length ? `<ul>${u.guides.map((g) => `<li><a href="/blog/${g.slug}">${esc(g.title)}</a></li>`).join("")}</ul>` : `<p>Our guide to this university is coming soon.</p>`) + italyNote;
    italyPage(meta, body, [["Home", ""], ["Study in Italy", "/study-in-italy"], ["Universities", ITALY_META.universities.path], [u.name, meta.path]]); italyCount++;
  }

  console.log(`prerender-content: wrote ${blogs} markdown posts + ${statics} hand-written posts + ${STUDY_COUNTRIES.length} study hubs + ${ceeCount} CEE pages (en + ne) + ${collegePages} college pages + ${italyCount} Italy pages with full static bodies`);
} finally {
  await vite.close();
}
