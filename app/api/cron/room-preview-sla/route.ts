import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ROOM_PREVIEW_STATUS } from "@/lib/room-preview/constants";
import { sendRoomPreviewReminderEmail } from "@/lib/room-preview/emails";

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

    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // 1. Send 24-Hour Reminders
    const dueForReminder = await (db as any).roomPreviewRequest.findMany({
      where: {
        status: ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO,
        createdAt: { lte: twentyFourHoursAgo },
        reminderSentAt: null,
      },
    });

    let remindersSent = 0;
    for (const item of dueForReminder) {
      try {
        await sendRoomPreviewReminderEmail({
          publicId: item.publicId,
          customerEmail: item.customerEmail,
          customerName: item.customerName,
          productName: item.productName,
          selectedSize: item.selectedSize,
          accessToken: item.accessToken,
          productSlug: item.productSlug,
        });

        await (db as any).roomPreviewRequest.update({
          where: { id: item.id },
          data: {
            reminderSentAt: now,
            events: {
              create: {
                fromStatus: item.status,
                toStatus: item.status,
                actor: "system:cron",
                note: "24-hour reminder email dispatched to customer",
              },
            },
          },
        });
        remindersSent++;
      } catch (emailErr) {
        console.error(`Failed to dispatch reminder to ${item.publicId}:`, emailErr);
      }
    }

    // 2. Mark requests older than 7 days as EXPIRED
    const dueForExpiry = await (db as any).roomPreviewRequest.findMany({
      where: {
        status: ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO,
        createdAt: { lte: sevenDaysAgo },
      },
    });

    let expiredCount = 0;
    for (const item of dueForExpiry) {
      await (db as any).roomPreviewRequest.update({
        where: { id: item.id },
        data: {
          status: ROOM_PREVIEW_STATUS.EXPIRED,
          events: {
            create: {
              fromStatus: item.status,
              toStatus: ROOM_PREVIEW_STATUS.EXPIRED,
              actor: "system:cron",
              note: "Expired: Room photo not received within 7-day studio reservation window.",
            },
          },
        },
      });
      expiredCount++;
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      remindersSent,
      expiredCount,
    });
  } catch (err: any) {
    console.error("[RoomPreview SLA Cron Error]:", err);
    return NextResponse.json(
      { error: err.message || "Failed to execute Room Preview SLA cron" },
      { status: 500 }
    );
  }
}

