"use server";

import { db, getTradeDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { revalidatePath } from "next/cache";
import {
  sendTradeApplicationApprovedEmail,
  sendTradeApplicationRejectedEmail,
} from "@/lib/mail";
import { sanitizeText } from "@/lib/sanitize";

export async function getTradeApplications(statusFilter?: string) {
  await requireAdmin();

  const whereClause: any = {};
  if (statusFilter && statusFilter !== "ALL") {
    whereClause.status = statusFilter;
  }

  const prisma = getTradeDb() || db;
  const tradeAppModel = (prisma as any).tradeApplication;

  if (!tradeAppModel) {
    console.warn("tradeApplication model not found on prisma instance");
    return [];
  }

  const applications = await tradeAppModel.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  return applications.map((app: any) => ({
    id: app.id,
    track: app.track,
    status: app.status,
    companyName: app.companyName,
    businessType: app.businessType,
    website: app.website,
    country: app.country,
    city: app.city,
    yearsInBusiness: app.yearsInBusiness,
    taxId: app.taxId,
    contactName: app.contactName,
    contactRole: app.contactRole,
    contactEmail: app.contactEmail,
    contactPhone: app.contactPhone,
    categoriesOfInterest: app.categoriesOfInterest || [],
    estimatedVolume: app.estimatedVolume,
    customNeeds: app.customNeeds,
    targetMarkets: app.targetMarkets,
    hearAboutUs: app.hearAboutUs,
    notes: app.notes,
    adminNotes: app.adminNotes,
    reviewedBy: app.reviewedBy,
    reviewedAt: app.reviewedAt?.toISOString() || null,
    createdAt: app.createdAt.toISOString(),
  }));
}

export async function getTradeApplicationDetails(id: string) {
  await requireAdmin();

  const prisma = getTradeDb() || db;
  const application = await (prisma as any).tradeApplication.findUnique({
    where: { id },
    include: {
      user: true,
    },
  });

  if (!application) {
    throw new Error("Application not found.");
  }

  const auditLogs = await (prisma as any).tradeAuditLog.findMany({
    where: {
      entityType: "APPLICATION",
      entityId: id,
    },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  return {
    application: {
      ...application,
      createdAt: application.createdAt.toISOString(),
      updatedAt: application.updatedAt.toISOString(),
      reviewedAt: application.reviewedAt?.toISOString() || null,
    },
    auditLogs: auditLogs.map((log: any) => ({
      id: log.id,
      action: log.action,
      performedBy: log.performedBy,
      note: log.note,
      createdAt: log.createdAt.toISOString(),
    })),
  };
}

export async function approveTradeApplication(
  applicationId: string,
  options: {
    discountPercent?: number;
    priceMultiplier?: number;
    assignedManager?: string;
    currency?: string;
    notes?: string;
  } = {}
) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const application = await (prisma as any).tradeApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    return { success: false, message: "Application not found." };
  }

  const discountPercent = options.discountPercent ?? (application.track === "WHOLESALE" ? 25.0 : 20.0);
  const priceMultiplier = options.priceMultiplier ?? (100 - discountPercent) / 100;
  const currency = options.currency || "USD";
  const assignedManager = options.assignedManager || "Bhadohi Master Atelier";

  // Check if User already exists with contactEmail
  let user = await (prisma as any).user.findUnique({
    where: { email: application.contactEmail.toLowerCase().trim() },
  });

  if (!user) {
    // Create new customer user with randomized temporary password hash
    const bcrypt = await import("bcryptjs");
    const tempPasswordHash = await bcrypt.hash(Math.random().toString(36), 10);
    const names = application.contactName.trim().split(" ");
    const firstName = names[0] || "Trade";
    const lastName = names.slice(1).join(" ") || "Partner";

    user = await (prisma as any).user.create({
      data: {
        email: application.contactEmail.toLowerCase().trim(),
        firstName,
        lastName,
        password: tempPasswordHash,
        phone: application.contactPhone,
        tradeStatus: "APPROVED",
        tradeTrack: application.track,
      },
    });
  } else {
    // Update existing user
    await (prisma as any).user.update({
      where: { id: user.id },
      data: {
        tradeStatus: "APPROVED",
        tradeTrack: application.track,
      },
    });
  }

  // Check or create TradeAccount
  let tradeAccount = await (prisma as any).tradeAccount.findUnique({
    where: { userId: user.id },
  });

  if (!tradeAccount) {
    tradeAccount = await (prisma as any).tradeAccount.create({
      data: {
        userId: user.id,
        companyName: application.companyName,
        businessType: application.businessType,
        tradeStatus: "APPROVED",
        track: application.track,
        country: application.country,
        city: application.city,
        taxId: application.taxId,
        website: application.website,
        currency,
        discountPercent,
        priceMultiplier,
        assignedManager,
        notes: options.notes ? sanitizeText(options.notes, 2000) : null,
        approvedAt: new Date(),
        approvedBy: admin.userId,
      },
    });
  } else {
    tradeAccount = await (prisma as any).tradeAccount.update({
      where: { id: tradeAccount.id },
      data: {
        tradeStatus: "APPROVED",
        track: application.track,
        discountPercent,
        priceMultiplier,
        assignedManager,
        currency,
        approvedAt: new Date(),
        approvedBy: admin.userId,
      },
    });
  }

  // Update Application record
  await (prisma as any).tradeApplication.update({
    where: { id: applicationId },
    data: {
      status: "APPROVED",
      userId: user.id,
      reviewedBy: admin.userId,
      reviewedAt: new Date(),
      adminNotes: options.notes ? sanitizeText(options.notes, 2000) : null,
    },
  });

  // Audit log
  await (prisma as any).tradeAuditLog.create({
    data: {
      entityType: "APPLICATION",
      entityId: applicationId,
      action: "APPROVE",
      performedBy: admin.userId,
      note: `Application approved with ${discountPercent}% discount by admin`,
      newState: {
        status: "APPROVED",
        tradeAccountId: tradeAccount.id,
        discountPercent,
      },
    },
  }).catch((err: any) => console.warn("Could not log approval audit:", err));

  // Send branded approval email
  sendTradeApplicationApprovedEmail({
    applicantEmail: application.contactEmail,
    applicantName: application.contactName,
    companyName: application.companyName,
    track: application.track,
    discountPercent,
  }).catch((emailErr) => console.error("Failed to send approval email:", emailErr));

  revalidatePath("/admin/trade");
  revalidatePath("/trade/portal/dashboard");

  return {
    success: true,
    message: `Application approved! Trade Account created for ${application.companyName}.`,
  };
}

export async function rejectTradeApplication(
  applicationId: string,
  reason?: string
) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const application = await (prisma as any).tradeApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    return { success: false, message: "Application not found." };
  }

  const cleanReason = reason ? sanitizeText(reason, 1000) : null;

  await (prisma as any).tradeApplication.update({
    where: { id: applicationId },
    data: {
      status: "REJECTED",
      reviewedBy: admin.userId,
      reviewedAt: new Date(),
      adminNotes: cleanReason,
    },
  });

  if (application.userId) {
    await (prisma as any).user.update({
      where: { id: application.userId },
      data: { tradeStatus: "REJECTED" },
    }).catch(() => {});
  }

  // Audit log
  await (prisma as any).tradeAuditLog.create({
    data: {
      entityType: "APPLICATION",
      entityId: applicationId,
      action: "REJECT",
      performedBy: admin.userId,
      note: cleanReason ? `Rejected with reason: ${cleanReason}` : "Application rejected by admin",
    },
  }).catch((err: any) => console.warn("Could not log rejection audit:", err));

  // Send rejection email
  sendTradeApplicationRejectedEmail({
    applicantEmail: application.contactEmail,
    applicantName: application.contactName,
    companyName: application.companyName,
    reason: cleanReason,
  }).catch((err) => console.error("Failed to send rejection email:", err));

  revalidatePath("/admin/trade");

  return {
    success: true,
    message: "Application rejected.",
  };
}

