// Keep in step with scripts/lib/seo-limits.mjs (used at build time for the prerendered HTML).
// Keeps <title> and meta description inside the lengths search engines show. Primary keywords come first in our titles,
// so we drop the brand suffix, then cut at a natural break, and only then at a word.
export const TITLE_MAX = 60;
export const DESC_MAX = 160;
const SUFFIX = /\s*[|–—-]\s*(Recruitly Group)\s*$/;
export function fitTitle(title, max = TITLE_MAX) {
  const t = String(title ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const noBrand = t.replace(SUFFIX, "").trim();
  if (noBrand.length <= max) return noBrand;
  const cut = noBrand.slice(0, max + 1);
  for (const seps of [[": ", " – ", " | ", " - "], [" ("], [", "]]) {
    const br = Math.max(...seps.map((x) => cut.lastIndexOf(x)));
    if (br >= 25) return noBrand.slice(0, br).trim();
  }
  const sp = cut.lastIndexOf(" ");
  return noBrand.slice(0, sp > 25 ? sp : max).replace(/[\s,:;|–-]+$/, "");
}
export function fitDescription(desc, max = DESC_MAX) {
  const d = String(desc ?? "").replace(/\s+/g, " ").trim();
  if (d.length <= max) return d;
  const cut = d.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentence >= 90) return cut.slice(0, sentence + 1);
  const sp = cut.lastIndexOf(" ");
  return cut.slice(0, sp > 90 ? sp : max - 1).replace(/[\s,;:–-]+$/, "") + "…";
}
