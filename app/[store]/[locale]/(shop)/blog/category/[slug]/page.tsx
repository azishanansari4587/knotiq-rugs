import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPostsByCategory, getAllCategories } from "@/actions/blog-public";
import { getCanonicalUrl, buildAlternates, SITE_URL } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { PostCard } from "@/components/blog/PostCard";
import { CategoryChips, BlogPagination } from "@/components/blog/BlogControls";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { db } from "@/lib/db";
import Image from "next/image";

interface Props {
  params: Promise<{ store?: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { store: rawStore = "www", slug, locale = "en" } = (await params) as any;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const result = await getPostsByCategory(slug);
  if (!result) return { title: "Category Not Found | Knotiq Journal" };

  const { category, shouldIndex } = result;
  const title = category.metaTitle || `${category.name} — The Knotiq Journal`;
  const description =
    category.metaDesc ||
    category.description ||
    `Browse all ${category.name} articles in The Knotiq Journal.`;

  return {
    title,
    description,
    alternates: { canonical: getCanonicalUrl(`/blog/category/${category.slug}`) },
    robots: shouldIndex ? undefined : { index: false },
    openGraph: { title, description, url: getCanonicalUrl(`/blog/category/${category.slug}`) },
  };
}

export const revalidate = 86400; // 24-hour ISR cache
export const dynamicParams = true; // Fast 404 for unknown categories

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const categories = await db.blogCategory.findMany({
      select: { slug: true },
    });
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const cat of categories) {
        if (cat.slug) {
          params.push({ locale, slug: cat.slug });
        }
      }
    }
    return params;
  } catch {
    return [];
  }
}

export default async function CategoryArchivePage({ params, searchParams }: Props) {
  const { store: rawStore = "www", slug, locale = "en" } = (await params) as any;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const { page } = await searchParams;
  const pageNum = Math.max(1, parseInt(page || "1") || 1);

  const [result, categories] = await Promise.all([
    getPostsByCategory(slug, pageNum),
    getAllCategories(),
  ]);

  if (!result) notFound();

  const featuredRugs = await db.product.findMany({
    where: { isArchived: false },
    take: 3,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      construction: true,
      images: { take: 1, select: { url: true, altText: true } },
    },
  });

  const { category, posts, total, totalPages } = result;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Journal", item: getCanonicalUrl("/blog") },
      { "@type": "ListItem", position: 3, name: category.name, item: getCanonicalUrl(`/blog/category/${category.slug}`) },
    ],
  };

  return (
    <>


      <div className="min-h-screen bg-bg">
        <header className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 border-b border-line">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 pb-2 border-b border-line">
              <Breadcrumbs
                items={[
                  { name: "Home", href: "/" },
                  { name: "Blog", href: "/blog" },
                  { name: category.name },
                ]}
                locale={locale}
                renderJsonLd={true}
              />
            </div>
            <p className="text-eyebrow text-accent-terracotta mb-2">Category</p>
            <h1 className="text-display-2 font-serif font-medium text-ink">{category.name}</h1>
            {category.description && (
              <p className="text-body text-ink-muted mt-3 max-w-xl">{category.description}</p>
            )}
            <p className="text-xs text-ink-muted mt-2">{total} article{total !== 1 ? "s" : ""}</p>

            {categories.length > 0 && (
              <div className="mt-8">
                <CategoryChips categories={categories as any} activeSlug={category.slug} />
              </div>
            )}
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {posts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post: any, i: number) => (
                  <PostCard key={post.id} post={post} priority={i < 3} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-14">
                  <BlogPagination
                    page={pageNum}
                    totalPages={totalPages}
                    basePath={`/blog/category/${category.slug}`}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-ink-muted">
              <p className="font-serif text-2xl mb-2">No articles yet</p>
              <p className="text-sm mb-6">Check back soon for articles in this category.</p>
              <Link href="/blog" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent-terracotta hover:text-accent-navy transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" /> All articles
              </Link>
            </div>
          )}
                  {/* Featured Handcrafted Rugs from Atelier */}
          {featuredRugs.length > 0 && (
            <section className="mt-16 pt-12 border-t border-line">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
                <div>
                  <p className="text-eyebrow text-[11px] text-accent-terracotta mb-1">From Our Looms</p>
                  <h2 className="font-serif text-2xl text-ink font-medium">Featured Artisan Rugs</h2>
                </div>
                <Link href="/rugs" className="text-xs font-semibold text-accent-terracotta hover:underline">
                  View all handcrafted rugs →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {featuredRugs.map((rug: any) => {
                  const img = rug.images?.[0];
                  return (
                    <Link
                      key={rug.id}
                      href={`/product/${rug.slug}`}
                      className="group block rounded-2xl overflow-hidden border border-line bg-surface-raised hover:shadow-md transition-all p-3"
                    >
                      <div className="relative aspect-3/4 rounded-xl overflow-hidden bg-surface mb-3">
                        {img && (
                          <Image
                            src={img.url}
                            alt={img.altText || rug.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}
                      </div>
                      <h3 className="font-serif font-medium text-sm text-ink group-hover:text-accent-terracotta transition-colors truncate">
                        {rug.name}
                      </h3>
                      <p className="text-xs text-ink-muted mt-0.5 truncate">{rug.construction || "Artisan Rug"}</p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>
    </>
  );
}
