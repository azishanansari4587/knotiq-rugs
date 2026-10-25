// @ts-nocheck
"use server";

import { db } from "@/lib/db";
import { cookies } from "next/headers";

const POSTS_PER_PAGE = 12;
const MIN_POSTS_FOR_INDEX = 3; // noindex tag/category archives with fewer posts

// ─── Shared where clause ─────────────────────────────────────────────────────

function publishedWhere() {
  return {
    isPublished: true,
    publishedAt: { lte: new Date() },
  };
}

// ─── View Tracking ────────────────────────────────────────────────────────────

/**
 * Increment post views — caller must ensure analytics consent is granted.
 * Rate-limited per-post per-session (30 min) via an httpOnly cookie.
 */
export async function trackPostView(postId: string, utmSource?: string): Promise<void> {
  try {
    const cookieStore = await cookies();
    const viewKey = `bv_${postId}`;
    if (!cookieStore.get(viewKey)) {
      // Increment blog post view count in database
      await db.blogPost.update({
        where: { id: postId },
        data: { viewCount: { increment: 1 } },
      }).catch(() => {});

      cookieStore.set(viewKey, "1", {
        maxAge: 60 * 30,
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      });
    }

    // If utmSource is provided, record UTM click on platform distribution record
    if (utmSource) {
      const platformKey = utmSource.toUpperCase();
      await db.blogDistribution.upsert({
        where: { postId_platform: { postId, platform: platformKey } },
        update: { clicks: { increment: 1 } },
        create: {
          postId,
          platform: platformKey,
          clicks: 1,
          utm: utmSource,
          status: "POSTED",
          postedAt: new Date(),
        },
      }).catch(() => {});
    }
  } catch {
    // non-critical — swallow
  }
}

// ─── Card include (reused across list queries) ────────────────────────────────

const cardInclude = {
  authorRef: { select: { name: true, slug: true, avatar: true } },
  category: { select: { name: true, slug: true } },
  postTags: { select: { tag: { select: { name: true, slug: true } } } },
};

const cardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImage: true,
  coverImageAlt: true,
  author: true,
  readingTimeMin: true,
  publishedAt: true,
  updatedAt: true,
  keyTakeaways: true,
  faq: true,
  relatedProductIds: true,
  relatedCollectionIds: true,
};

// ─── Listing queries ──────────────────────────────────────────────────────────

export async function getPublishedPosts(page = 1) {
  const skip = (page - 1) * POSTS_PER_PAGE;
  const where = publishedWhere();
  const [posts, total] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip,
      take: POSTS_PER_PAGE,
      select: { ...cardSelect, authorRef: { select: { name: true, slug: true, avatar: true } }, category: { select: { name: true, slug: true } }, postTags: { select: { tag: { select: { name: true, slug: true } } } } },
    }),
    db.blogPost.count({ where }),
  ]);
  return { posts, total, totalPages: Math.ceil(total / POSTS_PER_PAGE), page };
}

export async function getFeaturedPost() {
  return db.blogPost.findFirst({
    where: publishedWhere(),
    orderBy: { publishedAt: "desc" },
    select: { ...cardSelect, authorRef: { select: { name: true, slug: true, avatar: true } }, category: { select: { name: true, slug: true } }, postTags: { select: { tag: { select: { name: true, slug: true } } } } },
  });
}

export async function getPostsByCategory(categorySlug: string, page = 1) {
  const category = await db.blogCategory.findUnique({
    where: { slug: categorySlug },
    select: { id: true, name: true, slug: true, description: true, metaTitle: true, metaDesc: true },
  });
  if (!category) return null;

  const skip = (page - 1) * POSTS_PER_PAGE;
  const where = { ...publishedWhere(), categoryId: category.id };
  const [posts, total] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip,
      take: POSTS_PER_PAGE,
      select: { ...cardSelect, authorRef: { select: { name: true, slug: true, avatar: true } }, category: { select: { name: true, slug: true } }, postTags: { select: { tag: { select: { name: true, slug: true } } } } },
    }),
    db.blogPost.count({ where }),
  ]);
  return {
    category,
    posts,
    total,
    totalPages: Math.ceil(total / POSTS_PER_PAGE),
    page,
    shouldIndex: total >= MIN_POSTS_FOR_INDEX,
  };
}

export async function getPostsByTag(tagSlug: string, page = 1) {
  const tag = await db.blogTag.findUnique({
    where: { slug: tagSlug },
    select: { id: true, name: true, slug: true },
  });
  if (!tag) return null;

  const skip = (page - 1) * POSTS_PER_PAGE;
  const where = { ...publishedWhere(), postTags: { some: { tagId: tag.id } } };
  const [posts, total] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip,
      take: POSTS_PER_PAGE,
      select: { ...cardSelect, authorRef: { select: { name: true, slug: true, avatar: true } }, category: { select: { name: true, slug: true } }, postTags: { select: { tag: { select: { name: true, slug: true } } } } },
    }),
    db.blogPost.count({ where }),
  ]);
  return {
    tag,
    posts,
    total,
    totalPages: Math.ceil(total / POSTS_PER_PAGE),
    page,
    shouldIndex: total >= MIN_POSTS_FOR_INDEX,
  };
}

