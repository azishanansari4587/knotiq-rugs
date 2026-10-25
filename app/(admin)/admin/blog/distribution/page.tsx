import Link from "next/link";
import { db } from "@/lib/db";
import { Share2, ArrowRight, ExternalLink, Sparkles, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const PLATFORMS = [
  { id: "REDDIT", name: "Reddit", color: "text-orange-600 bg-orange-50 border-orange-200" },
  { id: "QUORA", name: "Quora", color: "text-red-700 bg-red-50 border-red-200" },
  { id: "MEDIUM", name: "Medium", color: "text-stone-900 bg-stone-100 border-stone-300" },
  { id: "LINKEDIN", name: "LinkedIn", color: "text-blue-700 bg-blue-50 border-blue-200" },
  { id: "PINTEREST", name: "Pinterest", color: "text-rose-600 bg-rose-50 border-rose-200" },
];

export default async function AdminBlogDistributionPage() {
  const posts = await db.blogPost.findMany({
    where: {
      status: { in: ["PUBLISHED", "SCHEDULED"] },
    },
    include: {
      distributions: true,
      category: { select: { name: true } },
    },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-serif font-semibold text-stone-900">
              Distribution &amp; Syndication Hub
            </h1>
            <Badge variant="outline" className="text-xs bg-amber-50 text-amber-800 border-amber-300">
              Phase 7 Ready
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Repurpose and distribute Knotiq Journal articles across Reddit, Quora, Medium, LinkedIn, and Pinterest with UTM tracking.
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
            Eligible Articles
          </span>
          <div className="text-2xl font-serif font-bold text-stone-900">{posts.length}</div>
          <span className="text-xs text-stone-500">Published &amp; scheduled stories</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
            Target Channels
          </span>
          <div className="text-2xl font-serif font-bold text-stone-900">5 Platforms</div>
          <span className="text-xs text-stone-500">Reddit, Quora, Medium, LinkedIn, Pinterest</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
            Total Syndications
          </span>
          <div className="text-2xl font-serif font-bold text-stone-900">
            {posts.reduce((acc, p) => acc + p.distributions.length, 0)}
          </div>
          <span className="text-xs text-stone-500">Tracked channel distributions</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
            Syndication Coverage
          </span>
          <div className="text-2xl font-serif font-bold text-stone-900">
            {posts.length > 0
              ? `${Math.round(
                  (posts.reduce((acc, p) => acc + p.distributions.filter((d) => d.status === "POSTED").length, 0) /
                    (posts.length * 5)) *
                    100
                )}%`
              : "0%"}
          </div>
          <span className="text-xs text-stone-500">Overall channel reach</span>
        </div>
      </div>

      {/* Distribution Matrix Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-serif text-base font-semibold text-stone-900">
            Cross-Channel Distribution Status
          </h2>
          <span className="text-xs text-stone-500">Assisted content adapters active in Phase 7</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-semibold text-[11px]">
              <tr>
                <th className="p-4">Article</th>
                {PLATFORMS.map((plat) => (
                  <th key={plat.id} className="p-4 text-center">
                    {plat.name}
                  </th>
                ))}
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-stone-50">
                  <td className="p-4 max-w-sm">
                    <Link
                      href={`/admin/blog/${post.id}`}
                      className="font-semibold text-stone-900 hover:text-[#8a5a2b] transition-colors block truncate"
                    >
                      {post.title}
                    </Link>
                    <span className="text-[11px] text-stone-400 font-mono block truncate">
                      /blog/{post.slug}
                    </span>
                  </td>

                  {/* Channel status badges */}
                  {PLATFORMS.map((plat) => {
                    const dist = post.distributions.find((d) => d.platform === plat.id);
                    return (
                      <td key={plat.id} className="p-4 text-center">
                        {dist ? (
                          <Badge
                            variant="outline"
                            className={`text-[10px] uppercase ${
                              dist.status === "POSTED"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                : dist.status === "SKIPPED"
                                ? "bg-stone-100 text-stone-400"
                                : "bg-amber-50 text-amber-700 border-amber-300"
                            }`}
                          >
                            {dist.status}
                          </Badge>
                        ) : (
                          <span className="text-stone-300 text-xs">—</span>
                        )}
                      </td>
                    );
                  })}

                  <td className="p-4 text-right">
                    <Link href={`/admin/blog/${post.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-[#8a5a2b]">
                        Edit <ArrowRight className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}

              {posts.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-stone-500">
                    No published articles available for syndication yet. Write and publish your first article to unlock distribution.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
