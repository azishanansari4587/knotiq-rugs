// @ts-nocheck
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { sanitizeBlogHtml } from "@/lib/sanitize-html";
import { pingIndexNow } from "@/lib/seo/indexnow";
import { SITE_URL } from "@/lib/seo";

// ==========================================
// SCHEMAS
// ==========================================

const BlogPostStatusEnum = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
]);

const FaqItemSchema = z.object({
  q: z.string().trim().min(1, "Question cannot be empty"),
  a: z.string().trim().min(1, "Answer cannot be empty"),
});

const BlogPostInputSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  excerpt: z.string().trim().optional().nullable(),
  content: z.string().default(""),
  coverImage: z.string().optional().nullable(),
  coverImageAlt: z.string().optional().nullable(),
  ogImage: z.string().optional().nullable(),
  status: BlogPostStatusEnum.default("DRAFT"),
  authorId: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  tagIds: z.array(z.string()).default([]),
  focusKeyword: z.string().trim().optional().nullable(),
  reviewer: z.string().trim().optional().nullable(),
  seoScore: z.number().int().optional().nullable(),
  metaTitle: z.string().trim().max(120, "Meta title too long").optional().nullable(),
  metaDesc: z.string().trim().max(300, "Meta description too long").optional().nullable(),
  canonicalUrl: z.string().trim().optional().nullable(),
  noindex: z.boolean().default(false),
  scheduledAt: z.string().datetime().optional().nullable(),
  publishedAt: z.string().datetime().optional().nullable(),
  faq: z.array(FaqItemSchema).optional().nullable(),
  keyTakeaways: z.array(z.string().trim()).optional().nullable(),
  relatedProductIds: z.array(z.string()).optional().nullable(),
  relatedCollectionIds: z.array(z.string()).optional().nullable(),
});

const BlogCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required"),
  slug: z
    .string()
    .trim()
    .min(2, "Category slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  description: z.string().trim().optional().nullable(),
  sortOrder: z.number().int().default(0),
  metaTitle: z.string().trim().optional().nullable(),
  metaDesc: z.string().trim().optional().nullable(),
});

