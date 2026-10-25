import { db } from "@/lib/db";
import AuthorsClient from "@/components/admin/blog/AuthorsClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogAuthorsPage() {
  const authors = await db.blogAuthor.findMany({
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <AuthorsClient authors={authors} />
    </div>
  );
}
