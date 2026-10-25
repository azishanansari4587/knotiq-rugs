"use server";

import crypto from "crypto";
import { db, getTradeDb } from "@/lib/db";
import { requireAdmin, getCurrentSession } from "@/lib/auth-session";
import { revalidatePath as nextRevalidatePath } from "next/cache";

function revalidatePath(path: string) {
  try {
    nextRevalidatePath(path);
  } catch {
    // Suppress invariant error when executing outside Next.js request/render lifecycle (e.g. In tests)
  }
}
import {
  sendTradeApplicationApprovedEmail,
  sendTradeApplicationRejectedEmail,
  sendTradeInfoRequestedEmail,
  sendTradePartnerInviteEmail,
  sendTradeAccountSuspendedEmail,
  sendTradeAccountReactivatedEmail,
  sendTradeAccountRevokedEmail,
} from "@/lib/mail";
import { sanitizeText } from "@/lib/sanitize";
import { validateEuVatVies } from "@/lib/tax-validation";

export interface ReviewerChecklist {
  businessVerified: boolean;
  websiteChecked: boolean;
  taxIdChecked: boolean;
  countryAllowed: boolean;
  notes?: string;
}

export interface ApproveTermsInput {
  track?: "WHOLESALE" | "RETAIL" | "DESIGNER";
  tierId?: string;
  discountPercent: number;
  priceMultiplier?: number;
  currency?: string;
  paymentTermsText?: string;
  creditLimit?: number | null;
  moq?: string;
  assignedManager?: string;
  portalModules?: string[];
  welcomeNote?: string;
  notes?: string;
}

/**
 * Returns list of trade tiers for selection in approve dialog
 */
export async function getTradeTiersList() {
  await requireAdmin();
  const prisma = getTradeDb() || db;
  return await prisma.tradeTier.findMany({
    where: { isActive: true },
    orderBy: { discountPercent: "asc" },
    select: {
      id: true,
      name: true,
      track: true,
      discountPercent: true,
      priceMultiplier: true,
      moqText: true,
      description: true,
    },
  });
}

/**
 * Get all applications with search, track, and status filters
 */
export async function getTradeApplications(statusFilter?: string, trackFilter?: string, query?: string) {
  await requireAdmin();

  const whereClause: any = {};
  if (statusFilter && statusFilter !== "ALL") {
    whereClause.status = statusFilter;
  }
  if (trackFilter && trackFilter !== "ALL") {
    whereClause.track = trackFilter;
  }
  if (query && query.trim().length > 0) {
    const q = query.trim();
    whereClause.OR = [
      { companyName: { contains: q } },
      { contactEmail: { contains: q } },
      { contactName: { contains: q } },
      { taxId: { contains: q } },
      { applicationNumber: { contains: q } },
      { country: { contains: q } },
      { city: { contains: q } },
    ];
  }

  const prisma = getTradeDb() || db;

  const applications = await prisma.tradeApplication.findMany({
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
      documents: {
        select: {
          id: true,
          documentType: true,
          fileName: true,
          fileUrl: true,
          fileSize: true,
          mimeType: true,
          status: true,
          uploadedAt: true,
        },
      },
    },
  });

  return applications.map((app: any) => ({
    id: app.id,
    applicationNumber: app.applicationNumber || `APP-${app.id.slice(0, 8).toUpperCase()}`,
    track: app.track,
    status: app.status,
    appStatus: app.appStatus || app.status,
    companyName: app.companyName,
    tradingName: app.tradingName,
    businessType: app.businessType,
    registrationNumber: app.registrationNumber,
    website: app.website,
    instagram: app.instagram,
    portfolioUrl: app.portfolioUrl,
    country: app.country,
    city: app.city,
    streetAddress: app.streetAddress,
    postalCode: app.postalCode,
    yearsInBusiness: app.yearsInBusiness,
    taxId: app.taxId,
    contactName: app.contactName,
    contactRole: app.contactRole,
    contactEmail: app.contactEmail,
    contactPhone: app.contactPhone,
    categoriesOfInterest: (app.categoriesOfInterest as string[]) || [],
    estimatedVolume: app.estimatedVolume,
    preferredStyles: (app.preferredStyles as string[]) || [],
    customNeeds: app.customNeeds,
    targetMarkets: app.targetMarkets,
    hearAboutUs: app.hearAboutUs,
    notes: app.notes,
    internalNotes: app.internalNotes,
    adminNotes: app.adminNotes,
    checklist: (app.checklist as any) || null,
    assignedReviewerId: app.assignedReviewerId,
    reviewedBy: app.reviewedBy,
    reviewedAt: app.reviewedAt?.toISOString() || null,
    createdAt: app.createdAt.toISOString(),
    documents: (app.documents || []).map((doc: any) => ({
      id: doc.id,
      documentType: doc.documentType,
      fileName: doc.fileName,
      fileUrl: doc.fileUrl,
      fileSize: doc.fileSize,
      mimeType: doc.mimeType,
      status: doc.status,
      uploadedAt: doc.uploadedAt.toISOString(),
    })),
  }));
}

