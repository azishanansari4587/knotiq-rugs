import { db } from "@/lib/db";
import PostForm from "@/components/admin/blog/PostForm";

export const dynamic = "force-dynamic";

export default async function NewBlogPostPage() {
  const [categories, authors, tags, products, collections] = await Promise.all([
    db.blogCategory.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.blogAuthor.findMany({
      where: { isPublic: true },
      select: { id: true, name: true, slug: true, role: true },
      orderBy: { name: "asc" },
    }),
    db.blogTag.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
    db.product.findMany({
      where: { isArchived: false },
      select: {
        id: true,
        name: true,
        slug: true,
        images: { select: { url: true }, take: 1 },
        category: { select: { name: true } },
      },
      orderBy: { name: "asc" },
    }),
    db.collection.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PostForm
        categories={categories}
        authors={authors}
        tags={tags}
        availableProducts={products}
        availableCollections={collections}
      />
    </div>
  );
}
