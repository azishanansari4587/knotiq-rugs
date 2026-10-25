import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import PostForm from "@/components/admin/blog/PostForm";

export const dynamic = "force-dynamic";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;

  const [post, categories, authors, tags, products, collections] = await Promise.all([
    db.blogPost.findUnique({
      where: { id },
      include: {
        postTags: {
          select: { tagId: true },
        },
      },
    }),
    db.blogCategory.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.blogAuthor.findMany({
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

  if (!post) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PostForm
        initialData={post}
        categories={categories}
        authors={authors}
        tags={tags}
        availableProducts={products}
        availableCollections={collections}
      />
    </div>
  );
}