const BlogTagSchema = z.object({
  name: z.string().trim().min(1, "Tag name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Tag slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
});

const BlogAuthorSchema = z.object({
  name: z.string().trim().min(2, "Author name is required"),
  slug: z
    .string()
    .trim()
    .min(2, "Author slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  role: z.string().trim().optional().nullable(),
  bio: z.string().trim().optional().nullable(),
  avatar: z.string().optional().nullable(),
  credentials: z.string().trim().optional().nullable(),
  links: z.record(z.string(), z.any()).optional().nullable(),
  isPublic: z.boolean().default(true),
});

// ==========================================
// HELPERS
// ==========================================

function calculateContentMetrics(html: string): { wordCount: number; readingTimeMin: number } {
  if (!html) return { wordCount: 0, readingTimeMin: 1 };

  // Strip tags and normalize whitespace
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return { wordCount: 0, readingTimeMin: 1 };

  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  // Average reading speed 200 words per minute
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  return { wordCount, readingTimeMin };
}

function triggerCacheAndSeoRevalidation(slug: string, oldSlug?: string | null) {
  try {
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    if (oldSlug && oldSlug !== slug) {
      revalidatePath(`/blog/${oldSlug}`);
    }
    revalidatePath("/sitemap");
    revalidatePath("/sitemap.xml");
  } catch (err) {
    console.warn("[Blog Revalidation Error]:", err);
  }

  // Notify IndexNow about the new/updated article
  pingIndexNow(`${SITE_URL}/blog/${slug}`).catch((err) => {
    console.warn("[IndexNow Background Notification Error]:", err);
  });
}

// ==========================================
// BLOG POST ACTIONS
// ==========================================

/**
 * Creates a new blog post
 */
export async function createBlogPost(rawInput: z.infer<typeof BlogPostInputSchema>) {
  const session = await requireAdmin();
  const validated = BlogPostInputSchema.parse(rawInput);

  // Check unique slug
  const existing = await db.blogPost.findUnique({
    where: { slug: validated.slug },
  });
  if (existing) {
    throw new Error(`The slug "${validated.slug}" is already in use by another article.`);
  }

  const cleanContent = sanitizeBlogHtml(validated.content);
  const { wordCount, readingTimeMin } = calculateContentMetrics(cleanContent);

  const isPub = validated.status === "PUBLISHED";
  const now = new Date();
  const publishedDate = isPub
    ? validated.publishedAt ? new Date(validated.publishedAt) : now
    : validated.publishedAt ? new Date(validated.publishedAt) : now;

  const post = await db.blogPost.create({
    data: {
      title: validated.title,
      slug: validated.slug,
      excerpt: validated.excerpt || null,
      content: cleanContent,
      coverImage: validated.coverImage || null,
      coverImageAlt: validated.coverImageAlt || null,
      ogImage: validated.ogImage || null,
      status: validated.status,
      isPublished: isPub,
      publishedAt: publishedDate,
      scheduledAt: validated.scheduledAt ? new Date(validated.scheduledAt) : null,
      authorId: validated.authorId || null,
      categoryId: validated.categoryId || null,
      readingTimeMin,
      wordCount,
      focusKeyword: validated.focusKeyword || null,
      reviewer: validated.reviewer || null,
      seoScore: validated.seoScore ?? null,
      faq: validated.faq ? (validated.faq as any) : null,
      keyTakeaways: validated.keyTakeaways ? (validated.keyTakeaways as any) : null,
      relatedProductIds: validated.relatedProductIds ? (validated.relatedProductIds as any) : null,
      relatedCollectionIds: validated.relatedCollectionIds ? (validated.relatedCollectionIds as any) : null,
      metaTitle: validated.metaTitle || null,
      metaDesc: validated.metaDesc || null,
      canonicalUrl: validated.canonicalUrl || null,
      noindex: validated.noindex,
      lastReviewedAt: now,
      // Connect tags
      postTags: {
        create: validated.tagIds.map((tagId) => ({
          tagId,
        })),
      },
    },
  });

  // Record initial revision
  await db.blogRevision.create({
    data: {
      postId: post.id,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      savedBy: session.userId || "Admin",
    },
  });

  if (isPub) {
    triggerCacheAndSeoRevalidation(post.slug);
  }

  return { success: true, post };
}

/**
 * Updates an existing blog post and creates a manual save revision
 */
export async function updateBlogPost(id: string, rawInput: z.infer<typeof BlogPostInputSchema>) {
  const session = await requireAdmin();
  const validated = BlogPostInputSchema.parse(rawInput);

  const existing = await db.blogPost.findUnique({
    where: { id },
    include: { postTags: true },
  });
  if (!existing) {
    throw new Error("Post not found.");
  }

  // Slug history / 301 redirection tracking
  let slugHistory: string[] = [];
  if (Array.isArray((existing as any).slugHistory)) {
    slugHistory = [...((existing as any).slugHistory as string[])];
  } else if (typeof (existing as any).slugHistory === "string") {
    try {
      slugHistory = JSON.parse((existing as any).slugHistory);
    } catch {
      slugHistory = [];
    }
  }

  // Check unique slug if changed
  if (validated.slug !== existing.slug) {
    const slugConflict = await db.blogPost.findUnique({
      where: { slug: validated.slug },
    });
    if (slugConflict && slugConflict.id !== id) {
      throw new Error(`The slug "${validated.slug}" is already in use by another article.`);
    }
    if (!slugHistory.includes(existing.slug)) {
      slugHistory.push(existing.slug);
    }
  }

  const cleanContent = sanitizeBlogHtml(validated.content);
  const { wordCount, readingTimeMin } = calculateContentMetrics(cleanContent);

  const isPub = validated.status === "PUBLISHED";
  const now = new Date();
  let publishedDate = existing.publishedAt;
  if (isPub && !existing.isPublished) {
    publishedDate = validated.publishedAt ? new Date(validated.publishedAt) : now;
  } else if (validated.publishedAt) {
    publishedDate = new Date(validated.publishedAt);
  }

  // Sync tags in a transaction
  await db.blogPostTag.deleteMany({
    where: { postId: id },
  });

  const updated = await db.blogPost.update({
    where: { id },
    data: {
      title: validated.title,
      slug: validated.slug,
      slugHistory: slugHistory.length ? slugHistory : undefined,
      excerpt: validated.excerpt || null,
      content: cleanContent,
      coverImage: validated.coverImage || null,
      coverImageAlt: validated.coverImageAlt || null,
      ogImage: validated.ogImage || null,
      status: validated.status,
      isPublished: isPub,
      publishedAt: publishedDate,
      scheduledAt: validated.scheduledAt ? new Date(validated.scheduledAt) : null,
      authorId: validated.authorId || null,
      categoryId: validated.categoryId || null,
      readingTimeMin,
      wordCount,
      focusKeyword: validated.focusKeyword || null,
      reviewer: validated.reviewer || null,
      seoScore: validated.seoScore ?? null,
      faq: validated.faq ? (validated.faq as any) : null,
      keyTakeaways: validated.keyTakeaways ? (validated.keyTakeaways as any) : null,
      relatedProductIds: validated.relatedProductIds ? (validated.relatedProductIds as any) : null,
      relatedCollectionIds: validated.relatedCollectionIds ? (validated.relatedCollectionIds as any) : null,
      metaTitle: validated.metaTitle || null,
      metaDesc: validated.metaDesc || null,
      canonicalUrl: validated.canonicalUrl || null,
      noindex: validated.noindex,
      lastReviewedAt: now,
      postTags: {
        create: validated.tagIds.map((tagId) => ({
          tagId,
        })),
      },
    },
  });

  // Record manual revision
  await db.blogRevision.create({
    data: {
      postId: updated.id,
      title: updated.title,
      excerpt: updated.excerpt,
      content: updated.content,
      savedBy: session.userId || "Admin",
    },
  });

  triggerCacheAndSeoRevalidation(updated.slug, existing.slug);

  return { success: true, post: updated };
}

/**
 * Lightweight autosave: saves content and title without spamming the revision table
 */
export async function autosaveBlogPost(
  id: string,
  input: {
    title?: string;
    content?: string;
    excerpt?: string | null;
  }
) {
  await requireAdmin();

  const existing = await db.blogPost.findUnique({
    where: { id },
    select: { id: true, content: true },
  });
  if (!existing) {
    throw new Error("Post not found for autosave.");
  }

  const cleanContent = input.content !== undefined ? sanitizeBlogHtml(input.content) : existing.content;
  const { wordCount, readingTimeMin } = calculateContentMetrics(cleanContent);

  const updated = await db.blogPost.update({
    where: { id },
    data: {
      ...(input.title ? { title: input.title } : {}),
      ...(input.content !== undefined ? { content: cleanContent } : {}),
      ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
      wordCount,
      readingTimeMin,
    },
    select: {
      id: true,
      updatedAt: true,
      wordCount: true,
      readingTimeMin: true,
    },
  });

  return { success: true, savedAt: updated.updatedAt };
}

/**
 * Deletes a blog post
 */
export async function deleteBlogPost(id: string) {
  await requireAdmin();

  const post = await db.blogPost.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });
  if (!post) {
    throw new Error("Post not found.");
  }

  await db.blogPost.delete({
    where: { id },
  });

  triggerCacheAndSeoRevalidation(post.slug);
  return { success: true };
}

