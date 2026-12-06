import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { relatedPosts as relatedPostsFor } from "@/lib/blogLinks";
import { BlogPost } from "@/hooks/useHashnodeBlog";
import { useHashnodeBlog } from "@/hooks/useHashnodeBlog";
import { useMemo } from "react";
import { format } from "date-fns";

interface RelatedPostsProps {
  currentPostId: string;
  currentPostTitle: string;
  currentPostTags?: string[];
}

const RelatedPosts = ({ currentPostId, currentPostTitle, currentPostTags }: RelatedPostsProps) => {
  // Look across ALL posts (not just the latest ten); same category and tags rank first.
  const { posts, loading } = useHashnodeBlog(100000);
  const relatedPosts = useMemo(() => {
    const found = relatedPostsFor({ id: currentPostId, title: currentPostTitle, tags: currentPostTags }, posts, 3);
    if (found.length >= 3) return found;
    const rest = posts.filter((p) => p.id !== currentPostId && !found.includes(p)).slice(0, 3 - found.length);
    return [...found, ...rest];
  }, [posts, currentPostId, currentPostTitle, currentPostTags]);

  if (loading || relatedPosts.length === 0) {
    return null;
  }

  return (
    <section className="py-12 border-t border-border/50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-2xl font-bold text-foreground mb-8">
          Related Articles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <Link to={`/blog/${post.slug}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="block">
              {/* Cover Image */}
              {post.coverImage?.url && (
                <div className="relative aspect-video mb-4 rounded-xl overflow-hidden">
                  <img
                    src={post.coverImage.url}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              )}

              {/* Content */}
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <span>{format(new Date(post.publishedAt), "MMM d, yyyy")}</span>
                  <span>•</span>
                  <span>{post.readTimeInMinutes} min read</span>
                </div>

                <h3 className="font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2 mb-2">
                  {post.title}
                </h3>

                <p className="text-sm text-muted-foreground line-clamp-2">
                  {post.brief}
                </p>

                <div className="flex items-center gap-1 text-accent text-sm font-medium mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  Read more
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default RelatedPosts;