export async function exportTradeApplicationsCSV(): Promise<string> {
  await requireAdmin();
  const prisma = getTradeDb() || db;

  const applications = await (prisma as any).tradeApplication.findMany({
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "Application ID",
    "Track",
    "Status",
    "Company Name",
    "Business Type",
    "Country",
    "City",
    "Contact Name",
    "Contact Role",
    "Contact Email",
    "Contact Phone",
    "Estimated Volume",
    "Categories of Interest",
    "Tax ID",
    "Website",
    "Submitted Date",
  ];

  const rows = applications.map((app: any) => [
    `"${app.id}"`,
    `"${app.track}"`,
    `"${app.status}"`,
    `"${(app.companyName || "").replace(/"/g, '""')}"`,
    `"${(app.businessType || "").replace(/"/g, '""')}"`,
    `"${(app.country || "").replace(/"/g, '""')}"`,
    `"${(app.city || "").replace(/"/g, '""')}"`,
    `"${(app.contactName || "").replace(/"/g, '""')}"`,
    `"${(app.contactRole || "").replace(/"/g, '""')}"`,
    `"${app.contactEmail}"`,
    `"${app.contactPhone}"`,
    `"${app.estimatedVolume}"`,
    `"${((app.categoriesOfInterest as string[]) || []).join("; ").replace(/"/g, '""')}"`,
    `"${(app.taxId || "").replace(/"/g, '""')}"`,
    `"${(app.website || "").replace(/"/g, '""')}"`,
    `"${new Date(app.createdAt).toISOString()}"`,
  ]);

  return [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n");
}
