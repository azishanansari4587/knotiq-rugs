import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import {
  Calendar,
  Clock,
  ArrowLeft,
  RefreshCw,
  Lightbulb,
  ExternalLink,
} from "lucide-react";
import { db } from "@/lib/db";
import { getCanonicalUrl, SITE_URL } from "@/lib/seo";
import { sanitizeBlogHtml } from "@/lib/sanitize-html";
import {
  getPostBySlug,
  getRelatedPosts,
  getRelatedProducts,
} from "@/actions/blog-public";
import { TableOfContents, addHeadingAnchors } from "@/components/blog/TableOfContents";
import { FaqAccordion } from "@/components/blog/FaqAccordion";
import { ShareButtons } from "@/components/blog/ShareButtons";
import { PostCard } from "@/components/blog/PostCard";
import BlogViewTracker from "@/components/blog/BlogViewTracker";
import Newsletter from "@/components/layout/Newsletter";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

// ─── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found | Knotiq Rugs",
      robots: { index: false, follow: false },
    };
  }

  const authorName = (post.authorRef as any)?.name || post.author;
  const title = post.metaTitle || `${post.title} | The Knotiq Journal`;
  const description =
    post.metaDesc ||
    post.excerpt ||
    `Read ${post.title} on Knotiq Rugs Journal. Artisan craftsmanship and rug guides.`;
  const canonical = post.canonicalUrl || getCanonicalUrl(`/blog/${post.slug}`);
  const image = post.ogImage || post.coverImage;

  return {
    title,
    description,
    keywords: post.focusKeyword ? [post.focusKeyword] : undefined,
    alternates: { canonical },
    robots: post.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      publishedTime: new Date(post.publishedAt).toISOString(),
      modifiedTime: new Date(post.updatedAt).toISOString(),
      authors: [authorName],
      images: image ? [{ url: image, width: 1200, height: 630, alt: post.coverImageAlt || post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export const revalidate = 86400; // 24h fallback ISR; on-demand on publish

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function SingleBlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  const sanitizedRaw = sanitizeBlogHtml(post.content || "");
  const { html: bodyHtml, headings } = addHeadingAnchors(sanitizedRaw);

  // Derived data
  const authorRef = post.authorRef as any;
  const authorName = authorRef?.name || post.author;
  const authorSlug = authorRef?.slug;
  const authorLinks = (authorRef?.links as Record<string, string> | null) ?? {};
  const category = post.category as any;
  const postTagIds = (post.postTags as any[]).map((pt: any) => pt.tagId || pt.tag?.slug);
  const faqItems: { q: string; a: string }[] = Array.isArray(post.faq)
    ? (post.faq as any[]).filter((f: any) => f.q && f.a)
    : [];
  const keyTakeaways: string[] = Array.isArray(post.keyTakeaways)
    ? (post.keyTakeaways as string[])
    : [];

  // Related posts (same category or tags)
  const [relatedPosts, relatedProducts] = await Promise.all([
    getRelatedPosts(
      post.id,
      (post as any).categoryId || null,
      postTagIds,
      3
    ),
    getRelatedProducts(
      Array.isArray(post.relatedProductIds) ? (post.relatedProductIds as string[]) : []
    ),
  ]);

  const pubDate = new Date(post.publishedAt);
  const updDate = new Date(post.updatedAt);
  const sameDay =
    pubDate.toLocaleDateString() === updDate.toLocaleDateString();

  const canonical = post.canonicalUrl || getCanonicalUrl(`/blog/${post.slug}`);
  const ogImage = post.ogImage || post.coverImage;

  // ── JSON-LD ────────────────────────────────────────────────────────────────
  const articleJsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || undefined,
    image: ogImage ? [ogImage] : undefined,
    datePublished: pubDate.toISOString(),
    dateModified: updDate.toISOString(),
    author: authorRef
      ? {
          "@type": "Person",
          name: authorRef.name,
          url: authorSlug ? getCanonicalUrl(`/blog/author/${authorSlug}`) : undefined,
          sameAs: Object.values(authorLinks).filter(Boolean),
        }
      : { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/android-chrome-512x512.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    ...(keyTakeaways.length && { abstract: keyTakeaways.join(" ") }),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Journal", item: getCanonicalUrl("/blog") },
      ...(category
        ? [{ "@type": "ListItem", position: 3, name: category.name, item: getCanonicalUrl(`/blog/category/${category.slug}`) }]
        : []),
      { "@type": "ListItem", position: category ? 4 : 3, name: post.title, item: canonical },
    ],
  };

  const faqJsonLd = faqItems.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqItems.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
        />
      )}

      {/* View tracking (client-only, consent-gated) */}
      <BlogViewTracker postId={post.id} />

      <div className="min-h-screen bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
          {/* Back + breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-ink-muted mb-8 flex-wrap">
            <Link href="/blog" className="inline-flex items-center gap-1.5 hover:text-ink transition-colors font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              Journal
            </Link>
            {category && (
              <>
                <span>/</span>
                <Link href={`/blog/category/${category.slug}`} className="hover:text-ink transition-colors">
                  {category.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-ink truncate max-w-[200px]">{post.title}</span>
          </nav>

          {/* Two-column layout: article left, TOC right */}
          <div className="lg:grid lg:grid-cols-[1fr_260px] lg:gap-14 xl:grid-cols-[1fr_280px]">
            {/* ── Article ────────────────────────────────────────────── */}
            <article>
              {/* Category chip */}
              {category && (
                <Link
                  href={`/blog/category/${category.slug}`}
                  className="text-eyebrow text-[11px] text-accent-terracotta hover:text-accent-navy transition-colors mb-4 block"
                >
                  {category.name}
                </Link>
              )}

              {/* H1 */}
              <h1 className="text-display-2 font-serif font-medium text-ink mb-5">
                {post.title}
              </h1>

              {/* Excerpt */}
              {post.excerpt && (
                <p className="text-body text-ink-muted font-light mb-6">
                  {post.excerpt}
                </p>
              )}

              {/* Meta row */}
              <div className="flex items-center flex-wrap gap-4 text-sm text-ink-muted mb-8 pb-8 border-b border-line">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 shrink-0" />
                  <time dateTime={pubDate.toISOString()}>
                    {pubDate.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}
                  </time>
                </span>
                {!sameDay && (
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    Updated{" "}
                    <time dateTime={updDate.toISOString()}>
                      {updDate.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                    </time>
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 shrink-0" />
                  {post.readingTimeMin} min read
                </span>
                {authorSlug ? (
                  <Link href={`/blog/author/${authorSlug}`} className="font-medium text-ink hover:text-accent-navy transition-colors">
                    {authorName}
                  </Link>
                ) : (
                  <span className="font-medium text-ink">{authorName}</span>
                )}
              </div>

              {/* Cover image */}
              {post.coverImage && (
                <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-surface mb-10">
                  <Image
                    src={post.coverImage}
                    alt={post.coverImageAlt || post.title}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 900px"
                    className="object-cover"
                  />
                </div>
              )}

              {/* Key Takeaways */}
              {keyTakeaways.length > 0 && (
                <aside
                  aria-label="Key takeaways"
                  className="my-8 p-6 bg-surface rounded-2xl border border-line"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-4 h-4 text-accent-gold shrink-0" />
                    <p className="text-eyebrow text-[11px] text-ink-muted">Key Takeaways</p>
                  </div>
                  <ul className="space-y-2">
                    {keyTakeaways.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-ink leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-accent-gold/10 text-accent-gold flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </aside>
              )}

              {/* Body (sanitised) */}
              <div
                className="prose prose-stone max-w-none"
                dangerouslySetInnerHTML={{ __html: bodyHtml }}
              />

              {/* FAQ accordion */}
              {faqItems.length > 0 && <FaqAccordion items={faqItems} />}

              {/* Share + tags */}
              <div className="mt-12 pt-8 border-t border-line space-y-5">
                <ShareButtons url={canonical} title={post.title} />

                {/* Tags */}
                {(post.postTags as any[]).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(post.postTags as any[]).map((pt: any) => (
                      <Link
                        key={pt.tag.slug}
                        href={`/blog/tag/${pt.tag.slug}`}
                        className="px-3 py-1 rounded-full bg-surface border border-line text-xs text-ink-muted hover:bg-ink hover:text-ink-on-dark hover:border-ink transition-all duration-200"
                      >
                        #{pt.tag.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Author box */}
              {authorRef && (
                <aside
                  aria-label="About the author"
                  className="mt-12 p-6 rounded-2xl border border-line bg-surface flex gap-5 items-start"
                >
                  {authorRef.avatar && (
                    <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 bg-surface-raised border border-line">
                      <Image
                        src={authorRef.avatar}
                        alt={`${authorRef.name} — author photo`}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-eyebrow text-[11px] text-ink-muted mb-1">Written by</p>
                    {authorSlug ? (
                      <Link href={`/blog/author/${authorSlug}`} className="font-serif text-xl font-medium text-ink hover:text-accent-navy transition-colors">
                        {authorRef.name}
                      </Link>
                    ) : (
                      <p className="font-serif text-xl font-medium text-ink">{authorRef.name}</p>
                    )}
                    {authorRef.role && (
                      <p className="text-xs text-ink-muted mt-0.5">{authorRef.role}</p>
                    )}
                    {authorRef.bio && (
                      <p className="text-sm text-ink-muted mt-2 leading-relaxed">{authorRef.bio}</p>
                    )}
                    {authorRef.credentials && (
                      <p className="text-xs text-ink-muted/70 mt-1 italic">{authorRef.credentials}</p>
                    )}
                    {Object.keys(authorLinks).length > 0 && (
                      <div className="flex flex-wrap gap-3 mt-3">
                        {Object.entries(authorLinks)
                          .filter(([, v]) => v)
                          .map(([platform, url]) => (
                            <a
                              key={platform}
                              href={url as string}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-accent-terracotta hover:text-accent-navy transition-colors"
                            >
                              {platform} <ExternalLink className="w-3 h-3" />
                            </a>
                          ))}
                      </div>
                    )}
                  </div>
                </aside>
              )}

              {/* Related products CTA */}
              {relatedProducts.length > 0 && (
                <section aria-labelledby="related-products-heading" className="mt-16 pt-10 border-t border-line">
                  <p className="text-eyebrow text-[11px] text-accent-terracotta mb-2">From the Collection</p>
                  <h2 id="related-products-heading" className="font-serif text-2xl font-medium text-ink mb-6">
                    Rugs You May Love
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {relatedProducts.map((product: any) => {
                      const img = product.images?.[0];
                      return (
                        <Link
                          key={product.id}
                          href={`/product/${product.slug}`}
                          className="group block rounded-xl overflow-hidden border border-line bg-surface-raised hover:shadow-md transition-shadow"
                        >
                          <div className="relative aspect-square bg-surface overflow-hidden">
                            {img && (
                              <Image
                                src={img.url}
                                alt={img.altText || product.name}
                                fill
                                sizes="(max-width: 640px) 50vw, 25vw"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            )}
                          </div>
                          <p className="px-3 py-2 text-xs font-medium text-ink truncate">{product.name}</p>
                          {product.shortDesc && (
                            <p className="px-3 pb-2 text-[11px] text-ink-muted truncate">{product.shortDesc}</p>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Related posts */}
              {relatedPosts.length > 0 && (
                <section aria-labelledby="related-posts-heading" className="mt-16 pt-10 border-t border-line">
                  <p className="text-eyebrow text-[11px] text-accent-terracotta mb-2">Continue Reading</p>
                  <h2 id="related-posts-heading" className="font-serif text-2xl font-medium text-ink mb-6">
                    You Might Also Enjoy
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {relatedPosts.map((p: any) => (
                      <PostCard key={p.id} post={p} />
                    ))}
                  </div>
                </section>
              )}

              {/* Newsletter CTA */}
              <section className="mt-16" aria-label="Subscribe to newsletter">
                <Newsletter />
              </section>
            </article>

            {/* ── Sticky Table of Contents ────────────────────────────── */}
            <TableOfContents headings={headings} />
          </div>
        </div>
      </div>
    </>
  );
}