/**
 * Detailed view for an application including duplicate detections and audit timeline
 */
export async function getTradeApplicationDetails(id: string) {
  await requireAdmin();

  const prisma = getTradeDb() || db;
  const application = await prisma.tradeApplication.findUnique({
    where: { id },
    include: {
      user: true,
      documents: true,
    },
  });

  if (!application) {
    throw new Error("Application not found.");
  }

  // Audit Logs
  const auditLogs = await prisma.tradeAuditLog.findMany({
    where: {
      entityType: "APPLICATION",
      entityId: id,
    },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  // Check for duplicates across email, company name, or tax ID
  const duplicateConditions: any[] = [
    { contactEmail: application.contactEmail, id: { not: id } },
    { companyName: application.companyName, id: { not: id } },
  ];
  if (application.taxId) {
    duplicateConditions.push({ taxId: application.taxId, id: { not: id } });
  }

  const duplicates = await prisma.tradeApplication.findMany({
    where: {
      OR: duplicateConditions,
    },
    select: {
      id: true,
      applicationNumber: true,
      companyName: true,
      contactEmail: true,
      taxId: true,
      status: true,
      createdAt: true,
    },
  }).catch(() => []);

  return {
    application: {
      ...application,
      createdAt: application.createdAt.toISOString(),
      updatedAt: application.updatedAt.toISOString(),
      reviewedAt: application.reviewedAt?.toISOString() || null,
    },
    duplicates: duplicates.map((d: any) => ({
      id: d.id,
      applicationNumber: d.applicationNumber,
      companyName: d.companyName,
      contactEmail: d.contactEmail,
      taxId: d.taxId,
      status: d.status,
      createdAt: d.createdAt.toISOString(),
    })),
    auditLogs: auditLogs.map((log: any) => ({
      id: log.id,
      action: log.action,
      performedBy: log.performedBy,
      note: log.note,
      createdAt: log.createdAt.toISOString(),
    })),
  };
}

/**
 * Request supplementary information from applicant
 */
export async function requestTradeApplicationInfo(applicationId: string, message: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const application = await prisma.tradeApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    return { success: false, message: "Application not found." };
  }

  const cleanMessage = sanitizeText(message.trim(), 2000);
  if (!cleanMessage) {
    return { success: false, message: "Please provide a clear message explaining what information is needed." };
  }

  await prisma.$transaction(async (tx: any) => {
    await tx.tradeApplication.update({
      where: { id: applicationId },
      data: {
        status: "PENDING",
        appStatus: "INFO_REQUESTED",
        adminNotes: cleanMessage,
        reviewedBy: admin.userId,
      },
    });

    await tx.tradeAuditLog.create({
      data: {
        entityType: "APPLICATION",
        entityId: applicationId,
        action: "INFO_REQUESTED",
        performedBy: admin.userId,
        note: `Additional information requested: ${cleanMessage}`,
      },
    });
  });

  // Send branded notification email with direct status tracking link
  const trackingToken = application.verificationTokenHash ? "authenticated_session" : "";
  const trackingUrl = `https://www.knotiqrugs.com/trade/status?ref=${encodeURIComponent(
    application.applicationNumber || application.id
  )}`;

  sendTradeInfoRequestedEmail({
    applicantEmail: application.contactEmail,
    applicantName: application.contactName,
    companyName: application.companyName,
    applicationNumber: application.applicationNumber || `APP-${application.id.slice(0, 8).toUpperCase()}`,
    trackingUrl,
    committeeMessage: cleanMessage,
  }).catch((emailErr) => console.error("Failed to send info request email:", emailErr));

  revalidatePath("/admin/trade");

  return {
    success: true,
    message: `Information request dispatched to ${application.contactEmail}.`,
  };
}

/**
 * Move application to waitlist status
 */
export async function waitlistTradeApplication(applicationId: string, notes?: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const application = await prisma.tradeApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    return { success: false, message: "Application not found." };
  }

  const cleanNotes = notes ? sanitizeText(notes, 1000) : null;

  await prisma.$transaction(async (tx: any) => {
    await tx.tradeApplication.update({
      where: { id: applicationId },
      data: {
        appStatus: "WAITLISTED",
        adminNotes: cleanNotes,
        reviewedBy: admin.userId,
        reviewedAt: new Date(),
      },
    });

    await tx.tradeAuditLog.create({
      data: {
        entityType: "APPLICATION",
        entityId: applicationId,
        action: "STATUS_CHANGE",
        performedBy: admin.userId,
        note: cleanNotes ? `Application waitlisted: ${cleanNotes}` : "Application moved to waitlist",
        newState: { appStatus: "WAITLISTED" },
      },
    });
  });

  revalidatePath("/admin/trade");

  return {
    success: true,
    message: `Application for ${application.companyName} has been waitlisted.`,
  };
}

