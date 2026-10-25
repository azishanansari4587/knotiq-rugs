import { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600; // 1 hour revalidation

/**
 * Validates that every sitemap URL strictly belongs to SITE_URL.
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

      // Sanitize image URLs for Google Image indexing
      if (entry.images && Array.isArray(entry.images)) {
        entry.images = entry.images
          .filter((img) => typeof img === "string" && img.trim().length > 0)
          .map((img) => {
            if (img.startsWith("http://") || img.startsWith("https://")) {
              return img;
            }
            return `${SITE_URL}${img.startsWith("/") ? "" : "/"}${img}`;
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
  const products: any[] = await (db.product as any).findMany({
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

  // 2. Fetch categories with latest product update
  const categories = await db.category.findMany({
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

  // 3. Fetch collections with latest product update
  const collections = await db.collection.findMany({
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
    { path: "/refund-policy", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/cookies", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/data-deletion", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/sitemap", priority: 0.7, changeFrequency: "daily" as const },
  ];

  const rawEntries: MetadataRoute.Sitemap = [
    // Static Pages
    ...staticRoutes.map((r) => ({
      url: `${SITE_URL}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),

    // Dynamic Products with absolute image indexing
    ...products.map((p: any) => {
      const imageUrls = (p.images || [])
        .map((img: any) => img.url)
        .filter((url: any) => typeof url === "string" && url.trim().length > 0);

      return {
        url: `${SITE_URL}/product/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.9,
        images: imageUrls,
      };
    }),

    // Dynamic Categories
    ...categories.map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      lastModified: c.products[0]?.updatedAt || c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),

    // Dynamic Collections
    ...collections.map((c) => ({
      url: `${SITE_URL}/collections/${c.slug}`,
      lastModified: c.products[0]?.updatedAt || c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),

    // Dynamic Published Blog Posts
    ...blogPosts.map((b) => ({
      url: `${SITE_URL}/blog/${b.slug}`,
      lastModified: b.updatedAt || b.publishedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: b.coverImage ? [b.coverImage] : undefined,
    })),

    // Blog category archives (skip thin ones below MIN_POSTS_INDEX)
    ...blogCategories
      .filter((c: any) => (c._count?.posts ?? 0) >= MIN_POSTS_INDEX)
      .map((c: any) => ({
        url: `${SITE_URL}/blog/category/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),

    // Blog tag archives (skip thin ones)
    ...blogTags
      .filter((t: any) => (t._count?.posts ?? 0) >= MIN_POSTS_INDEX)
      .map((t: any) => ({
        url: `${SITE_URL}/blog/tag/${t.slug}`,
        lastModified: t.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.5,
      })),

    // Blog author archives
    ...blogAuthors
      .filter((a: any) => (a._count?.posts ?? 0) >= 1)
      .map((a: any) => ({
        url: `${SITE_URL}/blog/author/${a.slug}`,
        lastModified: a.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),

    // Dynamic Active Offers Only
    ...activeOffers.map((o) => ({
      url: `${SITE_URL}/offers/${o.slug}`,
      lastModified: o.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];

  return sanitizeSitemap(rawEntries);
}
