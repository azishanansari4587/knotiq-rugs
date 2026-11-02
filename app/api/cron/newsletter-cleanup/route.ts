import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const authHeader = request.headers.get("authorization");
    const secretParam = searchParams.get("secret");
    const expectedSecret = process.env.CRON_SECRET;

    if (expectedSecret) {
      const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.substring(7).trim()
        : null;
      const isAuthorized = bearerToken === expectedSecret || secretParam === expectedSecret;

      if (!isAuthorized) {
        return NextResponse.json(
          { error: "Unauthorized: Invalid or missing cron secret." },
          { status: 401 }
        );
      }
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // GDPR Data Minimization: Delete unconfirmed double opt-in signups older than 7 days
    const staleUnconfirmed = await db.subscriber.findMany({
      where: {
        status: "PENDING_CONFIRMATION",
        createdAt: { lt: sevenDaysAgo },
      },
      select: { id: true },
    });

    const staleIds = staleUnconfirmed.map((s) => s.id);

    let deletedSubscribersCount = 0;
    if (staleIds.length > 0) {
      // Delete associated consent logs first
      await db.newsletterConsentLog.deleteMany({
        where: { subscriberId: { in: staleIds } },
      });

      const deleteRes = await db.subscriber.deleteMany({
        where: { id: { in: staleIds } },
      });
      deletedSubscribersCount = deleteRes.count;
    }

    return NextResponse.json({
      success: true,
      message: `Cleaned up ${deletedSubscribersCount} expired unconfirmed signups older than 7 days.`,
      prunedCount: deletedSubscribersCount,
    });
  } catch (error) {
    console.error("[Cron Newsletter Cleanup] Error:", error);
    return NextResponse.json(
      { error: "Cleanup error", details: String(error) },
      { status: 500 }
    );
  }
}

