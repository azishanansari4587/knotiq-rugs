/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";
import { escapeXmlUrl } from "@/lib/seo/xml-escape";
import { hasUnconfirmedFacts } from "@/lib/company-facts";

export const revalidate = 86400; // 24-hour revalidation

export { escapeXmlUrl };

/**
 * Validates that every sitemap URL strictly belongs to SITE_URL and
 * escapes all XML entities in URLs, alternates, and image links.
 * Any foreign origin (social platforms, external marketplaces) is strictly dropped and logged in dev.
 */
function sanitizeSitemap(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const canonicalOrigin = new URL(SITE_URL).origin;
  const filtered: MetadataRoute.Sitemap = [];

  for (const entry of entries) {
    try {
      const parsedUrl = new URL(entry.url);
      if (parsedUrl.origin !== canonicalOrigin) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(`[Sitemap Guard] Dropped foreign origin URL: ${entry.url}`);
        }
        continue;
      }

      // XML-escape the main canonical URL
      entry.url = escapeXmlUrl(entry.url);

      // XML-escape localized alternate language links
      if (entry.alternates?.languages) {
        const sanitizedLangs: Record<string, string> = {};
        for (const [lang, langUrl] of Object.entries(entry.alternates.languages)) {
          if (typeof langUrl === "string") {
            sanitizedLangs[lang] = escapeXmlUrl(langUrl);
          }
        }
        entry.alternates = {
          ...entry.alternates,
          languages: sanitizedLangs,
        };
      }

      // Sanitize and XML-escape image URLs for Google Image indexing
      if (entry.images && Array.isArray(entry.images)) {
        entry.images = entry.images
          .filter((img) => typeof img === "string" && img.trim().length > 0)
          .map((img) => {
            const fullUrl = (img.startsWith("http://") || img.startsWith("https://"))
              ? img
              : `${SITE_URL}${img.startsWith("/") ? "" : "/"}${img}`;
            return escapeXmlUrl(fullUrl);
          });
      }

      filtered.push(entry);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[Sitemap Guard] Invalid URL skipped: ${entry.url}`, err);
      }
    }
  }

  return filtered;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // 1. Fetch published, indexable products
  let products: any[] = [];
  try {
    products = await (db.product as any).findMany({
      where: {
        isArchived: false,
        NOT: { noindex: true },
      },
      select: {
        slug: true,
        updatedAt: true,
        images: {
          select: {
            url: true,
            isMain: true,
          },
          orderBy: [{ isMain: "desc" }, { createdAt: "asc" }],
        },
      },
    });
  } catch (e) {
    console.warn("Could not fetch products for sitemap:", e);
  }

  // 2. Fetch categories with latest product update
  let categories: any[] = [];
  try {
    categories = await db.category.findMany({
      where: {
        slug: {
          notIn: ["rugs", "all-rugs"],
        },
      },
      select: {
        slug: true,
        updatedAt: true,
        products: {
          select: { updatedAt: true },
          orderBy: { updatedAt: "desc" },
          take: 1,
        },
      },
    });
  } catch (e) {
    console.warn("Could not fetch categories for sitemap:", e);
  }

  // 3. Fetch collections with latest product update
  let collections: any[] = [];
  try {
    collections = await db.collection.findMany({
      where: { isActive: true },
      select: {
        slug: true,
        updatedAt: true,
        products: {
          select: { updatedAt: true },
          orderBy: { updatedAt: "desc" },
          take: 1,
        },
      },
    });
  } catch (e) {
    console.warn("Could not fetch collections for sitemap:", e);
  }

  // 4. Fetch published blog posts + taxonomy
  let blogPosts: Array<{ slug: string; updatedAt: Date; publishedAt?: Date | null; coverImage?: string | null }> = [];
  let blogCategories: Array<{ slug: string; updatedAt: Date; _count: { posts: number } }> = [];
  let blogTags: Array<{ slug: string; updatedAt: Date; _count: { posts: number } }> = [];
  let blogAuthors: Array<{ slug: string; updatedAt: Date; _count: { posts: number } }> = [];
  const MIN_POSTS_INDEX = 3;
  try {
    [blogPosts, blogCategories, blogTags, blogAuthors] = await Promise.all([
      db.blogPost.findMany({
        where: { isPublished: true, publishedAt: { lte: now }, noindex: false },
        select: { slug: true, updatedAt: true, publishedAt: true, coverImage: true },
      }),
      db.blogCategory.findMany({
        select: { slug: true, updatedAt: true, _count: { select: { posts: true } } },
      }),
      db.blogTag.findMany({
        select: { slug: true, updatedAt: true, _count: { select: { posts: true } } },
      }),
      db.blogAuthor.findMany({
        where: { isPublic: true },
        select: { slug: true, updatedAt: true, _count: { select: { posts: true } } },
      }),
    ]);
  } catch (e) {
    console.warn("Could not fetch blog data for sitemap:", e);
  }

  // 5. Fetch ACTIVE offers only (now between validFrom and validUntil)
  let activeOffers: Array<{ slug: string; updatedAt: Date }> = [];
  try {
    activeOffers = await (db as any).offer.findMany({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    });
  } catch (e) {
    console.warn("Could not fetch active offers for sitemap:", e);
  }

  // Static indexable routes
  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/rugs", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/collections", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/carpet-tiles", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/faq", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/company-profile", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/journey", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/artisans", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/customize-inquiry", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/offers", priority: 0.8, changeFrequency: "daily" as const },
    { path: "/connect", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/terms", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/privacy", priority: 0.4, changeFrequency: "yearly" as const },
    // Trust and commercial pages strictly excluded from sitemap while unconfirmed
    ...(!hasUnconfirmedFacts("returns") ? [{ path: "/refund-policy", priority: 0.4, changeFrequency: "yearly" as const }] : []),
    ...(!hasUnconfirmedFacts("wholesale") ? [{ path: "/wholesale", priority: 0.8, changeFrequency: "weekly" as const }] : []),
    ...(!hasUnconfirmedFacts("custom") ? [{ path: "/custom-rugs", priority: 0.8, changeFrequency: "weekly" as const }] : []),
    ...(!hasUnconfirmedFacts("wholesale") ? [{ path: "/private-label", priority: 0.8, changeFrequency: "weekly" as const }] : []),
    ...(!hasUnconfirmedFacts("shipping") ? [{ path: "/shipping", priority: 0.5, changeFrequency: "monthly" as const }] : []),
    { path: "/cookies", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/data-deletion", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/sitemap", priority: 0.7, changeFrequency: "daily" as const },
  ];

  // Helper to generate paired EN + AR sitemap entries with bidirectional hreflang alternates
  function makeLocalizedEntry(params: {
    path: string;
    lastModified?: Date | string;
    changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
    priority?: number;
    images?: string[];
  }): MetadataRoute.Sitemap {
    const { path, lastModified, changeFrequency, priority, images } = params;
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const normalized = cleanPath === "/" ? "" : cleanPath;

    const enUrl = `${SITE_URL}${normalized || "/"}`;
    const arUrl = `${SITE_URL}/ar${normalized}`;

    const alternates = {
      languages: {
        en: enUrl,
        ar: arUrl,
        "x-default": enUrl,
      },
    };

    return [
      {
        url: enUrl,
        lastModified,
        changeFrequency,
        priority,
        images,
        alternates,
      },
      {
        url: arUrl,
        lastModified,
        changeFrequency,
        priority: typeof priority === "number" ? Math.max(0.1, Number((priority * 0.95).toFixed(2))) : undefined,
        images,
        alternates,
      },
    ];
  }

  const rawEntries: MetadataRoute.Sitemap = [
    // Static Pages (Both English and Arabic)
    ...staticRoutes.flatMap((r) =>
      makeLocalizedEntry({
        path: r.path,
        lastModified: now,
        changeFrequency: r.changeFrequency,
        priority: r.priority,
      })
    ),

    // Dynamic Products with absolute image indexing
    ...products.flatMap((p: any) => {
      const imageUrls = (p.images || [])
        .map((img: any) => img.url)
        .filter((url: any) => typeof url === "string" && url.trim().length > 0);

      return makeLocalizedEntry({
        path: `/product/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.9,
        images: imageUrls,
      });
    }),

    // Dynamic Categories
    ...categories.flatMap((c) =>
      makeLocalizedEntry({
        path: `/category/${c.slug}`,
        lastModified: c.products[0]?.updatedAt || c.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })
    ),

    // Dynamic Collections
    ...collections.flatMap((c) =>
      makeLocalizedEntry({
        path: `/collections/${c.slug}`,
        lastModified: c.products[0]?.updatedAt || c.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })
    ),

    // Dynamic Published Blog Posts
    ...blogPosts.flatMap((b) =>
      makeLocalizedEntry({
        path: `/blog/${b.slug}`,
        lastModified: b.updatedAt || b.publishedAt,
        changeFrequency: "weekly" as const,
        priority: 0.7,
        images: b.coverImage ? [b.coverImage] : undefined,
      })
    ),

    // Blog category archives (skip thin ones below MIN_POSTS_INDEX)
    ...blogCategories
      .filter((c: any) => (c.posts?.length ?? 0) >= MIN_POSTS_INDEX)
      .flatMap((c: any) =>
        makeLocalizedEntry({
          path: `/blog/category/${c.slug}`,
          lastModified: c.updatedAt,
          changeFrequency: "weekly" as const,
          priority: 0.6,
        })
      ),

    // Blog tag archives (skip thin ones)
    ...blogTags
      .filter((t: any) => (t.posts?.length ?? 0) >= MIN_POSTS_INDEX)
      .flatMap((t: any) =>
        makeLocalizedEntry({
          path: `/blog/tag/${t.slug}`,
          lastModified: t.updatedAt,
          changeFrequency: "weekly" as const,
          priority: 0.5,
        })
      ),

    // Blog author archives
    ...blogAuthors
      .filter((a: any) => (a.posts?.length ?? 0) >= 1)
      .flatMap((a: any) =>
        makeLocalizedEntry({
          path: `/blog/author/${a.slug}`,
          lastModified: a.updatedAt,
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })
      ),

    // Dynamic Active Offers Only
    ...activeOffers.flatMap((o) =>
      makeLocalizedEntry({
        path: `/offers/${o.slug}`,
        lastModified: o.updatedAt,
        changeFrequency: "daily" as const,
        priority: 0.7,
      })
    ),
  ];

  return sanitizeSitemap(rawEntries);
}
