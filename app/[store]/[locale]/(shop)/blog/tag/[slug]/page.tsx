import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Tag } from "lucide-react";
import { getPostsByTag } from "@/actions/blog-public";
import { getCanonicalUrl, buildAlternates, SITE_URL } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { db } from "@/lib/db";
import { PostCard } from "@/components/blog/PostCard";
import { BlogPagination } from "@/components/blog/BlogControls";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ store?: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { store: rawStore = "www", slug } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const result = await getPostsByTag(slug);
  if (!result) return { title: "Tag Not Found | Knotiq Journal" };

  const { tag, total, shouldIndex } = result;
  const title = `#${tag.name} — The Knotiq Journal`;
  const description = `Browse ${total} article${total !== 1 ? "s" : ""} tagged "${tag.name}" in The Knotiq Journal.`;

  return {
    title,
    description,
    alternates: { canonical: getCanonicalUrl(`/blog/tag/${tag.slug}`) },
    robots: shouldIndex ? undefined : { index: false },
    openGraph: { title, description, url: getCanonicalUrl(`/blog/tag/${tag.slug}`) },
  };
}

export const revalidate = 86400; // 24-hour ISR cache
export const dynamicParams = true; // Fast 404 for unknown tags

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const tags = await db.blogTag.findMany({
      select: { slug: true },
    });
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const tag of tags) {
        if (tag.slug) {
          params.push({ locale, slug: tag.slug });
        }
      }
    }
    return params;
  } catch {
    return [];
  }
}

export default async function TagArchivePage({ params, searchParams }: Props) {
  const { store: rawStore = "www", slug, locale = "en" } = (await params) as any;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const { page } = await searchParams;
  const pageNum = Math.max(1, parseInt(page || "1") || 1);
  const result = await getPostsByTag(slug, pageNum);

  if (!result) notFound();

  const { tag, posts, total, totalPages } = result;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Journal", item: getCanonicalUrl("/blog") },
      { "@type": "ListItem", position: 3, name: `#${tag.name}`, item: getCanonicalUrl(`/blog/tag/${tag.slug}`) },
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
                  { name: `#${tag.name}` },
                ]}
                locale={locale}
                renderJsonLd={true}
              />
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-accent-terracotta" />
              <p className="text-eyebrow text-accent-terracotta">Tag</p>
            </div>
            <h1 className="text-display-2 font-serif font-medium text-ink">
              #{tag.name}
            </h1>
            <p className="text-xs text-ink-muted mt-2">{total} article{total !== 1 ? "s" : ""}</p>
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
                    basePath={`/blog/tag/${tag.slug}`}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-ink-muted">
              <p className="font-serif text-2xl mb-2">No articles for this tag yet</p>
              <Link href="/blog" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent-terracotta hover:text-accent-navy transition-colors mt-4">
                <ArrowLeft className="w-3.5 h-3.5" /> All articles
              </Link>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
