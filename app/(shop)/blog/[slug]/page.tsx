import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { getCanonicalUrl } from "@/lib/seo";
import { Calendar, User, ArrowLeft } from "lucide-react";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await (db as any).blogPost.findUnique({
    where: { slug },
  });

  if (!post) {
    return { title: "Article Not Found | Knotiq Rugs" };
  }

  const title = post.metaTitle || `${post.title} | The Knotiq Journal`;
  const description = post.metaDesc || post.excerpt || `Read ${post.title} on Knotiq Rugs Journal. Artisan craftsmanship and rug guides.`;
  const canonical = post.canonicalUrl || getCanonicalUrl(`/blog/${post.slug}`);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: post.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      publishedTime: post.publishedAt.toISOString(),
      authors: [post.author],
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export const revalidate = 3600;

export default async function SingleBlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await (db as any).blogPost.findUnique({
    where: { slug },
  });

  if (!post || !post.isPublished) {
    notFound();
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || undefined,
    image: post.coverImage ? [post.coverImage] : undefined,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: getCanonicalUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: "https://www.knotiqrugs.com/android-chrome-512x512.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": getCanonicalUrl(`/blog/${post.slug}`),
    },
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: getCanonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Journal",
        item: getCanonicalUrl("/blog"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: getCanonicalUrl(`/blog/${post.slug}`),
      },
    ],
  };

  const tags = Array.isArray(post.tags) ? (post.tags as string[]) : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbsJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="min-h-screen bg-[#faf7f2] text-[#1f1b16] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <article className="max-w-3xl mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 hover:text-stone-900 mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Journal
          </Link>

          <header className="mb-10">
            <div className="flex items-center gap-3 text-xs text-stone-500 mb-4 font-mono">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                {post.author}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-stone-900 leading-tight mb-6">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="text-stone-600 text-lg leading-relaxed font-light mb-8">
                {post.excerpt}
              </p>
            )}

            {post.coverImage && (
              <div className="relative aspect-16/9 rounded-2xl overflow-hidden bg-stone-200">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            )}
          </header>

          <div
            className="prose prose-stone max-w-none text-base sm:text-lg leading-relaxed text-stone-800 space-y-6"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-stone-200 flex flex-wrap gap-2">
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-white border border-stone-200 text-xs text-stone-600 font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-stone-200 flex justify-between items-center">
            <Link
              href="/blog"
              className="text-xs font-semibold uppercase tracking-wider text-[#8a5a2b] hover:underline"
            >
              ← More Articles
            </Link>
            <Link
              href="/rugs"
              className="px-6 py-2.5 rounded-full bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800"
            >
              Explore Rugs
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
