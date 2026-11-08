import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { approveCommission } from "@/lib/referral/service";
import { processReferralNotification } from "@/lib/referral/notifications";
import { CommissionStatus, ReferralNotificationStatus } from "@/lib/referral/types";

export const dynamic = "force-dynamic";

/**
 * Cron Endpoint: Referral Automations
 * 1. Auto-approves commissions after the 14-day client satisfaction hold
 * 2. Processes queued notifications (Email & WhatsApp)
 *
 * Frequency: Every 15-30 minutes
 * Protected by CRON_SECRET authorization header or ?secret= query parameter.
 */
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

    const now = new Date();

    // 1. Find and approve matured pending commissions
    const dueAttributions = await db.referralAttribution.findMany({
      where: {
        status: CommissionStatus.PENDING,
        approvalDueDate: { lte: now },
      },
      take: 50,
      select: { id: true, orderId: true },
    });

    const approvedIds: string[] = [];
    for (const attr of dueAttributions) {
      try {
        await approveCommission(attr.id, "CRON_AUTO_APPROVAL");
        approvedIds.push(attr.id);
      } catch (err) {
        console.error(`[Cron Referrals] Failed to auto-approve attribution ${attr.id}:`, err);
      }
    }

    // 2. Process queued notifications
    const queuedNotifications = await db.referralNotification.findMany({
      where: {
        status: { in: [ReferralNotificationStatus.QUEUED, ReferralNotificationStatus.FAILED] },
        retryCount: { lt: 3 },
      },
      take: 30,
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    let sentCount = 0;
    for (const item of queuedNotifications) {
      const res = await processReferralNotification(item.id);
      if (res.success) sentCount++;
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      summary: {
        commissionsMatured: dueAttributions.length,
        commissionsApproved: approvedIds.length,
        notificationsProcessed: queuedNotifications.length,
        notificationsSent: sentCount,
      },
    });
  } catch (error: any) {
    console.error("[Cron Referrals Error]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error?.message },
      { status: 500 }
    );
  }
}