export async function getPostsByAuthor(authorSlug: string, page = 1) {
  const author = await db.blogAuthor.findUnique({
    where: { slug: authorSlug },
    select: { id: true, name: true, slug: true, bio: true, avatar: true, role: true, credentials: true, links: true, isPublic: true },
  });
  if (!author || !author.isPublic) return null;

  const skip = (page - 1) * POSTS_PER_PAGE;
  const where = { ...publishedWhere(), authorId: author.id };
  const [posts, total] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip,
      take: POSTS_PER_PAGE,
      select: { ...cardSelect, authorRef: { select: { name: true, slug: true, avatar: true } }, category: { select: { name: true, slug: true } }, postTags: { select: { tag: { select: { name: true, slug: true } } } } },
    }),
    db.blogPost.count({ where }),
  ]);
  return { author, posts, total, totalPages: Math.ceil(total / POSTS_PER_PAGE), page };
}

export async function getPostBySlug(slug: string) {
  const post = await db.blogPost.findUnique({
    where: { slug },
    select: {
      ...cardSelect,
      content: true,
      metaTitle: true,
      metaDesc: true,
      ogImage: true,
      canonicalUrl: true,
      noindex: true,
      focusKeyword: true,
      reviewer: true,
      lastReviewedAt: true,
      wordCount: true,
      authorId: true,
      categoryId: true,
      isPublished: true,
      authorRef: { select: { name: true, slug: true, avatar: true, role: true, bio: true, credentials: true, links: true } },
      category: { select: { name: true, slug: true } },
      postTags: { select: { tag: { select: { name: true, slug: true } }, tagId: true } },
    },
  });
  if (!post) return null;
  const now = new Date();
  if (!post.isPublished || (post.publishedAt && new Date(post.publishedAt) > now)) return null;
  return post;
}

/**
 * 301 Redirection lookup: If a post's slug was modified, check if requested slug
 * matches an old slug recorded in slugHistory. Returns new slug or null.
 */
export async function findPostByOldSlug(oldSlug: string): Promise<string | null> {
  try {
    const postsWithHistory = await db.blogPost.findMany({
      where: {
        isPublished: true,
      },
      select: {
        slug: true,
        slugHistory: true,
      },
    });

    for (const post of postsWithHistory) {
      if (!post.slugHistory) continue;
      let history: string[] = [];
      if (Array.isArray(post.slugHistory)) {
        history = post.slugHistory as string[];
      } else if (typeof post.slugHistory === "string") {
        try {
          history = JSON.parse(post.slugHistory);
        } catch {
          history = [];
        }
      }
      if (history.includes(oldSlug)) {
        return post.slug;
      }
    }
  } catch {
    // non-critical
  }
  return null;
}

export async function getRelatedPosts(postId: string, categoryId: string | null, tagIds: string[], limit = 3) {
  const orClauses = [
    ...(categoryId ? [{ categoryId }] : []),
    ...(tagIds.length ? [{ postTags: { some: { tagId: { in: tagIds } } } }] : []),
  ];
  if (!orClauses.length) {
    return db.blogPost.findMany({
      where: { ...publishedWhere(), id: { not: postId } },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: { ...cardSelect, authorRef: { select: { name: true, slug: true, avatar: true } }, category: { select: { name: true, slug: true } }, postTags: { select: { tag: { select: { name: true, slug: true } } } } },
    });
  }
  return db.blogPost.findMany({
    where: {
      ...publishedWhere(),
      id: { not: postId },
      OR: orClauses,
    },
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: { ...cardSelect, authorRef: { select: { name: true, slug: true, avatar: true } }, category: { select: { name: true, slug: true } }, postTags: { select: { tag: { select: { name: true, slug: true } } } } },
  });
}

export async function getAllCategories() {
  return db.blogCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, description: true },
    where: { posts: { some: publishedWhere() } },
  });
}

// ─── Related products ─────────────────────────────────────────────────────────

export async function getRelatedProducts(productSlugs: string[]) {
  if (!productSlugs.length) return [];
  return db.product.findMany({
    where: { slug: { in: productSlugs }, isArchived: false },
    take: 4,
    select: {
      id: true,
      name: true,
      slug: true,
      shortDesc: true,
      images: {
        where: { isMain: true },
        take: 1,
        select: { url: true, altText: true },
      },
    },
  });
}

// Featured products for "Shop the collection" strip on /blog
export async function getShopCollectionProducts(limit = 6) {
  return db.product.findMany({
    where: { isArchived: false, isFeatured: true },
    take: limit,
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      images: {
        where: { isMain: true },
        take: 1,
        select: { url: true, altText: true },
      },
    },
  });
}

/**
 * Track click-through from blog post to product.
 * Gated by user cookie consent on client before calling.
 */
export async function trackProductClick(productSlug: string, source: string): Promise<void> {
  try {
    // Increment post-level product clicks if originating from a blog post
    if (source && (source.startsWith("blog:") || source.startsWith("blog_related_products:"))) {
      const postId = source.replace(/^(blog:|blog_related_products:)/, "");
      if (postId) {
        await db.blogPost.update({
          where: { id: postId },
          data: { productClicks: { increment: 1 } },
        }).catch(() => {});
      }
    }

    // If visitor session exists, record interaction
    const cookieStore = await cookies();
    const visitorId = cookieStore.get("visitor_id")?.value;
    if (visitorId) {
      const visitor = await db.visitor.findUnique({
        where: { cookieId: visitorId },
        select: { viewedProducts: true },
      });
      if (visitor && Array.isArray(visitor.viewedProducts)) {
        const viewed = visitor.viewedProducts as string[];
        if (!viewed.includes(productSlug)) {
          await db.visitor.update({
            where: { cookieId: visitorId },
            data: {
              viewedProducts: [...viewed, productSlug],
              lastVisit: new Date(),
            },
          }).catch(() => {});
        }
      }
    }
  } catch {
    // non-critical analytics error swallow
  }
}

