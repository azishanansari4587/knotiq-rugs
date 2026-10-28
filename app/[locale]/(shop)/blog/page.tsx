import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { BookOpen, ArrowRight } from "lucide-react";
import {
  getPublishedPosts,
  getFeaturedPost,
  getAllCategories,
  getShopCollectionProducts,
} from "@/actions/blog-public";
import { getCanonicalUrl, SITE_URL } from "@/lib/seo";
import { PostCard, PostCardSkeleton } from "@/components/blog/PostCard";
import { CategoryChips, BlogSearchBar, BlogPagination } from "@/components/blog/BlogControls";
import TrackedProductLink from "@/components/blog/TrackedProductLink";
import Newsletter from "@/components/layout/Newsletter";
import { db } from "@/lib/db";

export const revalidate = 3600; // 1h fallback; on-demand revalidation on publish

import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface BlogPageProps {
  params: Promise<{ locale?: string }>;
  searchParams: Promise<{ page?: string; q?: string }>;
}

export async function generateMetadata({ params, searchParams }: BlogPageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const { page, q } = await searchParams;
  const pageNum = parseInt(page || "1") || 1;
  const basePath = pageNum > 1 ? `/blog?page=${pageNum}` : "/blog";
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates(basePath, locale);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "مدونة نوتيك راجز | مقالات السجاد اليدوي وتصاميم الديكور المعماري | Knotiq Rugs" : "The Knotiq Journal | Artisan Rug Guides, Craft & Design";
  const description = isAr ? "مقالات متخصصة في كثافة العقد، خامات الصوف والحرير، إرشادات اختيار مقاسات السجاد، ورعاية التحف المنسوجة يدوياً." : "Master weaver insights, hand-knotted carpet guides, luxury wool care rituals, and interior styling inspirations — from Bhadohi to your home.";

  const hasFilterOrSearch = Boolean(q || pageNum > 1);

  return {
    title,
    description,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
      types: {
        "application/rss+xml": `${SITE_URL}/blog/rss.xml`,
        "application/atom+xml": `${SITE_URL}/blog/atom.xml`,
        "application/feed+json": `${SITE_URL}/blog/feed.json`,
      },
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      ...ogLocales,
      type: "website",
    },
    ...(hasFilterOrSearch && { robots: { index: false, follow: true } }),
  };
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { page, q } = await searchParams;
  const pageNum = Math.max(1, parseInt(page || "1") || 1);

  // Text search: server-side DB filter (basic — upgrade to full-text later)
  let postsResult;
  if (q?.trim()) {
    const searchTerm = q.trim();
    const [posts, total] = await Promise.all([
      (db.blogPost as any).findMany({
        where: {
          isPublished: true,
          publishedAt: { lte: new Date() },
          OR: [
            { title: { contains: searchTerm } },
            { excerpt: { contains: searchTerm } },
          ],
        },
        orderBy: { publishedAt: "desc" },
        take: 12,
        select: {
          id: true, title: true, slug: true, excerpt: true,
          coverImage: true, coverImageAlt: true, author: true,
          readingTimeMin: true, publishedAt: true, updatedAt: true,
          keyTakeaways: true, faq: true, relatedProductIds: true,
          relatedCollectionIds: true,
          authorRef: { select: { name: true, slug: true, avatar: true } },
          category: { select: { name: true, slug: true } },
          postTags: { select: { tag: { select: { name: true, slug: true } } } },
        },
      }),
      db.blogPost.count({
        where: {
          isPublished: true, publishedAt: { lte: new Date() },
          OR: [{ title: { contains: searchTerm } }, { excerpt: { contains: searchTerm } }],
        },
      }),
    ]);
    postsResult = { posts, total, totalPages: Math.ceil(total / 12), page: 1 };
  } else {
    postsResult = await getPublishedPosts(pageNum);
  }

  const [featured, categories, shopProducts] = await Promise.all([
    pageNum === 1 && !q ? getFeaturedPost() : Promise.resolve(null),
    getAllCategories(),
    pageNum === 1 && !q ? getShopCollectionProducts(6) : Promise.resolve([]),
  ]);

  const { posts, total, totalPages } = postsResult;
  // If featured post is in the grid, skip it to avoid duplication
  const gridPosts = featured ? posts.filter((p: any) => p.id !== featured.id) : posts;

  return (
    <>
      {/* Breadcrumb JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: "Journal", item: getCanonicalUrl("/blog") },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />

      <div className="min-h-screen bg-bg">
        {/* ── Hero / Masthead ─────────────────────────────────────────── */}
        <header className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 border-b border-line">
          <div className="max-w-7xl mx-auto">
            <p className="text-eyebrow text-accent-terracotta mb-3">Atelier Chronicles</p>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-display-2 font-serif font-medium text-ink">
                  The Knotiq Journal
                </h1>
                <p className="text-body text-ink-muted mt-3 max-w-xl">
                  Stories from the heart of Indian rugmaking — master weaver insights,
                  hand-knotted carpet guides, and mindful interior living.
                </p>
              </div>
              <BlogSearchBar defaultValue={q} />
            </div>

            {/* Category chips */}
            {categories.length > 0 && (
              <div className="mt-8">
                <CategoryChips categories={categories} activeSlug={null} />
              </div>
            )}
          </div>
        </header>

        <main id="blog-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Search results label */}
          {q && (
            <p className="mb-8 text-ink-muted text-sm">
              {total} result{total !== 1 ? "s" : ""} for <strong className="text-ink">"{q}"</strong>
              {" — "}
              <Link href="/blog" className="underline hover:text-ink">clear search</Link>
            </p>
          )}

          {/* ── Featured post hero ────────────────────────────────────── */}
          {featured && pageNum === 1 && !q && (
            <section aria-label="Featured article" className="mb-14">
              <PostCard post={featured as any} featured priority />
            </section>
          )}

          {/* ── Grid ──────────────────────────────────────────────────── */}
          {gridPosts.length > 0 ? (
            <section aria-label="All articles">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post: any, i: number) => (
                  <PostCard key={post.id} post={post} priority={i < 3} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && !q && (
                <div className="mt-14">
                  <BlogPagination page={pageNum} totalPages={totalPages} basePath="/blog" />
                </div>
              )}
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-surface-raised p-12 text-center max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-full bg-surface text-accent-terracotta flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <h2 className="font-serif text-2xl font-medium text-ink mb-2">
                {q ? "No articles found" : "Stories from the Loom — Coming Soon"}
              </h2>
              <p className="text-ink-muted text-sm leading-relaxed mb-6">
                {q
                  ? `We couldn't find articles matching "${q}". Try a different term or browse all articles.`
                  : "Master weaver narratives, wool grade comparisons, and room sizing masterclasses are on their way."}
              </p>
              {q ? (
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-ink text-ink-on-dark text-xs font-bold uppercase tracking-widest rounded-full hover:bg-accent-navy transition-colors"
                >
                  Browse all articles
                </Link>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link href="/journey" className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-ink text-ink-on-dark text-xs font-bold uppercase tracking-widest hover:bg-accent-navy transition-colors">
                    Journey of Knotiq
                  </Link>
                  <Link href="/care-guide" className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-line text-ink text-xs font-bold uppercase tracking-widest hover:bg-surface transition-colors">
                    Rug Care Guide
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* ── Shop the Collection strip ─────────────────────────────── */}
          {shopProducts.length > 0 && pageNum === 1 && !q && (
            <section aria-labelledby="shop-strip-heading" className="mt-20 pt-14 border-t border-line">
              <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
                <div>
                  <p className="text-eyebrow text-accent-terracotta mb-2">From the Studio</p>
                  <h2 id="shop-strip-heading" className="font-serif text-2xl font-medium text-ink">
                    Shop the Collection
                  </h2>
                </div>
                <Link
                  href="/rugs"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent-terracotta hover:text-accent-navy transition-colors"
                >
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {shopProducts.map((product: any) => {
                  const img = product.images?.[0];
                  return (
                    <TrackedProductLink
                      key={product.id}
                      href={`/product/${product.slug}`}
                      productSlug={product.slug}
                      source="blog_shop_strip"
                      className="group block rounded-xl overflow-hidden border border-line bg-surface-raised hover:shadow-md transition-shadow"
                    >
                      <div className="relative aspect-square bg-surface overflow-hidden">
                        {img ? (
                          <Image
                            src={img.url}
                            alt={img.altText || product.name}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-ink-muted/30">
                            <BookOpen className="w-8 h-8" />
                          </div>
                        )}
                      </div>
                      <p className="px-3 py-2 text-xs font-medium text-ink truncate">
                        {product.name}
                      </p>
                    </TrackedProductLink>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── Newsletter CTA ────────────────────────────────────────── */}
          {pageNum === 1 && (
            <section className="mt-20" aria-label="Newsletter subscription">
              <Newsletter source="BLOG_INDEX" />
            </section>
          )}
        </main>
      </div>
    </>
  );
}
