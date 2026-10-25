import { db } from "@/lib/db";
import CategoriesClient from "@/components/admin/blog/CategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogCategoriesPage() {
  const categories = await db.blogCategory.findMany({
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <CategoriesClient categories={categories} />
    </div>
  );
}