/**
 * Approve application with explicit commercial terms and single-use 72h onboarding invite
 */
export async function approveTradeApplication(
  applicationId: string,
  options: ApproveTermsInput = { discountPercent: 20 }
) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const application = await prisma.tradeApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    return { success: false, message: "Application not found." };
  }

  // State machine guard: Allow only from valid pending states
  if (application.status !== "PENDING") {
    return {
      success: false,
      message: `Cannot approve application with status "${application.status}". Only PENDING applications can be approved.`,
    };
  }

  // Strict commercial terms validation: Admin MUST specify discount
  if (
    options.discountPercent === undefined ||
    options.discountPercent === null ||
    isNaN(options.discountPercent) ||
    options.discountPercent < 0 ||
    options.discountPercent > 100
  ) {
    return {
      success: false,
      message: "An explicit trade discount percentage (0 to 100)% must be specified by the administrator.",
    };
  }

  const discountPercent = options.discountPercent;
  const priceMultiplier =
    typeof options.priceMultiplier === "number" &&
    options.priceMultiplier >= 0 &&
    options.priceMultiplier <= 1
      ? options.priceMultiplier
      : (100 - discountPercent) / 100;

  const currency = options.currency || "USD";
  const assignedManager = options.assignedManager || "Bhadohi Master Atelier";
  const track = options.track || application.track;
  const paymentTermsText = options.paymentTermsText || "Proforma / 100% Advance";
  const creditLimit = options.creditLimit || null;
  const moq = options.moq || null;
  const portalModules = options.portalModules || ["catalog", "rfq", "quotes", "orders", "samples", "memos", "invoices"];

  // Generate single-use onboarding invite token (72-hour validity)
  const rawInviteToken = crypto.randomBytes(32).toString("hex");
  const inviteTokenHash = crypto.createHash("sha256").update(rawInviteToken).digest("hex");
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

  let createdAccount: any = null;
  let tierRecord: any = null;

  if (options.tierId) {
    tierRecord = await prisma.tradeTier.findUnique({ where: { id: options.tierId } });
  }

  // Atomic transaction
  await prisma.$transaction(async (tx: any) => {
    // 1. Check or create User without password (sets no password until invite acceptance)
    let user = await tx.user.findUnique({
      where: { email: application.contactEmail.toLowerCase().trim() },
    });

    if (!user) {
      const names = application.contactName.trim().split(" ");
      const firstName = names[0] || "Trade";
      const lastName = names.slice(1).join(" ") || "Partner";

      user = await tx.user.create({
        data: {
          email: application.contactEmail.toLowerCase().trim(),
          firstName,
          lastName,
          password: "", // NO password until invite acceptance
          phone: application.contactPhone,
          tradeStatus: "APPROVED",
          tradeTrack: track,
          role: "CUSTOMER",
        },
      });
    } else {
      await tx.user.update({
        where: { id: user.id },
        data: {
          tradeStatus: "APPROVED",
          tradeTrack: track,
        },
      });
    }

    // 2. Check or create TradeAccount
    let tradeAccount = await tx.tradeAccount.findUnique({
      where: { userId: user.id },
    });

    if (!tradeAccount) {
      tradeAccount = await tx.tradeAccount.create({
        data: {
          userId: user.id,
          companyName: application.companyName,
          businessType: application.businessType,
          status: "ACTIVE",
          tradeStatus: "APPROVED",
          track,
          tierId: tierRecord?.id || null,
          country: application.country,
          city: application.city,
          taxId: application.taxId,
          website: application.website,
          currency,
          discountPercent,
          priceMultiplier,
          paymentTermsText,
          creditLimit,
          moq,
          assignedManager,
          portalModules,
          notes: options.notes ? sanitizeText(options.notes, 2000) : null,
          approvedAt: new Date(),
          approvedBy: admin.userId,
        },
      });
    } else {
      tradeAccount = await tx.tradeAccount.update({
        where: { id: tradeAccount.id },
        data: {
          status: "ACTIVE",
          tradeStatus: "APPROVED",
          track,
          tierId: tierRecord?.id || tradeAccount.tierId,
          discountPercent,
          priceMultiplier,
          currency,
          paymentTermsText,
          creditLimit,
          moq,
          assignedManager,
          portalModules,
          approvedAt: new Date(),
          approvedBy: admin.userId,
        },
      });
    }

    createdAccount = tradeAccount;

    // 3. Create or update TradeMember (role OWNER)
    await tx.tradeMember.upsert({
      where: {
        tradeAccountId_userId: {
          tradeAccountId: tradeAccount.id,
          userId: user.id,
        },
      },
      update: {
        role: "OWNER",
        status: "ACTIVE",
      },
      create: {
        tradeAccountId: tradeAccount.id,
        userId: user.id,
        role: "OWNER",
        status: "ACTIVE",
      },
    });

    // 4. Invalidate older pending invites and create fresh TradeInvite
    await tx.tradeInvite.deleteMany({
      where: {
        tradeAccountId: tradeAccount.id,
        usedAt: null,
      },
    }).catch(() => {});

    await tx.tradeInvite.create({
      data: {
        tradeAccountId: tradeAccount.id,
        email: user.email,
        role: "OWNER",
        tokenHash: inviteTokenHash,
        expiresAt,
        invitedBy: admin.userId,
      },
    });

    // 5. Update Application record
    await tx.tradeApplication.update({
      where: { id: applicationId },
      data: {
        status: "APPROVED",
        appStatus: "APPROVED",
        userId: user.id,
        reviewedBy: admin.userId,
        reviewedAt: new Date(),
        adminNotes: options.notes ? sanitizeText(options.notes, 2000) : null,
      },
    });

    // 6. Audit log entry
    await tx.tradeAuditLog.create({
      data: {
        entityType: "APPLICATION",
        entityId: applicationId,
        action: "APPROVE",
        performedBy: admin.userId,
        note: `Approved with ${discountPercent}% discount (${track} track). Onboarding invite issued (expires in 72h).`,
        newState: {
          status: "APPROVED",
          tradeAccountId: tradeAccount.id,
          track,
          discountPercent,
          currency,
          inviteExpiresAt: expiresAt.toISOString(),
        },
      },
    });
  });

  // Send branded invitation email with single-use link
  const inviteUrl = `https://www.knotiqrugs.com/trade/accept-invite?token=${rawInviteToken}`;

  sendTradePartnerInviteEmail({
    applicantEmail: application.contactEmail,
    applicantName: application.contactName,
    companyName: application.companyName,
    track,
    tierName: tierRecord?.name || null,
    discountPercent,
    currency,
    paymentTerms: paymentTermsText,
    moq,
    assignedManager,
    inviteUrl,
    expiresHours: 72,
    welcomeNote: options.welcomeNote ? sanitizeText(options.welcomeNote, 1000) : null,
  }).catch((emailErr) => console.error("Failed to send invite email:", emailErr));

  revalidatePath("/admin/trade");
  revalidatePath("/admin/trade/accounts");
  revalidatePath("/trade/portal/dashboard");

  return {
    success: true,
    message: `Application approved! Onboarding invitation with 72-hour access link dispatched to ${application.contactEmail}.`,
    inviteUrl,
  };
}

