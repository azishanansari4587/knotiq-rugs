// @ts-nocheck
import { db } from "@/lib/db";
import { getBlogAnalyticsOverview } from "@/actions/admin-blog";
import PostsClient, { BlogItem } from "@/components/admin/blog/PostsClient";
import BlogAnalyticsDashboard from "@/components/admin/blog/BlogAnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const [posts, categories, authors, analyticsData] = await Promise.all([
    db.blogPost.findMany({
      include: {
        category: { select: { id: true, name: true } },
        authorRef: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.blogCategory.findMany({
      select: { id: true, name: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.blogAuthor.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    getBlogAnalyticsOverview().catch(() => ({
      totalViews: 0,
      totalProductClicks: 0,
      totalPosts: 0,
      topPosts: [],
      utmByPlatform: {},
      distributions: [],
      newsletterTotalFromBlog: 0,
      newsletterRecentFromBlog: [],
      inquiryTotalFromBlog: 0,
      inquiryRecentFromBlog: [],
    })),
  ]);

  const formattedPosts: BlogItem[] = posts.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    coverImage: p.coverImage,
    coverImageAlt: p.coverImageAlt,
    status: p.status as any,
    category: p.category,
    authorRef: p.authorRef,
    author: p.author,
    wordCount: p.wordCount,
    readingTimeMin: p.readingTimeMin,
    seoScore: p.seoScore,
    isPublished: p.isPublished,
    publishedAt: p.publishedAt.toISOString(),
    scheduledAt: p.scheduledAt ? p.scheduledAt.toISOString() : null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-8">
      {/* Blog Analytics Overview */}
      <section aria-label="Blog Analytics Dashboard">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-serif font-semibold text-stone-900 tracking-tight">
              Blog Performance & Attribution
            </h2>
            <p className="text-xs text-stone-500">
              Real-time reader engagement, outbound shop clicks, newsletter signups, and quote conversions.
            </p>
          </div>
        </div>
        <BlogAnalyticsDashboard data={analyticsData} />
      </section>

      {/* Articles Management & Toolbar */}
      <section aria-label="Articles Management">
        <PostsClient data={formattedPosts} categories={categories} authors={authors} />
      </section>
    </div>
  );
}
