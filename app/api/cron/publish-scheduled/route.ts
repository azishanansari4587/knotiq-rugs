import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { pingIndexNow } from "@/lib/seo/indexnow";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Scheduled Blog Publishing Cron Endpoint
 *
 * Triggered by Vercel Cron, external cron jobs, or host triggers.
 * Protected by CRON_SECRET header or query parameter.
 *
 * Checks for blog posts with status = SCHEDULED whose scheduledAt <= now.
 * Transitions them to PUBLISHED, revalidates cache, and notifies IndexNow.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const authHeader = request.headers.get("authorization");
    const secretParam = searchParams.get("secret");

    const expectedSecret = process.env.CRON_SECRET;

    // Verify authentication secret
    if (expectedSecret) {
      const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.substring(7).trim() : null;
      const isAuthorized = bearerToken === expectedSecret || secretParam === expectedSecret;

      if (!isAuthorized) {
        return NextResponse.json(
          { error: "Unauthorized: Invalid or missing cron secret." },
          { status: 401 }
        );
      }
    } else if (process.env.NODE_ENV === "production") {
      console.warn("[Cron Blog] Warning: CRON_SECRET is not configured in production environment.");
    }

    const now = new Date();

    // Find all scheduled posts due for release
    const duePosts = await db.blogPost.findMany({
      where: {
        status: "SCHEDULED",
        scheduledAt: { lte: now },
      },
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        excerpt: true,
        scheduledAt: true,
      },
    });

    if (duePosts.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No scheduled posts due for publishing.",
        timestamp: now.toISOString(),
        publishedCount: 0,
        published: [],
      });
    }

    const publishedResults: Array<{ id: string; slug: string; title: string }> = [];
    const urlsToPing: string[] = [];

    for (const post of duePosts) {
      const releaseDate = post.scheduledAt || now;

      // 1. Update post to PUBLISHED
      await db.blogPost.update({
        where: { id: post.id },
        data: {
          status: "PUBLISHED",
          isPublished: true,
          publishedAt: releaseDate,
          lastReviewedAt: now,
        },
      });

      // 2. Write automatic system revision log
      await db.blogRevision.create({
        data: {
          postId: post.id,
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          savedBy: "Cron Scheduler",
        },
      }).catch((err) => console.warn(`Failed to create revision for post ${post.id}:`, err));

      // 3. Revalidate paths
      try {
        revalidatePath("/blog");
        revalidatePath(`/blog/${post.slug}`);
        revalidatePath("/sitemap");
        revalidatePath("/sitemap.xml");
      } catch (err) {
        console.warn(`[Cron Blog] Cache revalidation error for ${post.slug}:`, err);
      }

      urlsToPing.push(`${SITE_URL}/blog/${post.slug}`);
      publishedResults.push({ id: post.id, slug: post.slug, title: post.title });
    }

    // 4. Ping search engines via IndexNow
    if (urlsToPing.length > 0) {
      pingIndexNow(urlsToPing).catch((err) => console.warn("[Cron Blog] IndexNow notification failed:", err));
    }

    return NextResponse.json({
      success: true,
      message: `Successfully released ${publishedResults.length} scheduled post(s).`,
      timestamp: now.toISOString(),
      publishedCount: publishedResults.length,
      published: publishedResults,
    });
  } catch (error: any) {
    console.error("[Cron Blog] Uncaught scheduled publishing error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error releasing scheduled posts." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  return GET(request);
}
