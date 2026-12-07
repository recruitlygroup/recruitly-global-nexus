/// <reference types="vite/client" />

declare module "virtual:blog-index" {
  import type { BlogFrontmatter } from "@/lib/blog-frontmatter";
  const posts: Array<BlogFrontmatter & { readTimeInMinutes: number }>;
  export default posts;
}