/**
 * Reject application with mandatory reason
 */
export async function rejectTradeApplication(applicationId: string, reason: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const application = await prisma.tradeApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    return { success: false, message: "Application not found." };
  }

  // State machine guard: Allow only from valid pending states
  if (application.status !== "PENDING") {
    return {
      success: false,
      message: `Cannot reject application with status "${application.status}". Only PENDING applications can be rejected.`,
    };
  }

  const cleanReason = sanitizeText(reason?.trim() || "", 1000);
  if (!cleanReason) {
    return { success: false, message: "A clear rejection rationale is required." };
  }

  await prisma.$transaction(async (tx: any) => {
    await tx.tradeApplication.update({
      where: { id: applicationId },
      data: {
        status: "REJECTED",
        appStatus: "REJECTED",
        reviewedBy: admin.userId,
        reviewedAt: new Date(),
        adminNotes: cleanReason,
      },
    });

    if (application.userId) {
      await tx.user.update({
        where: { id: application.userId },
        data: { tradeStatus: "REJECTED" },
      });

      const tradeAccount = await tx.tradeAccount.findUnique({
        where: { userId: application.userId },
      });
      if (tradeAccount) {
        await tx.tradeAccount.update({
          where: { id: tradeAccount.id },
          data: { status: "CLOSED", tradeStatus: "REJECTED" },
        });
      }
    }

    // Audit log
    await tx.tradeAuditLog.create({
      data: {
        entityType: "APPLICATION",
        entityId: applicationId,
        action: "REJECT",
        performedBy: admin.userId,
        note: `Rejected with reason: ${cleanReason}`,
      },
    });
  });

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
    message: "Application rejected and notification sent.",
  };
}

