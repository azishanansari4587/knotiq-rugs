import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getPostsByAuthor } from "@/actions/blog-public";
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
  const result = await getPostsByAuthor(slug);
  if (!result) return { title: "Author Not Found | Knotiq Journal" };

  const { author, total } = result;
  const title = `${author.name} — The Knotiq Journal`;
  const description =
    (author.bio as string | null) ||
    `Read all ${total} article${total !== 1 ? "s" : ""} by ${author.name} on The Knotiq Journal.`;

  return {
    title,
    description,
    alternates: { canonical: getCanonicalUrl(`/blog/author/${author.slug}`) },
    openGraph: {
      title,
      description,
      url: getCanonicalUrl(`/blog/author/${author.slug}`),
      images: (author.avatar as string | null) ? [{ url: author.avatar as string, width: 400, height: 400, alt: author.name as string }] : undefined,
    },
  };
}

export const revalidate = 86400; // 24-hour ISR cache
export const dynamicParams = true; // Fast 404 for unknown authors

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const authors = await db.blogAuthor.findMany({
      where: { isPublic: true },
      select: { slug: true },
    });
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const author of authors) {
        if (author.slug) {
          params.push({ locale, slug: author.slug });
        }
      }
    }
    return params;
  } catch {
    return [];
  }
}

export default async function AuthorArchivePage({ params, searchParams }: Props) {
  const { store: rawStore = "www", slug, locale = "en" } = (await params) as any;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const { page } = await searchParams;
  const pageNum = Math.max(1, parseInt(page || "1") || 1);
  const result = await getPostsByAuthor(slug, pageNum);

  if (!result) notFound();

  const { author, posts, total, totalPages } = result;
  const authorLinks = (author.links as Record<string, string> | null) ?? {};

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: author.name,
    url: getCanonicalUrl(`/blog/author/${author.slug}`),
    image: author.avatar || undefined,
    description: author.bio || undefined,
    jobTitle: author.role || undefined,
    sameAs: Object.values(authorLinks).filter(Boolean),
    worksFor: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: SITE_URL,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Journal", item: getCanonicalUrl("/blog") },
      { "@type": "ListItem", position: 3, name: author.name as string, item: getCanonicalUrl(`/blog/author/${author.slug}`) },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />


      <div className="min-h-screen bg-bg">
        <header className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 border-b border-line">
          <div className="max-w-7xl mx-auto">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors mb-8">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
            </Link>

            {/* Author profile card */}
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              {author.avatar && (
                <div className="relative w-24 h-24 rounded-full overflow-hidden shrink-0 border-2 border-line bg-surface">
                  <Image
                    src={author.avatar as string}
                    alt={`${author.name} — author photo`}
                    fill
                    sizes="96px"
                    className="object-cover"
                    priority
                  />
                </div>
              )}
              <div className="flex-1">
                <p className="text-eyebrow text-accent-terracotta mb-1">Author</p>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink">
                  {author.name as string}
                </h1>
                {author.role && (
                  <p className="text-sm text-ink-muted mt-1">{author.role as string}</p>
                )}
                {author.bio && (
                  <p className="text-body text-ink-muted mt-3 max-w-2xl">{author.bio as string}</p>
                )}
                {author.credentials && (
                  <p className="text-xs text-ink-muted/70 italic mt-2">{author.credentials as string}</p>
                )}
                {Object.keys(authorLinks).length > 0 && (
                  <div className="flex flex-wrap gap-3 mt-4">
                    {Object.entries(authorLinks)
                      .filter(([, v]) => v)
                      .map(([platform, url]) => (
                        <a
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-accent-terracotta hover:text-accent-navy transition-colors"
                        >
                          {platform} <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                  </div>
                )}
                <p className="text-xs text-ink-muted mt-4">
                  {total} article{total !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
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
                    basePath={`/blog/author/${author.slug}`}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-ink-muted">
              <p className="font-serif text-2xl mb-2">No published articles yet</p>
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
