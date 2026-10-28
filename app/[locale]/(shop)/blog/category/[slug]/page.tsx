import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPostsByCategory, getAllCategories } from "@/actions/blog-public";
import { getCanonicalUrl, getLocalizedAlternates, SITE_URL } from "@/lib/seo";
import { PostCard } from "@/components/blog/PostCard";
import { CategoryChips, BlogPagination } from "@/components/blog/BlogControls";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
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

export const revalidate = 3600;

export default async function CategoryArchivePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page } = await searchParams;
  const pageNum = Math.max(1, parseInt(page || "1") || 1);

  const [result, categories] = await Promise.all([
    getPostsByCategory(slug, pageNum),
    getAllCategories(),
  ]);

  if (!result) notFound();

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="min-h-screen bg-bg">
        <header className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 border-b border-line">
          <div className="max-w-7xl mx-auto">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors mb-6">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
            </Link>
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
        </main>
      </div>
    </>
  );
}
