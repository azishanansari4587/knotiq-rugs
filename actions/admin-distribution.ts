// @ts-nocheck
"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import {
  generateRedditDraft,
  generateQuoraDraft,
  generateMediumDraft,
  generateLinkedInDraft,
  generatePinterestDraft,
  generateThreadsDraft,
  generateInstagramDraft,
  generateNewsletterDraft,
  generateRepurposedAssets,
  KNOWN_SOCIAL_PLATFORMS,
  buildUtmUrl,
  PostContext,
} from "@/lib/blog-distribution";

export interface QuoraQuestionItem {
  id: string;
  url: string;
  title?: string;
  status: "TODO" | "ANSWERED";
  answerUrl?: string;
  createdAt: string;
}

/**
 * Fetches post details and generates all assisted syndication drafts + repurposed assets
 */
export async function getDistributionPostData(postId: string) {
  await requireAdmin();

  const post = await db.blogPost.findUnique({
    where: { id: postId },
    include: {
      distributions: true,
      category: { select: { name: true } },
    },
  });

  if (!post) {
    throw new Error("Post not found");
  }

  const context: PostContext = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    author: post.author,
    categoryName: post.category?.name,
    keyTakeaways: Array.isArray(post.keyTakeaways) ? (post.keyTakeaways as string[]) : [],
    faq: Array.isArray(post.faq) ? (post.faq as Array<{ q: string; a: string }>) : [],
  };

  const drafts = {
    reddit: generateRedditDraft(context),
    quora: generateQuoraDraft(context, false),
    medium: generateMediumDraft(context),
    linkedin: generateLinkedInDraft(context),
    pinterest: generatePinterestDraft(context),
    threads: generateThreadsDraft(context),
    instagram: generateInstagramDraft(context),
    newsletter: generateNewsletterDraft(context),
  };

  const repurposed = generateRepurposedAssets(context);

  // Parse existing Quora questions from Quora distribution notes (JSON string or plain text)
  const quoraDist = post.distributions.find((d: any) => d.platform.toLowerCase() === "quora");
  let quoraQuestions: QuoraQuestionItem[] = [];
  if (quoraDist?.notes) {
    try {
      const parsed = JSON.parse(quoraDist.notes);
      if (Array.isArray(parsed)) {
        quoraQuestions = parsed;
      }
    } catch {
      // not JSON, fallback empty
    }
  }

  return {
    post: {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      status: post.status,
      publishedAt: post.publishedAt,
    },
    distributions: post.distributions,
    drafts,
    repurposed,
    quoraQuestions,
    platforms: KNOWN_SOCIAL_PLATFORMS,
  };
}

/**
 * Saves or updates a platform distribution log (DRAFTED, POSTED, SKIPPED)
 */
export async function updateDistributionLog(data: {
  postId: string;
  platform: string;
  status: "DRAFTED" | "POSTED" | "SKIPPED";
  url?: string | null;
  notes?: string | null;
}) {
  await requireAdmin();

  const platformKey = data.platform.toUpperCase();
  const utm = buildUtmUrl(data.postId, data.platform.toLowerCase());

  const existing = await db.blogDistribution.findUnique({
    where: {
      postId_platform: {
        postId: data.postId,
        platform: platformKey,
      },
    },
  });

  const now = new Date();
  const postedAt =
    data.status === "POSTED"
      ? existing?.postedAt || now
      : data.status === "SKIPPED"
      ? null
      : existing?.postedAt || null;

  const result = await db.blogDistribution.upsert({
    where: {
      postId_platform: {
        postId: data.postId,
        platform: platformKey,
      },
    },
    create: {
      postId: data.postId,
      platform: platformKey,
      status: data.status,
      url: data.url || null,
      postedAt,
      utm,
      notes: data.notes || null,
    },
    update: {
      status: data.status,
      url: data.url !== undefined ? data.url : existing?.url,
      postedAt,
      notes: data.notes !== undefined ? data.notes : existing?.notes,
    },
  });

  revalidatePath("/admin/blog/distribution");
  return { success: true, distribution: result };
}

/**
 * Manages Quora "Questions to answer" tracker list
 */
export async function saveQuoraQuestions(postId: string, questions: QuoraQuestionItem[]) {
  await requireAdmin();

  const platformKey = "QUORA";
  const notesJson = JSON.stringify(questions);
  const utm = buildUtmUrl(postId, "quora", "community");

  const existing = await db.blogDistribution.findUnique({
    where: {
      postId_platform: {
        postId,
        platform: platformKey,
      },
    },
  });

  await db.blogDistribution.upsert({
    where: {
      postId_platform: {
        postId,
        platform: platformKey,
      },
    },
    create: {
      postId,
      platform: platformKey,
      status: questions.some((q) => q.status === "ANSWERED") ? "POSTED" : "DRAFTED",
      notes: notesJson,
      utm,
    },
    update: {
      notes: notesJson,
      status: questions.some((q) => q.status === "ANSWERED") ? "POSTED" : existing?.status || "DRAFTED",
    },
  });

  revalidatePath("/admin/blog/distribution");
  return { success: true, questions };
}
