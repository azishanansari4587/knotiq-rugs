// @ts-nocheck
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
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
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { parseKeyTakeaways, extractQuickAnswerFromHtml } from "@/lib/blog-quick-answer";
import { db } from "@/lib/db";
import { buildSeoTitle, buildSeoDescription, getCanonicalUrl, buildAlternates, SITE_URL } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { sanitizeBlogHtml } from "@/lib/sanitize-html";
import {
  getPostBySlug,
  findPostByOldSlug,
  getRelatedPosts,
  getRelatedProducts,
} from "@/actions/blog-public";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { addHeadingAnchors } from "@/lib/blog-toc";
import { FaqAccordion } from "@/components/blog/FaqAccordion";
import { ShareButtons } from "@/components/blog/ShareButtons";
import { PostCard } from "@/components/blog/PostCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import BlogViewTracker from "@/components/blog/BlogViewTracker";
import TrackedProductLink from "@/components/blog/TrackedProductLink";
import Newsletter from "@/components/layout/Newsletter";

interface BlogPostPageProps {
  params: Promise<{ store?: string; slug: string; locale?: string }>;
}

// ─── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { store: rawStore = "www", slug, locale = "en" } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const post = await getPostBySlug(slug);

  if (!post) {
    const redirectedSlug = await findPostByOldSlug(slug);
    if (redirectedSlug) {
      permanentRedirect(`/blog/${redirectedSlug}`);
    }
    return {
      title: "Article Not Found | Knotiq Rugs",
      robots: { index: false, follow: false },
    };
  }

  const authorName = (post.authorRef as any)?.name || post.author;
  const categoryName = (post.category as any)?.name || undefined;
  const tagNames: string[] = ((post.postTags as any[]) || [])
    .map((pt: any) => pt.tag?.name)
    .filter(Boolean);

  const title = post.metaTitle || buildSeoTitle(post.title, categoryName || "Artisan Rug Journal");
  const description =
    post.metaDesc ||
    buildSeoDescription(
      post.excerpt,
      `Read ${post.title} on The Knotiq Journal. Master weaver craftsmanship, rug sizing guides, and atelier narratives.`
    );
  const localizedAlternates = buildAlternates(`/blog/${post.slug}`, locale, store);
  const canonical = post.canonicalUrl || localizedAlternates.canonical;
  const image = post.ogImage || post.coverImage || `${SITE_URL}/og-image.jpg`;

  return {
    title,
    description,
    keywords: post.focusKeyword ? [post.focusKeyword, ...tagNames] : tagNames.length ? tagNames : undefined,
    alternates: {
      canonical,
      languages: localizedAlternates.languages,
      types: {
        "application/rss+xml": `${SITE_URL}/blog/rss.xml`,
        "application/atom+xml": `${SITE_URL}/blog/atom.xml`,
        "application/feed+json": `${SITE_URL}/blog/feed.json`,
      },
    },
    robots: post.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      publishedTime: new Date(post.publishedAt).toISOString(),
      modifiedTime: new Date(post.updatedAt).toISOString(),
      authors: [authorName],
      section: categoryName,
      tags: tagNames,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: post.coverImageAlt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export const revalidate = 86400; // 24h fallback ISR; on-demand on publish
export const dynamicParams = true; // Fast 404 for unknown slugs without creating ISR entries

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const posts = await db.blogPost.findMany({
      where: { isPublished: true },
      select: { slug: true },
    });
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const post of posts) {
        if (post.slug) {
          params.push({ locale, slug: post.slug });
        }
      }
    }
    return params;
  } catch (e) {
    console.error("Failed to generate static params for blog posts:", e);
    return [];
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function SingleBlogPostPage({ params }: BlogPostPageProps) {
  const { store: rawStore = "www", slug, locale = "en" } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const post = await getPostBySlug(slug);

  if (!post) {
    const redirectedSlug = await findPostByOldSlug(slug);
    if (redirectedSlug) {
      permanentRedirect(`/blog/${redirectedSlug}`);
    }
    notFound();
  }

  const sanitizedRaw = sanitizeBlogHtml(post.content || "");
  const { html: bodyHtml, headings } = addHeadingAnchors(sanitizedRaw);

  // Derived data
  const authorRef = post.authorRef as any;
  const authorName = authorRef?.name || post.author;
  const authorSlug = authorRef?.slug;
  const authorLinks = (authorRef?.links as Record<string, string> | null) ?? {};
  const category = post.category as any;
  const postTagIds = (post.postTags as any[]).map((pt: any) => pt.tagId || pt.tag?.slug);
  const tagNames: string[] = ((post.postTags as any[]) || [])
    .map((pt: any) => pt.tag?.name)
    .filter(Boolean);

  const faqItems: { q: string; a: string }[] = Array.isArray(post.faq)
    ? (post.faq as any[]).filter((f: any) => f.q?.trim() && f.a?.trim())
    : [];

  const parsedTakeaways = parseKeyTakeaways(post.keyTakeaways);
  const effectiveQuickAnswer =
    parsedTakeaways.quickAnswer ||
    extractQuickAnswerFromHtml(post.content || "");
  const keyTakeaways: string[] =
    parsedTakeaways.bullets.length > 0
      ? parsedTakeaways.bullets
      : Array.isArray(post.keyTakeaways)
      ? (post.keyTakeaways as string[]).filter(
          (k) => typeof k === "string" && !k.startsWith("QUICK_ANSWER:")
        )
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

  let displayProducts = relatedProducts;
  if (displayProducts.length < 4) {
    const existingIds = displayProducts.map((p: any) => p.id);
    const backfill = await db.product.findMany({
      where: {
        id: { notIn: existingIds },
        isArchived: false,
      },
      take: 4 - displayProducts.length,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        shortDesc: true,
        images: {
          take: 1,
          select: { url: true, altText: true },
        },
      },
    });
    displayProducts = [...displayProducts, ...backfill];
  }

  const pubDate = new Date(post.publishedAt);
  const updDate = new Date(post.updatedAt);
  const sameDay =
    pubDate.toLocaleDateString() === updDate.toLocaleDateString();

  const canonical = post.canonicalUrl || getCanonicalUrl(`/blog/${post.slug}`);
  const ogImage = post.ogImage || post.coverImage || `${SITE_URL}/og-image.jpg`;

  // ── JSON-LD Structured Data ────────────────────────────────────────────────
  const keywordsList = [post.focusKeyword, ...tagNames].filter(Boolean);

  const blogPostingJsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || post.metaDesc || undefined,
    image: [ogImage],
    datePublished: pubDate.toISOString(),
    dateModified: updDate.toISOString(),
    author: authorRef
      ? {
          "@type": "Person",
          name: authorRef.name,
          url: authorSlug ? getCanonicalUrl(`/blog/author/${authorSlug}`) : undefined,
          sameAs: Object.values(authorLinks).filter(Boolean),
          ...(authorRef.role && { jobTitle: authorRef.role }),
        }
      : { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
    ...(post.wordCount ? { wordCount: post.wordCount } : {}),
    ...(category?.name ? { articleSection: category.name } : {}),
    ...(keywordsList.length ? { keywords: keywordsList.join(", ") } : {}),
    ...(effectiveQuickAnswer ? { abstract: effectiveQuickAnswer } : keyTakeaways.length ? { abstract: keyTakeaways.join(" ") } : {}),
    ...(post.reviewer
      ? {
          reviewedBy: {
            "@type": "Person",
            name: post.reviewer,
          },
        }
      : {}),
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

  const isQuestionTitle = post.title.endsWith("?") || /^(what|how|why|which|can|is|are|do|does)/i.test(post.title);
  const leadQuestionFaq = effectiveQuickAnswer && isQuestionTitle
    ? [{ q: post.title, a: effectiveQuickAnswer }]
    : [];
  const allFaqItems = [...leadQuestionFaq, ...faqItems.filter(f => f.q.trim() !== post.title.trim())];

  const faqJsonLd = allFaqItems.length > 0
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd).replace(/</g, "\\u003c") }}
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
          {/* Breadcrumbs */}
          <div className="mb-8 pb-3 border-b border-line">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Blog", href: "/blog" },
                ...(category ? [{ name: category.name, href: `/blog/category/${category.slug}` }] : []),
                { name: post.title },
              ]}
              locale={locale}
              renderJsonLd={true}
            />
          </div>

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
                {post.reviewer && (
                  <span className="flex items-center gap-1.5 text-accent-terracotta">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Reviewed by <span className="font-medium text-ink">{post.reviewer}</span>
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

                            {/* Quick Answer / At-a-Glance Takeaway (Server-Rendered Answer-First) */}
              {effectiveQuickAnswer && (
                <aside
                  aria-label="Quick Answer"
                  className="mb-8 p-6 sm:p-7 bg-[#faf8f5] rounded-2xl border border-[#e8dfd3] shadow-xs relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8a5a2b]" />
                  <div className="flex items-center gap-2 mb-2.5">
                    <Sparkles className="w-4 h-4 text-[#8a5a2b] shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#8a5a2b]">
                      Quick Answer • At-a-Glance Takeaway
                    </span>
                  </div>
                  <p className="font-serif text-base sm:text-lg text-[#1f1b16] leading-relaxed font-normal">
                    {effectiveQuickAnswer}
                  </p>
                </aside>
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

              {/* Editorial standard & AI-use disclosure */}
              <div className="mt-10 mb-8 p-4 rounded-xl border border-line bg-surface/50 text-xs text-ink-muted flex items-center justify-between flex-wrap gap-3">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-accent-terracotta shrink-0" />
                  <span>
                    Editorial Standard: Written by Knotiq team; edited by <strong className="font-medium text-ink">{authorName}</strong>.
                  </span>
                </p>
                {post.reviewer && (
                  <p className="text-ink-muted">
                    Fact-checked &amp; reviewed by <strong className="font-medium text-ink">{post.reviewer}</strong>
                  </p>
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
              {displayProducts.length > 0 && (
                <section aria-labelledby="related-products-heading" className="mt-16 pt-10 border-t border-line">
                  <p className="text-eyebrow text-[11px] text-accent-terracotta mb-2">From the Collection</p>
                  <h2 id="related-products-heading" className="font-serif text-2xl font-medium text-ink mb-6">
                    Rugs You May Love
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {displayProducts.map((product: any) => {
                      const img = product.images?.[0];
                      return (
                        <TrackedProductLink
                          key={product.id}
                          href={`/product/${product.slug}`}
                          productSlug={product.slug}
                          source={`blog_related_products:${post.id}`}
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
                        </TrackedProductLink>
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
                <Newsletter source={`BLOG_POST:${post.slug}`} />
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