/**
 * Update reviewer checklist on an application
 */
export async function updateTradeReviewerChecklist(
  applicationId: string,
  checklist: ReviewerChecklist,
  internalNotes?: string
) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const cleanInternal = internalNotes ? sanitizeText(internalNotes, 2500) : undefined;

  await prisma.tradeApplication.update({
    where: { id: applicationId },
    data: {
      checklist: checklist as any,
      internalNotes: cleanInternal,
    },
  });

  await prisma.tradeAuditLog.create({
    data: {
      entityType: "APPLICATION",
      entityId: applicationId,
      action: "NOTE_ADDED",
      performedBy: admin.userId,
      note: "Reviewer checklist updated.",
    },
  });

  revalidatePath("/admin/trade");
  return { success: true, message: "Reviewer checklist saved." };
}

/**
 * Bulk assign reviewer across applications
 */
export async function bulkAssignReviewer(applicationIds: string[], reviewerName: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const cleanReviewer = sanitizeText(reviewerName.trim(), 100);
  if (!cleanReviewer) {
    return { success: false, message: "Please specify a reviewer name." };
  }

  await prisma.tradeApplication.updateMany({
    where: { id: { in: applicationIds } },
    data: { assignedReviewerId: cleanReviewer },
  });

  revalidatePath("/admin/trade");
  return { success: true, message: `Assigned reviewer to ${applicationIds.length} application(s).` };
}

// -------------------------------------------------------------
// TRADE ACCOUNT MANAGEMENT (ACCOUNTS SCREEN)
// -------------------------------------------------------------

export async function getTradeAccounts(query?: string, trackFilter?: string, statusFilter?: string) {
  await requireAdmin();
  const prisma = getTradeDb() || db;

  const whereClause: any = {};
  if (trackFilter && trackFilter !== "ALL") {
    whereClause.track = trackFilter;
  }
  if (statusFilter && statusFilter !== "ALL") {
    whereClause.tradeStatus = statusFilter;
  }
  if (query && query.trim().length > 0) {
    const q = query.trim();
    whereClause.OR = [
      { companyName: { contains: q } },
      { country: { contains: q } },
      { city: { contains: q } },
      { taxId: { contains: q } },
      { user: { email: { contains: q } } },
    ];
  }

  const accounts = await prisma.tradeAccount.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
      tier: {
        select: {
          id: true,
          name: true,
          discountPercent: true,
        },
      },
      members: {
        select: { id: true, role: true, status: true },
      },
      invites: {
        where: { usedAt: null },
        select: { id: true, email: true, expiresAt: true },
      },
      _count: {
        select: {
          quotes: true,
          orders: true,
          invoices: true,
          rfqs: true,
        },
      },
    },
  });

  return accounts.map((acc: any) => ({
    id: acc.id,
    companyName: acc.companyName,
    businessType: acc.businessType,
    status: acc.status || "ACTIVE",
    tradeStatus: acc.tradeStatus,
    track: acc.track,
    tierId: acc.tierId,
    tierName: acc.tier?.name || null,
    discountPercent: Number(acc.discountPercent),
    priceMultiplier: Number(acc.priceMultiplier),
    currency: acc.currency,
    paymentTermsText: acc.paymentTermsText,
    creditLimit: acc.creditLimit ? Number(acc.creditLimit) : null,
    moq: acc.moq,
    assignedManager: acc.assignedManager,
    taxId: acc.taxId,
    country: acc.country,
    city: acc.city,
    website: acc.website,
    ownerEmail: acc.user?.email || null,
    ownerName: `${acc.user?.firstName || ""} ${acc.user?.lastName || ""}`.trim(),
    membersCount: acc.members.length,
    hasPendingInvite: acc.invites.length > 0,
    quotesCount: acc._count.quotes,
    ordersCount: acc._count.orders,
    approvedAt: acc.approvedAt?.toISOString() || null,
    createdAt: acc.createdAt.toISOString(),
  }));
}

