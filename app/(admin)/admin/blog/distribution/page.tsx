// @ts-nocheck
import { db } from "@/lib/db";
import DistributionClient from "@/components/admin/blog/DistributionClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogDistributionPage() {
  const posts = await db.blogPost.findMany({
    where: {
      status: { in: ["PUBLISHED", "SCHEDULED", "DRAFT"] },
    },
    include: {
      distributions: true,
      category: { select: { name: true } },
    },
    orderBy: { publishedAt: "desc" },
  });

  return <DistributionClient posts={posts as any} />;
}
