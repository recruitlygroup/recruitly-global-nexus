import { useRef, useMemo, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import DOMPurify from "dompurify";
import { format } from "date-fns";
import { useHashnodePost } from "@/hooks/useHashnodeBlog";
import { useSEO } from "@/hooks/useSEO";
import { useTr } from "@/i18n/useTr";
import { BG_BLOG_SLUGS, loadBgPost } from "@/lib/blog-bg";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import TableOfContents from "@/components/blog/TableOfContents";
import SocialShareBar from "@/components/blog/SocialShareBar";
import BackToTop from "@/components/blog/BackToTop";
import EndOfPostCTA from "@/components/blog/EndOfPostCTA";
import RelatedPosts from "@/components/blog/RelatedPosts";

const BlogPostSkeleton = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
    <Skeleton className="h-8 w-32 mb-8" />
    <Skeleton className="h-12 w-full mb-4" />
    <Skeleton className="h-12 w-3/4 mb-6" />
    <div className="flex gap-4 mb-8">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-24" />
    </div>
    <Skeleton className="w-full h-96 rounded-2xl mb-12" />
    <div className="space-y-4">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  </div>
);

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { post: basePost, loading: baseLoading, error } = useHashnodePost(slug || "");
  const { tr, lang } = useTr();
  // Bulgarian version of this post (src/content/blogs-bg), when it exists and Bulgarian is selected.
  const wantBg = lang === "bg" && !!slug && BG_BLOG_SLUGS.has(slug);
  const [bg, setBg] = useState<{ slug: string; title: string; description: string; html: string } | null>(null);
  useEffect(() => {
    if (!wantBg || !slug) return;
    let cancelled = false;
    (async () => {
      const [p, { marked }] = await Promise.all([loadBgPost(slug), import("marked")]);
      if (!cancelled && p) setBg({ slug, title: p.title, description: p.description, html: marked.parse(p.body, { async: false }) as string });
    })();
    return () => { cancelled = true; };
  }, [wantBg, slug]);
  const bgReady = wantBg && bg?.slug === slug;
  const loading = baseLoading || (wantBg && !bgReady);
  const post = basePost && bgReady && bg ? { ...basePost, title: bg.title, brief: bg.description, content: { html: bg.html } } : basePost;
  const seoUrl = `https://www.recruitlygroup.com/blog/${slug ?? ""}`;
  useSEO({
    title: post ? `${post.title} | Recruitly Group` : "Blog | Recruitly Group",
    description: (post?.brief || post?.title || "Recruitly Group blog").slice(0, 160),
    canonicalUrl: seoUrl,
    ogType: "article",
    noIndex: !loading && !post,
    structuredData: post ? {
      "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.brief || undefined,
      datePublished: new Date(post.publishedAt) > new Date() ? new Date().toISOString() : post.publishedAt, mainEntityOfPage: seoUrl,
      author: { "@type": "Organization", name: "Recruitly Group" },
      publisher: { "@type": "Organization", name: "Recruitly Group", url: "https://www.recruitlygroup.com" },
    } : undefined,
  });
  const contentRef = useRef<HTMLDivElement>(null);

  // Sanitize HTML content to prevent XSS attacks - must be before any early returns
  const sanitizedHtml = useMemo(() => {
    if (!post?.content?.html) return "";
    return DOMPurify.sanitize(post.content.html, {
      ALLOWED_TAGS: [
        'p', 'br', 'strong', 'em', 'b', 'i', 'u', 's', 'a', 
        'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
        'code', 'pre', 'blockquote',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'span', 'div', 'hr', 'sub', 'sup', 'mark'
      ],
      ALLOWED_ATTR: ['href', 'title', 'class', 'id', 'target', 'rel'],
      FORBID_TAGS: ['img', 'figure', 'figcaption', 'picture', 'svg'],
      ALLOW_DATA_ATTR: false
    });
  }, [post?.content?.html]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <BlogPostSkeleton />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">
            Article Not Found
          </h1>
          <p className="text-muted-foreground mb-8">
            The article you're looking for doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate("/blog")} variant="outline">
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="min-h-screen bg-background">
      <article className="pt-8 pb-12">
        {/* Back Button */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <Button
            onClick={() => navigate("/blog")}
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            {tr("Back to Blog", "Към блога")}
          </Button>
        </div>

        {(
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-[44rem] mx-auto px-4 sm:px-6 lg:px-8 mb-10"
          >
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4 leading-snug">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {post.author.name}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {lang === "bg" ? new Date(post.publishedAt).toLocaleDateString("bg-BG", { year: "numeric", month: "long", day: "numeric" }) : format(new Date(post.publishedAt), "MMMM d, yyyy")}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {post.readTimeInMinutes} {tr("min read", "мин. четене")}
              </span>
            </div>
          </motion.div>
        )}

        {/* Table of Contents */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <TableOfContents contentRef={contentRef} />
        </div>

        {/* Article Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="max-w-[44rem] mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div
            ref={contentRef}
            className="hashnode-content-wrapper blog-prose"
            dangerouslySetInnerHTML={{
              __html: sanitizedHtml,
            }}
          />

          {/* Social Share Bar */}
          <SocialShareBar title={post.title} url={currentUrl} />
        </motion.div>
      </article>

      {/* End of Post CTA */}
      <section className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <EndOfPostCTA title={post.title} tags={post.tags} />
        </div>
      </section>

      {/* Related Posts */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <RelatedPosts currentPostId={post.id} currentPostTitle={post.title} currentPostTags={post.tags} />
      </section>

      {/* Back to Top Button */}
      <BackToTop />
    </div>
  );
};

export default BlogPost;
