import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { getCanonicalUrl } from "@/lib/seo";
import { BookOpen, Calendar, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "The Knotiq Journal | Artisan Rug Guides, Craft & Design",
  description:
    "Explore the Knotiq Journal. Master weaver insights, hand-knotted carpet guides, luxury wool care, and interior styling inspirations from Bhadohi to your home.",
  alternates: {
    canonical: getCanonicalUrl("/blog"),
  },
  openGraph: {
    title: "The Knotiq Journal | Artisan Rug Craft & Design",
    description: "Insights on handcrafted luxury rugs, weaving traditions, and mindful interior living.",
    url: getCanonicalUrl("/blog"),
    type: "website",
  },
};

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await (db as any).blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#faf7f2] text-[#1f1b16] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-16 border-b border-[#e6dfd6] pb-12">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-3">
            Atelier Chronicles
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-4">
            The Knotiq Journal
          </h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Stories from the heart of Indian rugmaking. Discover the craftsmanship behind every knot,
            expert care rituals, and architectural design inspirations.
          </p>
        </header>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post: any) => (
              <article
                key={post.id}
                className="bg-white border border-[#e6dfd6] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                {post.coverImage && (
                  <div className="relative aspect-16/10 bg-stone-100 overflow-hidden">
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 mb-3">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                      <span>•</span>
                      <span>{post.author}</span>
                    </div>
                    <h2 className="font-serif text-xl font-medium text-stone-900 mb-3 hover:text-[#8a5a2b] transition-colors line-clamp-2">
                      <Link href={`/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h2>
                    {post.excerpt && (
                      <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-6 line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                  <div className="pt-4 border-t border-stone-100">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8a5a2b] hover:text-[#6e461f]"
                    >
                      Read Article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-12 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-stone-100 text-[#8a5a2b] flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-stone-900 mb-2">
              Stories from the Loom
            </h2>
            <p className="text-stone-600 text-sm leading-relaxed mb-6">
              Our inaugural master weaver narratives, wool grade comparisons, and room sizing masterclasses are coming soon. In the meantime, explore our carpet journeys and artisan profiles.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/journey"
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
              >
                Journey of Knotiq
              </Link>
              <Link
                href="/care-guide"
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-stone-300 text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 transition-colors"
              >
                Rug Care Guide
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