/**
 * Bulk updates post statuses (PUBLISHED, DRAFT, ARCHIVED)
 */
export async function bulkUpdateBlogPostsStatus(
  ids: string[],
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED"
) {
  await requireAdmin();
  if (!ids.length) return { success: true, count: 0 };

  const isPub = status === "PUBLISHED";
  const now = new Date();

  await db.blogPost.updateMany({
    where: { id: { in: ids } },
    data: {
      status,
      isPublished: isPub,
      ...(isPub ? { publishedAt: now } : {}),
      lastReviewedAt: now,
    },
  });

  try {
    revalidatePath("/blog");
    revalidatePath("/sitemap");
  } catch (err) {
    console.warn("Revalidation warning:", err);
  }

  return { success: true, count: ids.length };
}

/**
 * Bulk deletes blog posts
 */
export async function bulkDeleteBlogPosts(ids: string[]) {
  await requireAdmin();
  if (!ids.length) return { success: true, count: 0 };

  await db.blogPost.deleteMany({
    where: { id: { in: ids } },
  });

  try {
    revalidatePath("/blog");
    revalidatePath("/sitemap");
  } catch (err) {
    console.warn("Revalidation warning:", err);
  }

  return { success: true, count: ids.length };
}

/**
 * Duplicates a post into a new draft
 */
