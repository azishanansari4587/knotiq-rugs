"use server";

import { db, getTradeDb } from "@/lib/db";
import { getTradeSession } from "@/lib/trade-auth";
import { revalidatePath as nextRevalidatePath } from "next/cache";

function revalidatePath(path: string) {
  try {
    nextRevalidatePath(path);
  } catch {
    // In standalone test runner, safe no-op
  }
}

function getSafeDb(): any {
  return getTradeDb() || db;
}

export type NotificationCategory =
  | "APPLICATION"
  | "QUOTE"
  | "ORDER"
  | "INVOICE"
  | "MEMO"
  | "HOLD"
  | "MESSAGE"
  | "MILESTONE"
  | "ADMIN";

export interface TradeNotificationItem {
  id: string;
  tradeAccountId: string;
  userId?: string | null;
  title: string;
  message: string;
  category: NotificationCategory | string;
  actionUrl?: string | null;
  isRead: boolean;
  readAt?: Date | null;
  metadata?: any;
  createdAt: Date;
}

/**
 * Retrieves the recent in-portal notifications and unread count for the active trade account.
 */
export async function getTradeNotifications(): Promise<{
  notifications: TradeNotificationItem[];
  unreadCount: number;
}> {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.tradeAccount) {
    return { notifications: [], unreadCount: 0 };
  }

  const accountId = session.tradeAccount.id;
  const prisma = getSafeDb();

  try {
    const [notifications, unreadCount] = await Promise.all([
      prisma.tradeNotification.findMany({
        where: { tradeAccountId: accountId },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.tradeNotification.count({
        where: { tradeAccountId: accountId, isRead: false },
      }),
    ]);

    return { notifications, unreadCount };
  } catch (error) {
    console.error("Error fetching trade notifications:", error);
    return { notifications: [], unreadCount: 0 };
  }
}

/**
 * Marks a single in-portal notification as read.
 * Strict IDOR Defense: Only the owning trade account can mark their notification as read.
 */
export async function markTradeNotificationAsRead(notificationId: string): Promise<{
  success: boolean;
  message: string;
}> {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.tradeAccount) {
    return { success: false, message: "Unauthorized." };
  }

  const prisma = getSafeDb();

  try {
    const existing = await prisma.tradeNotification.findFirst({
      where: {
        id: notificationId,
        tradeAccountId: session.tradeAccount.id, // IDOR check
      },
    });

    if (!existing) {
      return { success: false, message: "Notification not found or access denied." };
    }

    await prisma.tradeNotification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    revalidatePath("/trade/portal");
    return { success: true, message: "Marked as read." };
  } catch (error: any) {
    return { success: false, message: error.message || "Failed to update notification." };
  }
}

/**
 * Marks all notifications as read for the current trade account.
 */
export async function markAllTradeNotificationsAsRead(): Promise<{
  success: boolean;
  count: number;
}> {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.tradeAccount) {
    return { success: false, count: 0 };
  }

  const prisma = getSafeDb();

  try {
    const result = await prisma.tradeNotification.updateMany({
      where: {
        tradeAccountId: session.tradeAccount.id,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    revalidatePath("/trade/portal");
    return { success: true, count: result.count };
  } catch (error) {
    return { success: false, count: 0 };
  }
}

/**
 * Helper to dispatch an in-portal notification to a trade account.
 */
export async function createTradeNotification(params: {
  tradeAccountId: string;
  userId?: string | null;
  title: string;
  message: string;
  category: NotificationCategory;
  actionUrl?: string | null;
  metadata?: any;
}): Promise<TradeNotificationItem | null> {
  const prisma = getSafeDb();
  try {
    return await prisma.tradeNotification.create({
      data: {
        tradeAccountId: params.tradeAccountId,
        userId: params.userId || null,
        title: params.title,
        message: params.message,
        category: params.category,
        actionUrl: params.actionUrl || null,
        metadata: params.metadata || null,
        isRead: false,
      },
    });
  } catch (err) {
    console.error("Failed to create trade notification:", err);
    return null;
  }
}

/**
 * Records an urgent administrative alert in audit logs and system notifications.
 * Triggered on:
 * - New trade application
 * - New RFQ submitted
 * - New Purchase Order (PO) placed
 * - New payment proof / wire receipt uploaded
 */
export async function createAdminAlert(params: {
  type: "APPLICATION" | "RFQ" | "PO" | "PAYMENT_PROOF";
  title: string;
  details: string;
  entityId: string;
  companyName?: string;
  actionUrl?: string;
  metadata?: any;
}) {
  const prisma = getSafeDb();
  try {
    const auditRecord = await prisma.tradeAuditLog.create({
      data: {
        entityType: params.type,
        entityId: params.entityId,
        action: `ADMIN_ALERT_${params.type}`,
        performedBy: "SYSTEM_TRIGGER",
        note: `[Admin Alert: ${params.type}] ${params.title} - ${params.details}`,
        newState: {
          alertType: params.type,
          title: params.title,
          details: params.details,
          companyName: params.companyName || "Trade Client",
          actionUrl: params.actionUrl || `/admin/trade/${params.type.toLowerCase()}s`,
          metadata: params.metadata || {},
          alertTimestamp: new Date().toISOString(),
        },
      },
    });

    return {
      success: true,
      alertId: auditRecord.id,
      type: params.type,
      title: params.title,
    };
  } catch (error: any) {
    console.error("Failed to record admin alert:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Returns recent administrative alerts for the admin dashboard.
 */
export async function getAdminAlerts(limit: number = 20) {
  const session = await getTradeSession();
  if (!session.isAdmin) {
    return [];
  }

  const prisma = getSafeDb();
  try {
    return await prisma.tradeAuditLog.findMany({
      where: {
        action: { startsWith: "ADMIN_ALERT_" },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  } catch {
    return [];
  }
}
