import { db } from "@/lib/db";
import PostsClient, { BlogItem } from "@/components/admin/blog/PostsClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const [posts, categories, authors] = await Promise.all([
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
    <div className="space-y-6">
      <PostsClient data={formattedPosts} categories={categories} authors={authors} />
    </div>
  );
}