export async function duplicateBlogPost(id: string) {
  const session = await requireAdmin();

  const source = await db.blogPost.findUnique({
    where: { id },
    include: { postTags: true },
  });
  if (!source) {
    throw new Error("Source post not found.");
  }

  const baseSlug = `${source.slug}-copy`;
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (await db.blogPost.findUnique({ where: { slug: uniqueSlug } })) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter++;
  }

  const clone = await db.blogPost.create({
    data: {
      title: `${source.title} (Copy)`,
      slug: uniqueSlug,
      excerpt: source.excerpt,
      content: source.content,
      coverImage: source.coverImage,
      coverImageAlt: source.coverImageAlt,
      ogImage: source.ogImage,
      status: "DRAFT",
      isPublished: false,
      publishedAt: new Date(),
      authorId: source.authorId,
      categoryId: source.categoryId,
      readingTimeMin: source.readingTimeMin,
      wordCount: source.wordCount,
      focusKeyword: source.focusKeyword,
      seoScore: source.seoScore,
      faq: source.faq as any,
      keyTakeaways: source.keyTakeaways as any,
      relatedProductIds: source.relatedProductIds as any,
      relatedCollectionIds: source.relatedCollectionIds as any,
      metaTitle: source.metaTitle ? `${source.metaTitle} (Copy)` : null,
      metaDesc: source.metaDesc,
      noindex: true,
      postTags: {
        create: source.postTags.map((t) => ({ tagId: t.tagId })),
      },
    },
  });

  await db.blogRevision.create({
    data: {
      postId: clone.id,
      title: clone.title,
      excerpt: clone.excerpt,
      content: clone.content,
      savedBy: session.userId || "Admin",
    },
  });

  return { success: true, post: clone };
}

/**
 * Fetches revision history for a post
 */
export async function getBlogRevisions(postId: string) {
  await requireAdmin();

  return await db.blogRevision.findMany({
    where: { postId },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      title: true,
      excerpt: true,
      content: true,
      savedBy: true,
      createdAt: true,
    },
  });
}

/**
 * Restores a revision
 */
export async function restoreBlogRevision(postId: string, revisionId: string) {
  const session = await requireAdmin();

  const revision = await db.blogRevision.findUnique({
    where: { id: revisionId },
  });
  if (!revision || revision.postId !== postId) {
    throw new Error("Revision not found.");
  }

  const { wordCount, readingTimeMin } = calculateContentMetrics(revision.content);

  const updated = await db.blogPost.update({
    where: { id: postId },
    data: {
      title: revision.title,
      excerpt: revision.excerpt,
      content: revision.content,
      wordCount,
      readingTimeMin,
    },
  });

  // Log restoration as a new revision
  await db.blogRevision.create({
    data: {
      postId,
      title: revision.title,
      excerpt: revision.excerpt,
      content: revision.content,
      savedBy: `${session.userId || "Admin"} (Restored revision from ${revision.createdAt.toLocaleDateString()})`,
    },
  });

  triggerCacheAndSeoRevalidation(updated.slug);
  return { success: true, post: updated };
}

// ==========================================
// CATEGORY ACTIONS
// ==========================================

export async function createBlogCategory(raw: z.infer<typeof BlogCategorySchema>) {
  await requireAdmin();
  const validated = BlogCategorySchema.parse(raw);

  const existing = await db.blogCategory.findUnique({ where: { slug: validated.slug } });
  if (existing) {
    throw new Error(`Category slug "${validated.slug}" already exists.`);
  }

  const category = await db.blogCategory.create({
    data: validated,
  });

  revalidatePath("/admin/blog/categories");
  revalidatePath("/blog");
  return { success: true, category };
}

export async function updateBlogCategory(id: string, raw: z.infer<typeof BlogCategorySchema>) {
  await requireAdmin();
  const validated = BlogCategorySchema.parse(raw);

  const existing = await db.blogCategory.findUnique({ where: { id } });
  if (!existing) throw new Error("Category not found.");

  if (validated.slug !== existing.slug) {
    const conflict = await db.blogCategory.findUnique({ where: { slug: validated.slug } });
    if (conflict && conflict.id !== id) {
      throw new Error(`Category slug "${validated.slug}" already exists.`);
    }
  }

  const category = await db.blogCategory.update({
    where: { id },
    data: validated,
  });

  revalidatePath("/admin/blog/categories");
  revalidatePath("/blog");
  return { success: true, category };
}

