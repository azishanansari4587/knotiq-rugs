import { db } from "@/lib/db";
import TagsClient from "@/components/admin/blog/TagsClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogTagsPage() {
  const tags = await db.blogTag.findMany({
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <TagsClient tags={tags} />
    </div>
  );
}
