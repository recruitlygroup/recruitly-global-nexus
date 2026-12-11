// Bulgarian versions of blog posts live in src/content/blogs-bg/<same-slug>.md (frontmatter: title, description, status).
// Only the slugs are known up front (glob keys); a post's text is loaded on demand when /bg/blog/<slug> is opened.
import { normalizePost } from "./blog-frontmatter";

const loaders = import.meta.glob("../content/blogs-bg/*.md", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;

export const BG_BLOG_SLUGS = new Set(Object.keys(loaders).map((k) => k.replace(/^.*\/([^/]+)\.md$/, "$1")));

export interface BgPost { title: string; description: string; body: string }

export async function loadBgPost(slug: string): Promise<BgPost | null> {
  const load = loaders[`../content/blogs-bg/${slug}.md`];
  if (!load) return null;
  const p = normalizePost(slug, await load());
  return { title: p.title, description: p.excerpt ?? p.title, body: p.body };
}