export async function deleteBlogCategory(id: string) {
  await requireAdmin();

  await db.blogCategory.delete({
    where: { id },
  });

  revalidatePath("/admin/blog/categories");
  revalidatePath("/blog");
  return { success: true };
}

export async function reorderBlogCategories(items: { id: string; sortOrder: number }[]) {
  await requireAdmin();

  await db.$transaction(
    items.map((item) =>
      db.blogCategory.update({
        where: { id: item.id },
        data: { sortOrder: item.sortOrder },
      })
    )
  );

  revalidatePath("/admin/blog/categories");
  revalidatePath("/blog");
  return { success: true };
}

// ==========================================
// TAG ACTIONS
// ==========================================

export async function createBlogTag(raw: z.infer<typeof BlogTagSchema>) {
  await requireAdmin();
  const validated = BlogTagSchema.parse(raw);

  const existing = await db.blogTag.findUnique({ where: { slug: validated.slug } });
  if (existing) {
    throw new Error(`Tag slug "${validated.slug}" already exists.`);
  }

  const tag = await db.blogTag.create({
    data: validated,
  });

  revalidatePath("/admin/blog/tags");
  return { success: true, tag };
}

export async function updateBlogTag(id: string, raw: z.infer<typeof BlogTagSchema>) {
  await requireAdmin();
  const validated = BlogTagSchema.parse(raw);

  const existing = await db.blogTag.findUnique({ where: { id } });
  if (!existing) throw new Error("Tag not found.");

  if (validated.slug !== existing.slug) {
    const conflict = await db.blogTag.findUnique({ where: { slug: validated.slug } });
    if (conflict && conflict.id !== id) {
      throw new Error(`Tag slug "${validated.slug}" already exists.`);
    }
  }

  const tag = await db.blogTag.update({
    where: { id },
    data: validated,
  });

  revalidatePath("/admin/blog/tags");
  return { success: true, tag };
}

export async function deleteBlogTag(id: string) {
  await requireAdmin();

  await db.blogTag.delete({
    where: { id },
  });

  revalidatePath("/admin/blog/tags");
  return { success: true };
}

// ==========================================
// AUTHOR ACTIONS
// ==========================================

export async function createBlogAuthor(raw: z.infer<typeof BlogAuthorSchema>) {
  await requireAdmin();
  const validated = BlogAuthorSchema.parse(raw);

  const existing = await db.blogAuthor.findUnique({ where: { slug: validated.slug } });
  if (existing) {
    throw new Error(`Author slug "${validated.slug}" already exists.`);
  }

  const author = await db.blogAuthor.create({
    data: {
      ...validated,
      links: validated.links ? (validated.links as any) : null,
    },
  });

  revalidatePath("/admin/blog/authors");
  return { success: true, author };
}

export async function updateBlogAuthor(id: string, raw: z.infer<typeof BlogAuthorSchema>) {
  await requireAdmin();
  const validated = BlogAuthorSchema.parse(raw);

  const existing = await db.blogAuthor.findUnique({ where: { id } });
  if (!existing) throw new Error("Author not found.");

  if (validated.slug !== existing.slug) {
    const conflict = await db.blogAuthor.findUnique({ where: { slug: validated.slug } });
    if (conflict && conflict.id !== id) {
      throw new Error(`Author slug "${validated.slug}" already exists.`);
    }
  }

  const author = await db.blogAuthor.update({
    where: { id },
    data: {
      ...validated,
      links: validated.links ? (validated.links as any) : null,
    },
  });

  revalidatePath("/admin/blog/authors");
  return { success: true, author };
}

export async function deleteBlogAuthor(id: string) {
  await requireAdmin();

  await db.blogAuthor.delete({
    where: { id },
  });

  revalidatePath("/admin/blog/authors");
  return { success: true };
}

// ==========================================
// INTERNAL LINK SEARCH SUGGESTER
// ==========================================

export interface InternalLinkResult {
  title: string;
  url: string;
  type: "product" | "collection" | "category" | "post";
  subtitle?: string;
}