export async function getTradeAccountDetails(id: string) {
  await requireAdmin();
  const prisma = getTradeDb() || db;

  const account = await prisma.tradeAccount.findUnique({
    where: { id },
    include: {
      user: true,
      tier: true,
      members: {
        include: { user: true },
      },
      invites: {
        orderBy: { createdAt: "desc" },
      },
      addresses: true,
      quotes: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      orders: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!account) {
    throw new Error("Trade account not found.");
  }

  const auditLogs = await prisma.tradeAuditLog.findMany({
    where: {
      entityType: "ACCOUNT",
      entityId: id,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  }).catch(() => []);

  return {
    account: {
      ...account,
      discountPercent: Number(account.discountPercent),
      priceMultiplier: Number(account.priceMultiplier),
      creditLimit: account.creditLimit ? Number(account.creditLimit) : null,
      createdAt: account.createdAt.toISOString(),
      updatedAt: account.updatedAt.toISOString(),
      approvedAt: account.approvedAt?.toISOString() || null,
    },
    auditLogs: auditLogs.map((log: any) => ({
      id: log.id,
      action: log.action,
      performedBy: log.performedBy,
      note: log.note,
      previousState: log.previousState,
      newState: log.newState,
      createdAt: log.createdAt.toISOString(),
    })),
  };
}

/**
 * Edit commercial terms for an existing trade account with before/after audit log
 */
export async function updateTradeAccountTerms(
  id: string,
  terms: {
    tierId?: string;
    track?: "WHOLESALE" | "RETAIL" | "DESIGNER";
    discountPercent: number;
    currency?: string;
    paymentTermsText?: string;
    creditLimit?: number | null;
    moq?: string;
    assignedManager?: string;
    taxId?: string;
    taxIds?: any;
    notes?: string;
  }
) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const account = await prisma.tradeAccount.findUnique({
    where: { id },
  });

  if (!account) {
    return { success: false, message: "Trade account not found." };
  }

  const discountPercent = Number(terms.discountPercent);
  const priceMultiplier = (100 - discountPercent) / 100;

  const previousState = {
    discountPercent: Number(account.discountPercent),
    priceMultiplier: Number(account.priceMultiplier),
    tierId: account.tierId,
    track: account.track,
    currency: account.currency,
    paymentTermsText: account.paymentTermsText,
    creditLimit: account.creditLimit ? Number(account.creditLimit) : null,
    moq: account.moq,
    assignedManager: account.assignedManager,
    taxId: account.taxId,
  };

  const newState = {
    discountPercent,
    priceMultiplier,
    tierId: terms.tierId || account.tierId,
    track: terms.track || account.track,
    currency: terms.currency || account.currency,
    paymentTermsText: terms.paymentTermsText !== undefined ? terms.paymentTermsText : account.paymentTermsText,
    creditLimit: terms.creditLimit !== undefined ? terms.creditLimit : (account.creditLimit ? Number(account.creditLimit) : null),
    moq: terms.moq !== undefined ? terms.moq : account.moq,
    assignedManager: terms.assignedManager || account.assignedManager,
    taxId: terms.taxId !== undefined ? terms.taxId : account.taxId,
    taxIds: terms.taxIds !== undefined ? terms.taxIds : account.taxIds,
  };

  await prisma.$transaction(async (tx: any) => {
    await tx.tradeAccount.update({
      where: { id },
      data: {
        ...newState,
        notes: terms.notes ? sanitizeText(terms.notes, 2000) : account.notes,
      },
    });

    await tx.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: id,
        action: "TERMS_UPDATED",
        performedBy: admin.userId,
        note: `Commercial terms updated by admin. Discount adjusted to ${discountPercent}%, currency: ${newState.currency}.`,
        previousState,
        newState,
      },
    });
  });

  revalidatePath("/admin/trade");
  revalidatePath("/admin/trade/accounts");
  return { success: true, message: `Commercial terms for ${account.companyName} updated.` };
}

/**
 * Optional EU VAT validation (VIES) for admin
 */
export async function validateTradeAccountEuVat(vatNumber: string) {
  await requireAdmin();
  return await validateEuVatVies(vatNumber);
}

/**
 * Resend onboarding invitation with new 72h token
 */
