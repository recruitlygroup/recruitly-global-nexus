// src/lib/blog-bundled.ts
//
// Public blog reads, with NO network call at runtime.
//  * The small metadata index (title, excerpt, cover, tags, date, read time) comes from the build-time
//    `virtual:blog-index` module (vite-plugins/blogIndex.ts). Lists and search only need this.
//  * A post's long Markdown body is loaded on demand, one file per post, only when that post page is opened.
// Before this, every post body was inlined into one 1.3 MB script that the home page and every blog page downloaded.
//
// A new post still appears only after a rebuild/redeploy (the admin commits the .md file to GitHub, the host rebuilds).

import blogIndex from "virtual:blog-index";
import { parseFrontmatter, type BlogFrontmatter } from "./blog-frontmatter";

export type BlogMeta = BlogFrontmatter & { readTimeInMinutes: number };

const bodyLoaders = import.meta.glob("../content/blogs/*.md", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;

function sortByDateDesc<T extends { date: string | null }>(posts: T[]): T[] {
  return [...posts].sort((a, b) => (b.date ? new Date(b.date).getTime() : 0) - (a.date ? new Date(a.date).getTime() : 0));
}

let sorted: BlogMeta[] | null = null;
/** Published posts' metadata, newest first. Synchronous, tiny, and safe anywhere. */
export function listPublishedPostsBundled(): BlogMeta[] {
  return (sorted ??= sortByDateDesc(blogIndex as BlogMeta[]));
}

/** Metadata of one published post, or null. */
export function getPublishedMetaBundled(slug: string): BlogMeta | null {
  return listPublishedPostsBundled().find((p) => p.slug === slug) ?? null;
}

/** The Markdown body of one post, loaded on demand. Null if the file is missing. */
export async function loadPostBodyBundled(slug: string): Promise<string | null> {
  const load = bodyLoaders[`../content/blogs/${slug}.md`];
  if (!load) return null;
  return parseFrontmatter(await load()).body;
}

/** Roughly estimate reading time in minutes from the markdown body. */
export function estimateReadTimeMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
