// Build-time blog index. Reads src/content/blogs/*.md once at build and exposes ONLY the small metadata
// (title, excerpt, cover, tags, date, read time) as `virtual:blog-index`. The long post bodies are NOT in this
// module: pages load a single post's body on demand (see src/lib/blog-bundled.ts). Drafts are left out entirely.
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { normalizePost } from "../src/lib/blog-frontmatter";

const VIRTUAL = "virtual:blog-index";
const RESOLVED = "\0" + VIRTUAL;

export default function blogIndex(): Plugin {
  const dir = path.resolve(__dirname, "../src/content/blogs");
  return {
    name: "recruitly-blog-index",
    resolveId(id) { return id === VIRTUAL ? RESOLVED : null; },
    load(id) {
      if (id !== RESOLVED) return null;
      const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md")) : [];
      const posts = files.map((f) => {
        this.addWatchFile(path.join(dir, f));
        const p = normalizePost(f.replace(/\.md$/, ""), fs.readFileSync(path.join(dir, f), "utf8"));
        const words = p.body.trim().split(/\s+/).filter(Boolean).length;
        const { body: _body, ...meta } = p;
        return { ...meta, readTimeInMinutes: Math.max(1, Math.round(words / 200)) };
      }).filter((p) => p.status === "published");
      return `export default ${JSON.stringify(posts)};`;
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(dir) && file.endsWith(".md")) {
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
      }
    },
  };
}
