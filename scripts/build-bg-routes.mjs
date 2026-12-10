// Writes src/config/bg-routes.json: the public paths that really have a Bulgarian version (/bg/<path>).
// A path is included when its page title has a Bulgarian entry in src/i18n/pageStrings.bg.ts, plus pages
// that translate themselves with tr() (EXTRA below). Re-run after translating a new page: node scripts/build-bg-routes.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(ROOT, "src/i18n/pageStrings.bg.ts"), "utf8");
const body = src.slice(src.indexOf("= {") + 2, src.lastIndexOf("};") + 1);
const PAGE_BG = new Function(`return (${body})`)();
const routes = JSON.parse(readFileSync(join(ROOT, "src/config/market-routes.json"), "utf8"));
// InfoPage routes: App.tsx maps path -> slug, src/data/pages/*.ts maps slug -> seo.title.
const app = readFileSync(join(ROOT, "src/App.tsx"), "utf8");
const slugPath = {};
for (const m of app.matchAll(/<Route path="([^":*]+)"\s+element=\{<InfoPage slug="([a-z0-9-]+)"/g)) slugPath[m[2]] = m[1];
const infoPaths = [];
const heads = {}; // path -> { title, description } in Bulgarian, for the prerendered <head>

for (const f of ["seekers", "employers", "company"]) {
  const t = readFileSync(join(ROOT, `src/data/pages/${f}.ts`), "utf8");
  for (const m of t.matchAll(/^ {2}"?([a-z0-9-]+)"?: \{\s*\n\s*seo: \{ title: "([^"]+)"/gm)) if (PAGE_BG[m[2]] && slugPath[m[1]]) { infoPaths.push(slugPath[m[1]]); const d = t.slice(m.index).match(/description: "([^"]+)"/)?.[1]; heads[slugPath[m[1]]] = { title: PAGE_BG[m[2]], description: PAGE_BG[d] ?? d }; }
}
const EXTRA = ["/jobs", ...infoPaths]; // JobBoard translates itself with tr()
for (const [p, m] of Object.entries(routes)) if (PAGE_BG[m.title]) heads[p] = { title: PAGE_BG[m.title], description: PAGE_BG[m.description] ?? m.description };
heads["/jobs"] = { title: "Международна борса за работа | Проверени обяви в Европа и GCC – Recruitly Group", description: "Разгледайте проверени обяви за работа в Европа и страните от Персийския залив (GCC). Филтрирайте по държава, категория и заплата. Кандидатствайте директно през WhatsApp или чрез защитения ни формуляр." };
const paths = [...new Set([...Object.entries(routes).filter(([, m]) => PAGE_BG[m.title]).map(([p]) => p), ...EXTRA])].sort();
writeFileSync(join(ROOT, "src/config/bg-routes.json"), JSON.stringify(paths, null, 2) + "\n");
writeFileSync(join(ROOT, "scripts/bg-heads.json"), JSON.stringify(heads, null, 2) + "\n");
console.log(`bg-routes: ${paths.length} paths`);