export async function resendTradeInvite(tradeAccountId: string, email: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const account = await prisma.tradeAccount.findUnique({
    where: { id: tradeAccountId },
    include: { tier: true },
  });

  if (!account) {
    return { success: false, message: "Trade account not found." };
  }

  const rawInviteToken = crypto.randomBytes(32).toString("hex");
  const inviteTokenHash = crypto.createHash("sha256").update(rawInviteToken).digest("hex");
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

  await prisma.$transaction(async (tx: any) => {
    // Invalidate earlier unused invites
    await tx.tradeInvite.deleteMany({
      where: { tradeAccountId, usedAt: null },
    });

    await tx.tradeInvite.create({
      data: {
        tradeAccountId,
        email: email.toLowerCase().trim(),
        role: "OWNER",
        tokenHash: inviteTokenHash,
        expiresAt,
        invitedBy: admin.userId,
      },
    });

    await tx.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: tradeAccountId,
        action: "INVITE_RESENT",
        performedBy: admin.userId,
        note: `Onboarding invite re-issued to ${email}.`,
      },
    });
  });

  const inviteUrl = `https://www.knotiqrugs.com/trade/accept-invite?token=${rawInviteToken}`;

  sendTradePartnerInviteEmail({
    applicantEmail: email,
    applicantName: account.companyName,
    companyName: account.companyName,
    track: account.track,
    tierName: account.tier?.name || null,
    discountPercent: Number(account.discountPercent),
    currency: account.currency,
    paymentTerms: account.paymentTermsText,
    moq: account.moq,
    assignedManager: account.assignedManager,
    inviteUrl,
    expiresHours: 72,
    welcomeNote: "Here is your refreshed trade partner onboarding link.",
  }).catch((err) => console.error("Failed to resend invite:", err));

  return { success: true, message: `Fresh invitation dispatched to ${email}.`, inviteUrl };
}

/**
 * Revoke an active invite
 */
export async function revokeTradeInvite(inviteId: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const invite = await prisma.tradeInvite.findUnique({ where: { id: inviteId } });
  if (!invite) return { success: false, message: "Invite not found." };

  await prisma.tradeInvite.delete({ where: { id: inviteId } });

  await prisma.tradeAuditLog.create({
    data: {
      entityType: "ACCOUNT",
      entityId: invite.tradeAccountId,
      action: "INVITE_REVOKED",
      performedBy: admin.userId,
      note: `Pending invite for ${invite.email} was revoked.`,
    },
  });

  return { success: true, message: "Invite revoked." };
}

/**
 * Impersonate trade account: audit-logged read-only portal view
 */
export async function impersonateTradeAccount(tradeAccountId: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const account = await prisma.tradeAccount.findUnique({
    where: { id: tradeAccountId },
    include: { user: true },
  });

  if (!account) return { success: false, message: "Account not found." };

  // Write strict audit log
  await prisma.tradeAuditLog.create({
    data: {
      entityType: "ACCOUNT",
      entityId: tradeAccountId,
      action: "IMPERSONATION_STARTED",
      performedBy: admin.userId,
      note: `Admin ${admin.userId} launched simulated buyer session for ${account.companyName}.`,
    },
  });

  return {
    success: true,
    viewUrl: `/trade/portal/dashboard?previewAccount=${account.id}`,
    message: `Viewing portal as ${account.companyName}. Session is read-only and audited.`,
  };
}

/**
 * Suspend an active trade account
 */
export async function suspendTradeAccount(tradeAccountId: string, reason?: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const account = await prisma.tradeAccount.findUnique({
    where: { id: tradeAccountId },
    include: { user: true },
  });

  if (!account) {
    return { success: false, message: "Trade account not found." };
  }

  const cleanReason = reason ? sanitizeText(reason, 1000) : null;

  await prisma.$transaction(async (tx: any) => {
    await tx.tradeAccount.update({
      where: { id: tradeAccountId },
      data: { status: "SUSPENDED", tradeStatus: "SUSPENDED" },
    });

    if (account.userId) {
      await tx.user.update({
        where: { id: account.userId },
        data: {
          tradeStatus: "SUSPENDED",
          sessionVersion: { increment: 1 },
        },
      });
    }

    // Invalidate active sessions for all members of the suspended trade account
    const members = await tx.tradeMember.findMany({
      where: { tradeAccountId },
      select: { userId: true },
    }).catch(() => []);

    for (const m of members) {
      if (m.userId !== account.userId) {
        await tx.user.update({
          where: { id: m.userId },
          data: {
            tradeStatus: "SUSPENDED",
            sessionVersion: { increment: 1 },
          },
        }).catch(() => {});
      }
    }

    await tx.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: tradeAccountId,
        action: "SUSPEND",
        performedBy: admin.userId,
        note: cleanReason ? `Account suspended: ${cleanReason}` : "Account suspended by admin",
        previousState: { tradeStatus: account.tradeStatus },
        newState: { tradeStatus: "SUSPENDED", reason: cleanReason },
      },
    });
  });

  if (account.user?.email) {
    sendTradeAccountSuspendedEmail({
      applicantEmail: account.user.email,
      applicantName: account.user.firstName || account.companyName,
      companyName: account.companyName,
      reason: cleanReason,
    }).catch((err) => console.error("Failed to send suspension email:", err));
  }

  revalidatePath("/admin/trade");
  revalidatePath("/admin/trade/accounts");
  revalidatePath("/trade/portal/dashboard");

  return {
    success: true,
    message: `Trade account for ${account.companyName} has been suspended.`,
  };
}

