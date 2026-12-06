// scripts/build-italy-intel.mjs — runs in `prebuild`.
//
// Builds src/data/italy/generated.json, the single fast, static source for the Italy deadline / scholarship / university pages
// and for WiseScore's Italy results. Inputs:
//   1. src/data/italy/{universities,calls.base,scholarships.base}.json  (imported from the research workbook by scripts/italy-import-xlsx.py)
//   2. Blog posts in src/content/blogs/*.md:
//        - automatic: Italy guides are linked to the university named in their title / tags (no front matter needed)
//        - explicit:  `italy_*` front-matter keys UPDATE or ADD a deadline / scholarship (see docs/italy-blog-frontmatter.md)
// Dates only ever come from the workbook or explicit front matter, never guessed from article text.
// Status (open / closed / upcoming) is NOT stored: it is computed from dates at render time so it never goes stale.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(ROOT, "src/data/italy");
const BLOGS = join(ROOT, "src/content/blogs");
const read = (n) => JSON.parse(readFileSync(join(DATA, n), "utf8"));

const warnings = [];
const warn = (m) => { warnings.push(m); console.warn("  italy-intel warning:", m); };

const stripAcc = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const SYN = { padua: "padova", genoa: "genova", florence: "firenze", naples: "napoli", turin: "torino", milan: "milano", rome: "roma", venice: "venezia" };
const key = (s) => {
  let t = stripAcc(String(s)).toLowerCase().replace(/&/g, " and ").replace(/\(.*?\)/g, " ");
  t = t.replace(/\bdell['`’]/g, " ").replace(/["'`’]/g, "");
  t = t.replace(/\b(universita|university|univesity|degli|studi|di|del|della|delle|dei|of|the)\b/g, " ");
  t = t.replace(/[^a-z0-9]+/g, " ").trim();
  return t.split(" ").map((w) => SYN[w] ?? w).join(" ");
};
const slugify = (n) => stripAcc(n).toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const universities = read("universities.json").map((u) => ({ ...u, guides: [] }));
const bySlug = new Map(universities.map((u) => [u.slug, u]));
const keyToSlug = new Map();
for (const u of universities) for (const n of [u.name, ...(u.aliases ?? [])]) keyToSlug.set(key(n), u.slug);

const resolveUni = (raw) => {
  const k = key(raw);
  if (keyToSlug.has(k)) return bySlug.get(keyToSlug.get(k));
  const u = { slug: slugify(raw), name: String(raw).trim(), aliases: [], guides: [] };   // a new university appears automatically
  universities.push(u); bySlug.set(u.slug, u); keyToSlug.set(k, u.slug);
  warn(`new university created from blog front matter: "${raw}" (check the spelling or add an alias)`);
  return u;
};

const scalar = (raw) => {
  const t = raw.trim();
  if (t === "" || t === "null" || t === "~") return null;
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) return t.slice(1, -1).replace(/\\"/g, '"');
  return t;
};
const parseFm = (raw) => {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const fm = {}; let listKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    const li = line.match(/^\s+-\s+(.*)$/);
    if (li && listKey) { (fm[listKey] ??= []).push(scalar(li[1])); continue; }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    listKey = null;
    if (kv[2].trim() === "") { listKey = kv[1]; fm[listKey] = []; continue; }
    const v = kv[2].trim();
    fm[kv[1]] = v.startsWith("[") && v.endsWith("]") ? v.slice(1, -1).split(",").map((x) => scalar(x)).filter(Boolean) : scalar(v);
  }
  return fm;
};
const validDate = (v) => { if (v == null) return null; const s = String(v); if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || isNaN(Date.parse(s + "T00:00:00Z"))) return undefined; return s; };

const calls = read("calls.base.json").map((c) => ({ ...c }));
const scholarships = read("scholarships.base.json").map((s) => ({ ...s }));
const labelKey = (l) => String(l ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");

const posts = [];
for (const f of readdirSync(BLOGS).filter((x) => x.endsWith(".md"))) {
  const fm = parseFm(readFileSync(join(BLOGS, f), "utf8"));
  if (!fm || fm.status !== "published") continue;
  posts.push({ file: f, fm, slug: fm.slug || f.replace(/\.md$/, ""), title: fm.title || f, date: fm.date || null, category: fm.category || null, updated: fm.last_modified || fm.date || "" });
}
posts.sort((a, b) => String(a.updated).localeCompare(String(b.updated)));   // later edits win when two posts update the same call

const italyish = (p) => /italy|italian|university updates/i.test(`${p.category} ${(p.fm.tags ?? []).join(" ")} ${p.title}`);

// automatic guide links: university named in the title or tags (longest match wins, so "Milan" never claims "Politecnico di Milano")
const phraseIn = (hay, k) => k.length >= 4 && ` ${hay} `.includes(` ${k} `);
for (const p of posts) {
  if (!italyish(p) && !p.fm.italy_university) continue;
  const hits = new Set();
  if (p.fm.italy_university) hits.add(resolveUni(p.fm.italy_university).slug);
  else {
    const hay = key(`${p.title} ${(p.fm.tags ?? []).join(" ")}`);
    const matched = [...keyToSlug.entries()].filter(([k]) => phraseIn(hay, k));
    for (const [k, slug] of matched) if (!matched.some(([k2]) => k2 !== k && k2.includes(k))) hits.add(slug);
  }
  for (const slug of hits) bySlug.get(slug).guides.push({ slug: p.slug, title: p.title, date: p.date, category: p.category });
}

let updates = 0;
for (const p of posts) {
  const fm = p.fm;
  if (!fm.italy_university || !(fm.italy_deadline || fm.italy_opens || fm.italy_type)) continue;
  const type = fm.italy_type || "call";
  const opens = validDate(fm.italy_opens), deadline = validDate(fm.italy_deadline);
  if (opens === undefined || deadline === undefined) { warn(`${p.file}: italy_opens / italy_deadline must be YYYY-MM-DD, update skipped`); continue; }
  if (opens && deadline && deadline < opens) { warn(`${p.file}: deadline is before opening date, update skipped`); continue; }
  const uni = resolveUni(fm.italy_university);   // resolved only after the dates validate, so a typo never creates a university
  const stamp = { source: "blog", blogSlug: p.slug, updatedAt: p.updated || null };

  if (type === "scholarship") {
    const cur = scholarships.find((s) => s.universitySlug === uni.slug);
    const patch = { body: fm.italy_body ?? undefined, docCategory: fm.italy_docs ?? undefined, opens: opens ?? undefined, deadline: deadline ?? undefined, note: fm.italy_note ?? undefined, cycle: fm.italy_cycle ?? undefined };
    if (opens) patch.opensText = null;
    if (deadline) patch.deadlineText = null;
    const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    if (cur) Object.assign(cur, clean, stamp);
    else scholarships.push({ id: `${uni.slug}-dsu`, university: uni.name, universitySlug: uni.slug, body: null, portalListed: true, docCategory: null, requirements: [], opens: null, opensText: null, deadline: null, deadlineText: null, cycle: "2027/28", ...clean, ...stamp });
    updates++; continue;
  }

  const label = fm.italy_call || null;
  const level = ["bachelor", "master", "both"].includes(fm.italy_level) ? fm.italy_level : null;
  const forUni = calls.filter((c) => c.universitySlug === uni.slug);
  const cur = label ? forUni.find((c) => labelKey(c.call) === labelKey(label)) : (forUni.length === 1 ? forUni[0] : null);
  const patch = { level: level ?? undefined, fee: fm.italy_fee ?? undefined, english: fm.italy_english ?? undefined, cgpa: fm.italy_cgpa ?? undefined, note: fm.italy_note ?? undefined, opens: opens ?? undefined, deadline: deadline ?? undefined, intake: fm.italy_intake ?? undefined };
  if (opens) { patch.opensText = null; patch.opensApprox = null; }
  if (deadline) { patch.deadlineText = null; patch.deadlineApprox = null; }
  const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
  if (cur) Object.assign(cur, clean, stamp);
  else calls.push({ id: `${uni.slug}-${slugify(label || "main-call")}-blog`, university: uni.name, universitySlug: uni.slug, call: label || "Main call", level: null, fee: null, english: null, opens: null, opensText: null, deadline: null, deadlineText: null, cgpa: null, intake: "2027/28", ...clean, ...stamp });
  updates++;
}

for (const u of universities) u.guides.sort((a, b) => String(b.date).localeCompare(String(a.date)));
universities.sort((a, b) => a.name.localeCompare(b.name));
const out = { generatedAt: new Date().toISOString(), universities, calls, scholarships, warnings };
writeFileSync(join(DATA, "generated.json"), JSON.stringify(out, null, 1));
const linked = universities.filter((u) => u.guides.length).length;
console.log(`italy-intel: ${universities.length} universities (${linked} with guides) · ${calls.length} calls · ${scholarships.length} scholarships · ${updates} blog update(s) · ${warnings.length} warning(s)`);
