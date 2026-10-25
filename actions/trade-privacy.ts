"use server";

import { db, getTradeDb } from "@/lib/db";
import { getTradeSession } from "@/lib/trade-auth";
import { tradeConfig } from "@/lib/tradeConfig";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { headers } from "next/headers";
import { sanitizeText } from "@/lib/sanitize";

function getSafeDb(): any {
  return getTradeDb() || db;
}

/**
 * Returns GDPR/CCPA Privacy & Data Retention information for trade partners.
 */
export async function getTradePrivacyInfo() {
  return {
    dataRetentionNote: tradeConfig.dataRetentionNote,
    policySummary:
      "Knotiq Rugs processes B2B trade account information strictly for business qualification, order processing, customs clearance, and commercial trade agreements. You maintain the right to export your entire account records (Data Takeout) or request account erasure.",
    complianceEmail: tradeConfig.notifyEmail,
  };
}

/**
 * Generates complete Data Takeout (GDPR / CCPA JSON Data Export) for an approved trade account.
 * Implements strict IDOR defenses: An account can only export its own data.
 */
export async function exportTradeAccountData(targetAccountId?: string) {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.tradeAccount) {
    throw new Error("Unauthorized. Please log in to export your trade account data.");
  }

  const accountId = targetAccountId || session.tradeAccount.id;

  // IDOR Defense: only admin can export other accounts
  if (!session.isAdmin && session.tradeAccount.id !== accountId) {
    throw new Error("Forbidden [IDOR]: You do not have authorization to export data from another trade account.");
  }

  // Rate Limiting: Max 5 data exports per hour to prevent scraping / abuse
  let ip = "127.0.0.1";
  try {
    ip = getClientIp((await headers()) as any);
  } catch {
    // standalone runner fallback
  }

  const rateCheck = await checkRateLimit(`export_data_${accountId}_${ip}`, {
    maxRequests: 5,
    windowSeconds: 3600,
  });

  if (!rateCheck.success) {
    throw new Error("Export rate limit reached. Please wait before requesting another data takeout archive.");
  }

  const prisma = getSafeDb();

  // Retrieve complete account profile and sub-collections
  const account = await prisma.tradeAccount.findUnique({
    where: { id: accountId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          createdAt: true,
        },
      },
      members: {
        select: {
          id: true,
          userId: true,
          role: true,
          title: true,
          phone: true,
          createdAt: true,
        },
      },
      addresses: true,
      quotes: {
        include: { items: true },
      },
      orders: {
        include: { items: true, shipments: true, milestones: true },
      },
      invoices: {
        include: { payments: true },
      },
      sampleRequests: true,
      memos: true,
      holds: true,
      projects: {
        include: { items: true },
      },
      messages: true,
      acceptances: {
        include: { agreement: true },
      },
    },
  });

  if (!account) {
    throw new Error("Trade account not found.");
  }

  // Audit log the data export
  await prisma.tradeAuditLog.create({
    data: {
      entityType: "ACCOUNT",
      entityId: account.id,
      action: "DATA_EXPORT_GENERATED",
      performedBy: session.user?.email || "trade_user",
      note: `GDPR/CCPA Data Takeout archive generated for ${account.companyName}`,
      newState: {
        exportedAt: new Date().toISOString(),
        clientIp: ip,
      },
    },
  });

  return {
    exportMetadata: {
      brand: "Knotiq Rugs",
      portal: "B2B Trade Concierge",
      dataExportTimestamp: new Date().toISOString(),
      accountRef: account.id,
      companyName: account.companyName,
      dataRetentionNote: tradeConfig.dataRetentionNote,
      notice:
        "This JSON document contains all proprietary business records, commercial transactions, and compliance logs associated with your Knotiq Trade Account.",
    },
    accountProfile: {
      id: account.id,
      companyName: account.companyName,
      tradingName: account.tradingName,
      businessType: account.businessType,
      track: account.track,
      status: account.status,
      currency: account.currency,
      country: account.country,
      city: account.city,
      taxIdentifier: account.taxId,
      taxIdsJson: account.taxIds,
      website: account.website,
      creditLimit: account.creditLimit,
      discountPercent: account.discountPercent,
      agreementVersionAccepted: account.agreementVersionAccepted,
      agreementAcceptedAt: account.agreementAcceptedAt,
      createdAt: account.createdAt,
    },
    teamMembers: account.members,
    savedAddresses: account.addresses,
    quotes: account.quotes,
    orders: account.orders,
    invoices: account.invoices,
    samplesAndMemos: {
      sampleRequests: account.sampleRequests,
      activeMemos: account.memos,
      holds: account.holds,
    },
    projects: account.projects,
    messages: account.messages,
    agreementAcceptances: account.acceptances,
  };
}

/**
 * Submits a formal Data Erasure / Deletion Request for a trade account.
 * Logs consent, reason, and notifies compliance team.
 */
export async function requestTradeAccountDeletion(params: {
  reason: string;
  confirmationPhrase: string;
}) {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.tradeAccount || !session.user) {
    return { success: false, message: "Unauthorized. Please log in to submit a deletion request." };
  }

  const account = session.tradeAccount;
  const user = session.user;
  const prisma = getSafeDb();

  const cleanReason = sanitizeText(params.reason.trim(), 1000);
  if (!cleanReason) {
    return { success: false, message: "Please state a brief reason for your deletion request." };
  }

  if (params.confirmationPhrase.trim().toUpperCase() !== "DELETE") {
    return {
      success: false,
      message: "Please type DELETE to confirm your erasure request.",
    };
  }

  let ip = "127.0.0.1";
  try {
    ip = getClientIp((await headers()) as any);
  } catch {
    // fallback
  }

  // Record audit log for deletion request
  await prisma.tradeAuditLog.create({
    data: {
      entityType: "ACCOUNT",
      entityId: account.id,
      action: "DELETION_REQUESTED",
      performedBy: user.email,
      note: `Trade deletion request submitted by ${user.email} (${account.companyName}). Reason: ${cleanReason}`,
      newState: {
        requestStatus: "PENDING_COMPLIANCE_REVIEW",
        reason: cleanReason,
        requestedAt: new Date().toISOString(),
        clientIp: ip,
        retentionPolicy: tradeConfig.dataRetentionNote,
      },
    },
  });

  return {
    success: true,
    message:
      "Your trade account deletion request has been submitted. Our compliance team will process it in accordance with statutory accounting retention rules.",
    retentionNote: tradeConfig.dataRetentionNote,
  };
}