/**
 * Reactivate a suspended trade account
 */
export async function reactivateTradeAccount(tradeAccountId: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const account = await prisma.tradeAccount.findUnique({
    where: { id: tradeAccountId },
    include: { user: true },
  });

  if (!account) {
    return { success: false, message: "Trade account not found." };
  }

  await prisma.$transaction(async (tx: any) => {
    await tx.tradeAccount.update({
      where: { id: tradeAccountId },
      data: { status: "ACTIVE", tradeStatus: "APPROVED" },
    });

    if (account.userId) {
      await tx.user.update({
        where: { id: account.userId },
        data: { tradeStatus: "APPROVED" },
      });
    }

    await tx.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: tradeAccountId,
        action: "REACTIVATE",
        performedBy: admin.userId,
        note: "Account reactivated and restored to ACTIVE by admin",
        previousState: { tradeStatus: account.tradeStatus },
        newState: { tradeStatus: "APPROVED", status: "ACTIVE" },
      },
    });
  });

  if (account.user?.email) {
    sendTradeAccountReactivatedEmail({
      applicantEmail: account.user.email,
      applicantName: account.user.firstName || account.companyName,
      companyName: account.companyName,
    }).catch((err) => console.error("Failed to send reactivation email:", err));
  }

  revalidatePath("/admin/trade");
  revalidatePath("/admin/trade/accounts");
  revalidatePath("/trade/portal/dashboard");

  return {
    success: true,
    message: `Trade account for ${account.companyName} has been reactivated.`,
  };
}

/**
 * Revoke a trade account
 */
export async function revokeTradeAccount(tradeAccountId: string, reason?: string) {
  const admin = await requireAdmin();
  const prisma = getTradeDb() || db;

  const account = await prisma.tradeAccount.findUnique({
    where: { id: tradeAccountId },
    include: { user: true },
  });

  if (!account) {
    return { success: false, message: "Trade account not found." };
  }

  const cleanReason = reason ? sanitizeText(reason, 1000) : null;

  await prisma.$transaction(async (tx: any) => {
    await tx.tradeAccount.update({
      where: { id: tradeAccountId },
      data: { status: "CLOSED", tradeStatus: "REJECTED" },
    });

    if (account.userId) {
      await tx.user.update({
        where: { id: account.userId },
        data: { tradeStatus: "REJECTED" },
      });
    }

    await tx.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: tradeAccountId,
        action: "REVOKE",
        performedBy: admin.userId,
        note: cleanReason ? `Account revoked: ${cleanReason}` : "Account revoked by admin",
        previousState: { tradeStatus: account.tradeStatus },
        newState: { tradeStatus: "REJECTED", reason: cleanReason },
      },
    });
  });

  if (account.user?.email) {
    sendTradeAccountRevokedEmail({
      applicantEmail: account.user.email,
      applicantName: account.user.firstName || account.companyName,
      companyName: account.companyName,
      reason: cleanReason,
    }).catch((err) => console.error("Failed to send revocation email:", err));
  }

  revalidatePath("/admin/trade");
  revalidatePath("/admin/trade/accounts");
  revalidatePath("/trade/portal/dashboard");

  return {
    success: true,
    message: `Trade account for ${account.companyName} has been revoked.`,
  };
}

export async function exportTradeApplicationsCSV(): Promise<string> {
  await requireAdmin();
  const prisma = getTradeDb() || db;

  const applications = await prisma.tradeApplication.findMany({
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "Application Number",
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
    `"${app.applicationNumber || app.id}"`,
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