/**
 * Searches across products, collections, categories, and published articles
 * to provide instant internal link suggestions inside the rich editor.
 */
export async function searchInternalLinks(query: string): Promise<InternalLinkResult[]> {
  await requireAdmin();
  const trimmed = (query || "").trim().toLowerCase();
  if (!trimmed || trimmed.length < 2) return [];

  const [products, collections, categories, posts] = await Promise.all([
    db.product.findMany({
      where: {
        isArchived: false,
        name: { contains: trimmed },
      },
      select: { name: true, slug: true, category: { select: { name: true } } },
      take: 5,
    }),
    db.collection.findMany({
      where: {
        isActive: true,
        name: { contains: trimmed },
      },
      select: { name: true, slug: true },
      take: 4,
    }),
    db.category.findMany({
      where: {
        name: { contains: trimmed },
      },
      select: { name: true, slug: true },
      take: 4,
    }),
    db.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        title: { contains: trimmed },
      },
      select: { title: true, slug: true },
      take: 5,
    }),
  ]);

  const results: InternalLinkResult[] = [];

  for (const p of products) {
    results.push({
      title: p.name,
      url: `/product/${p.slug}`,
      type: "product",
      subtitle: p.category?.name || "Rug Product",
    });
  }

  for (const c of collections) {
    results.push({
      title: c.name,
      url: `/collections/${c.slug}`,
      type: "collection",
      subtitle: "Collection",
    });
  }

  for (const cat of categories) {
    results.push({
      title: cat.name,
      url: `/category/${cat.slug}`,
      type: "category",
      subtitle: "Product Category",
    });
  }

  for (const post of posts) {
    results.push({
      title: post.title,
      url: `/blog/${post.slug}`,
      type: "post",
      subtitle: "Published Article",
    });
  }

  return results;
}

/**
 * Returns comprehensive blog analytics: views, top posts, UTM distribution clicks,
 * product click-throughs, newsletter signups from posts, and custom inquiry attribution.
 */
export async function getBlogAnalyticsOverview() {
  await requireAdmin();

  const [aggregates, topPosts, distributions, newsletterCount, recentSubscribers, inquiryCount, recentInquiries] =
    await Promise.all([
      db.blogPost.aggregate({
        _sum: {
          viewCount: true,
          productClicks: true,
        },
        _count: {
          id: true,
        },
      }),
      db.blogPost.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          title: true,
          slug: true,
          viewCount: true,
          productClicks: true,
          publishedAt: true,
        },
        orderBy: { viewCount: "desc" },
        take: 5,
      }),
      db.blogDistribution.findMany({
        select: {
          platform: true,
          utm: true,
          clicks: true,
          post: { select: { title: true, slug: true } },
        },
        orderBy: { clicks: "desc" },
      }),
      db.subscriber.count({
        where: {
          source: {
            startsWith: "BLOG",
          },
        },
      }),
      db.subscriber.findMany({
        where: {
          source: {
            startsWith: "BLOG",
          },
        },
        select: {
          id: true,
          email: true,
          source: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      db.customInquiry.count({
        where: {
          source: {
            startsWith: "BLOG",
          },
        },
      }),
      db.customInquiry.findMany({
        where: {
          source: {
            startsWith: "BLOG",
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          clientType: true,
          source: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const utmByPlatform: Record<string, number> = {};
  for (const d of distributions) {
    utmByPlatform[d.platform] = (utmByPlatform[d.platform] || 0) + (d.clicks || 0);
  }

  return {
    totalViews: aggregates._sum.viewCount || 0,
    totalProductClicks: aggregates._sum.productClicks || 0,
    totalPosts: aggregates._count.id || 0,
    topPosts: topPosts.map((p) => ({
      ...p,
      publishedAt: p.publishedAt.toISOString(),
    })),
    utmByPlatform,
    distributions,
    newsletterTotalFromBlog: newsletterCount,
    newsletterRecentFromBlog: recentSubscribers.map((s) => ({
      ...s,
      createdAt: s.createdAt.toISOString(),
    })),
    inquiryTotalFromBlog: inquiryCount,
    inquiryRecentFromBlog: recentInquiries.map((i) => ({
      ...i,
      createdAt: i.createdAt.toISOString(),
    })),
  };
}

