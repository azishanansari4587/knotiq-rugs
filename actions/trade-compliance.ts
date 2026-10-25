"use server";

import { db, getTradeDb } from "@/lib/db";
import { getTradeSession } from "@/lib/trade-auth";
import { tradeConfig } from "@/lib/tradeConfig";
import { headers } from "next/headers";
import { getClientIp } from "@/lib/rate-limiter";
import { revalidatePath as nextRevalidatePath } from "next/cache";

function revalidatePath(path: string) {
  try {
    nextRevalidatePath(path);
  } catch {
    // In standalone test environments, safe no-op
  }
}

function getSafeDb(): any {
  return getTradeDb() || db;
}

import { MASTER_TRADE_AGREEMENT_CONTENT } from "@/lib/trade-compliance-text";

/**
 * Checks if the current trade account has accepted the latest Master Trade Agreement version.
 */
export async function getTradeAgreementStatus() {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.tradeAccount) {
    return {
      isAuthenticated: false,
      hasAcceptedCurrentVersion: false,
      currentVersion: tradeConfig.agreementVersion,
      acceptedVersion: null,
      acceptedAt: null,
      agreementTitle: `Knotiq Rugs Master Trade Agreement (${tradeConfig.agreementVersion})`,
      contentMarkdown: MASTER_TRADE_AGREEMENT_CONTENT,
    };
  }

  const account = session.tradeAccount;
  const prisma = getSafeDb();

  // Find latest acceptance record
  const latestAcceptance = await prisma.tradeAgreementAcceptance.findFirst({
    where: { tradeAccountId: account.id },
    orderBy: { acceptedAt: "desc" },
  });

  const acceptedVersion =
    latestAcceptance?.agreementVersion ||
    (account as any).agreementVersionAccepted ||
    null;

  const hasAcceptedCurrentVersion = acceptedVersion === tradeConfig.agreementVersion;

  return {
    isAuthenticated: true,
    hasAcceptedCurrentVersion,
    currentVersion: tradeConfig.agreementVersion,
    acceptedVersion,
    acceptedAt: latestAcceptance?.acceptedAt || (account as any).agreementAcceptedAt || null,
    agreementTitle: `Knotiq Rugs Master Trade Agreement (${tradeConfig.agreementVersion})`,
    contentMarkdown: MASTER_TRADE_AGREEMENT_CONTENT,
  };
}

/**
 * Records legally binding acceptance of the Master Trade Agreement.
 * Logs timestamp, client IP, user agent, and user email.
 */
export async function acceptTradeAgreement(params?: {
  agreementVersion?: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.tradeAccount || !session.user) {
    return { success: false, message: "Unauthorized. Please sign in to your trade account." };
  }

  const account = session.tradeAccount;
  const user = session.user;
  const prisma = getSafeDb();

  const targetVersion = params?.agreementVersion || tradeConfig.agreementVersion;

  let ip = params?.ipAddress;
  let ua = params?.userAgent;

  if (!ip || !ua) {
    try {
      const headerList = await headers();
      if (!ip) ip = getClientIp(headerList as any);
      if (!ua) ua = headerList.get("user-agent") || "Browser/Portal Client";
    } catch {
      ip = ip || "127.0.0.1";
      ua = ua || "TestRunner/Node";
    }
  }

  // Ensure agreement record exists in database
  let agreement = await prisma.tradeAgreement.findUnique({
    where: { version: targetVersion },
  });

  if (!agreement) {
    agreement = await prisma.tradeAgreement.create({
      data: {
        version: targetVersion,
        title: `Knotiq Rugs Master Trade Agreement (${targetVersion})`,
        contentMarkdown: MASTER_TRADE_AGREEMENT_CONTENT,
        effectiveDate: new Date(),
        isActive: true,
      },
    });
  }

  // Create acceptance record
  const acceptance = await prisma.tradeAgreementAcceptance.create({
    data: {
      agreementId: agreement.id,
      tradeAccountId: account.id,
      acceptedByEmail: user.email,
      agreementVersion: targetVersion,
      acceptedAt: new Date(),
      ipAddress: ip,
      userAgent: ua,
    },
  });

  // Update TradeAccount record
  await prisma.tradeAccount.update({
    where: { id: account.id },
    data: {
      agreementVersionAccepted: targetVersion,
      agreementAcceptedAt: new Date(),
      agreementAcceptedBy: user.email,
    },
  });

  // Log audit entry
  await prisma.tradeAuditLog.create({
    data: {
      entityType: "ACCOUNT",
      entityId: account.id,
      action: "AGREEMENT_ACCEPTED",
      performedBy: user.email,
      note: `Master Trade Agreement ${targetVersion} accepted by ${user.email} from IP ${ip}`,
      newState: {
        version: targetVersion,
        acceptanceId: acceptance.id,
        ipAddress: ip,
        acceptedAt: new Date().toISOString(),
      },
    },
  });

  revalidatePath("/trade/portal");
  revalidatePath("/trade/portal/account");

  return {
    success: true,
    message: `Master Trade Agreement ${targetVersion} accepted successfully.`,
    acceptanceId: acceptance.id,
    acceptedAt: acceptance.acceptedAt,
    version: targetVersion,
  };
}

/**
 * Returns complete agreement acceptance audit trail for an account.
 */
export async function getTradeAgreementAcceptanceHistory(tradeAccountId?: string) {
  const session = await getTradeSession();
  const accountId = tradeAccountId || session.tradeAccount?.id;

  if (!accountId) {
    return [];
  }

  // IDOR Defense: non-admins can only see their own account history
  if (!session.isAdmin && session.tradeAccount?.id !== accountId) {
    throw new Error("Access denied: Cannot view another account's compliance history.");
  }

  const prisma = getSafeDb();
  return await prisma.tradeAgreementAcceptance.findMany({
    where: { tradeAccountId: accountId },
    orderBy: { acceptedAt: "desc" },
    include: { agreement: true },
  });
}
