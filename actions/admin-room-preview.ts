"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import {
  markPhotoReceived,
  markDelivered,
  rejectAndRefund,
} from "@/lib/room-preview/service";
import {
  buildAdminWhatsAppReplyTemplate,
  ROOM_PREVIEW_STATUS,
} from "@/lib/room-preview/constants";
import { SITE_URL } from "@/lib/seo";

export interface RoomPreviewFilter {
  status?: string;
  search?: string;
}

export async function getRoomPreviewsAdmin(filter?: RoomPreviewFilter) {
  await requireAdmin();

  const now = new Date();
  let where: any = {};

  if (filter?.search?.trim()) {
    const q = filter.search.trim();
    where.OR = [
      { publicId: { contains: q } },
      { customerEmail: { contains: q } },
      { productName: { contains: q } },
      { customerName: { contains: q } },
    ];
  }

  if (filter?.status && filter.status !== "ALL") {
    if (filter.status === "OVERDUE") {
      where.status = ROOM_PREVIEW_STATUS.PHOTO_RECEIVED;
      where.slaDueAt = { lt: now };
    } else {
      where.status = filter.status;
    }
  }

  const [items, total, awaitingPhoto, inProgress, delivered, overdue] = await Promise.all([
    (db as any).roomPreviewRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        events: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    }),
    (db as any).roomPreviewRequest.count(),
    (db as any).roomPreviewRequest.count({
      where: { status: ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO },
    }),
    (db as any).roomPreviewRequest.count({
      where: { status: ROOM_PREVIEW_STATUS.PHOTO_RECEIVED },
    }),
    (db as any).roomPreviewRequest.count({
      where: { status: ROOM_PREVIEW_STATUS.DELIVERED },
    }),
    (db as any).roomPreviewRequest.count({
      where: {
        status: ROOM_PREVIEW_STATUS.PHOTO_RECEIVED,
        slaDueAt: { lt: now },
      },
    }),
  ]);

  return {
    items,
    stats: {
      total,
      awaitingPhoto,
      inProgress,
      delivered,
      overdue,
    },
  };
}

export async function markPhotoReceivedAdminAction(
  id: string,
  whatsappPhone?: string,
  notes?: string
) {
  const admin = await requireAdmin();
  const updated = await markPhotoReceived({
    id,
    adminEmail: admin.userId,
    whatsappPhone,
    notes,
  });
  revalidatePath("/admin/room-previews");
  return { success: true, data: updated };
}

export async function markDeliveredAdminAction(id: string, deliveryNotes?: string) {
  const admin = await requireAdmin();
  const updated = await markDelivered({
    id,
    adminEmail: admin.userId,
    deliveryNotes,
  });
  revalidatePath("/admin/room-previews");
  return { success: true, data: updated };
}

export async function rejectAndRefundAdminAction(id: string, reason: string) {
  const admin = await requireAdmin();
  const updated = await rejectAndRefund({
    id,
    adminEmail: admin.userId,
    reason,
  });
  revalidatePath("/admin/room-previews");
  return { success: true, data: updated };
}

export async function getReplyTemplateAdminAction(id: string) {
  await requireAdmin();

  const item = await (db as any).roomPreviewRequest.findUnique({
    where: { id },
  });

  if (!item) {
    throw new Error("Room Preview not found");
  }

  const productUrl = item.productSlug
    ? `${SITE_URL}/product/${item.productSlug}`
    : `${SITE_URL}/rugs`;

  const template = buildAdminWhatsAppReplyTemplate({
    customerName: item.customerName,
    productName: item.productName,
    selectedSize: item.selectedSize,
    productUrl,
  });

  return { template };
}
