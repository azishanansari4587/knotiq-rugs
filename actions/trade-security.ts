"use server";

import { db, getTradeDb } from "@/lib/db";
import { getTradeSession } from "@/lib/trade-auth";
import { generateTotpSecret, verifyTotpToken } from "@/lib/totp";
import { tradeConfig } from "@/lib/tradeConfig";
import { headers } from "next/headers";
import { getClientIp } from "@/lib/rate-limiter";
import { revalidatePath as nextRevalidatePath } from "next/cache";

function revalidatePath(path: string) {
  try {
    nextRevalidatePath(path);
  } catch {
    // In test runner, no-op
  }
}

function getSafeDb(): any {
  return getTradeDb() || db;
}

export interface TradeSecurityProfile {
  mfaEnabled: boolean;
  mfaRequired: boolean;
  userRole: string;
  memberRole?: string | null;
  sessionVersion: number;
}

export interface TradeSessionEntry {
  id: string;
  browser: string;
  operatingSystem: string;
  ipAddress: string;
  location: string;
  lastActive: Date;
  isCurrentSession: boolean;
}

/**
 * Returns security status (2FA state, requirement by owner policy, session info).
 */
export async function getTradeSecurityProfile(): Promise<TradeSecurityProfile> {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.user) {
    return {
      mfaEnabled: false,
      mfaRequired: false,
      userRole: "GUEST",
      sessionVersion: 1,
    };
  }

  const prisma = getSafeDb();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      role: true,
      mfaEnabled: true,
      sessionVersion: true,
      tradeMembers: {
        select: { role: true },
        take: 1,
      },
    },
  });

  const memberRole = user?.tradeMembers?.[0]?.role || null;
  const isOwner = user?.role === "ADMIN" || memberRole === "OWNER";
  const mfaRequired = isOwner && tradeConfig.security.require2FaForOwner;

  return {
    mfaEnabled: user?.mfaEnabled === true,
    mfaRequired,
    userRole: user?.role || "CUSTOMER",
    memberRole,
    sessionVersion: user?.sessionVersion || 1,
  };
}

/**
 * Generates TOTP secret and setup URI for trade account 2FA.
 */
export async function setupTradeTwoFactor() {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.user) {
    return { success: false, message: "Unauthorized. Please log in." };
  }

  const { secret, otpauthUri } = generateTotpSecret();
  const prisma = getSafeDb();

  // Save candidate secret (not yet enabled until verified)
  await prisma.user.update({
    where: { id: session.user.id },
    data: { mfaSecret: secret },
  });

  return {
    success: true,
    secret,
    otpauthUri,
    message: "2FA secret generated. Please scan QR or enter key into authenticator app.",
  };
}

/**
 * Verifies code from authenticator app and enables 2FA.
 */
export async function enableTradeTwoFactor(code: string) {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.user) {
    return { success: false, message: "Unauthorized." };
  }

  const prisma = getSafeDb();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { mfaSecret: true },
  });

  if (!user || !user.mfaSecret) {
    return { success: false, message: "No 2FA setup in progress. Please start setup again." };
  }

  const isValid = verifyTotpToken(user.mfaSecret, code);
  if (!isValid) {
    return { success: false, message: "Invalid 6-digit verification code. Please check your authenticator." };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { mfaEnabled: true },
  });

  let ip = "127.0.0.1";
  try {
    ip = getClientIp((await headers()) as any);
  } catch {
    // fallback
  }

  if (session.tradeAccount) {
    await prisma.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: session.tradeAccount.id,
        action: "2FA_ENABLED",
        performedBy: session.user.email,
        note: `Two-factor authentication enabled by ${session.user.email} from IP ${ip}`,
      },
    });
  }

  revalidatePath("/trade/portal/account");

  return {
    success: true,
    message: "Two-factor authentication (2FA) is now active on your trade account.",
  };
}

/**
 * Disables 2FA (subject to OWNER mandatory policy enforcement).
 */
export async function disableTradeTwoFactor(code: string) {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.user) {
    return { success: false, message: "Unauthorized." };
  }

  const prisma = getSafeDb();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { tradeMembers: { take: 1 } },
  });

  if (!user || !user.mfaSecret || !user.mfaEnabled) {
    return { success: false, message: "2FA is not currently enabled." };
  }

  // Check OWNER mandatory policy constraint
  const isOwner = user.role === "ADMIN" || user.tradeMembers?.[0]?.role === "OWNER";
  if (isOwner && tradeConfig.security.require2FaForOwner) {
    return {
      success: false,
      message:
        "Compliance policy: Two-factor authentication is required for Trade Account Owners and cannot be disabled.",
    };
  }

  const isValid = verifyTotpToken(user.mfaSecret, code);
  if (!isValid) {
    return { success: false, message: "Invalid 6-digit code provided." };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { mfaEnabled: false, mfaSecret: null },
  });

  if (session.tradeAccount) {
    await prisma.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: session.tradeAccount.id,
        action: "2FA_DISABLED",
        performedBy: session.user.email,
        note: `Two-factor authentication disabled by ${session.user.email}`,
      },
    });
  }

  revalidatePath("/trade/portal/account");

  return {
    success: true,
    message: "Two-factor authentication has been disabled.",
  };
}

/**
 * Returns active sessions list for the authenticated trade user.
 */
export async function getTradeActiveSessions(): Promise<TradeSessionEntry[]> {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.user) {
    return [];
  }

  let ip = "127.0.0.1";
  let ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0";

  try {
    const h = await headers();
    ip = getClientIp(h as any);
    ua = h.get("user-agent") || ua;
  } catch {
    // fallback
  }

  let browser = "Chrome";
  if (ua.includes("Firefox")) browser = "Firefox";
  else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
  else if (ua.includes("Edge")) browser = "Microsoft Edge";

  let os = "Windows";
  if (ua.includes("Mac")) os = "macOS";
  else if (ua.includes("Linux")) os = "Linux";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
  else if (ua.includes("Android")) os = "Android";

  return [
    {
      id: "current-session",
      browser,
      operatingSystem: os,
      ipAddress: ip,
      location: session.tradeAccount?.city ? `${session.tradeAccount.city}, ${session.tradeAccount.country}` : "Secure Gateway",
      lastActive: new Date(),
      isCurrentSession: true,
    },
  ];
}

/**
 * Revokes all other sessions by bumping user.sessionVersion in database.
 */
export async function revokeAllOtherTradeSessions() {
  const session = await getTradeSession();
  if (!session.isAuthenticated || !session.user) {
    return { success: false, message: "Unauthorized." };
  }

  const prisma = getSafeDb();

  const updatedUser = await prisma.user.update({
    where: { id: session.user.id },
    data: { sessionVersion: { increment: 1 } },
  });

  if (session.tradeAccount) {
    await prisma.tradeAuditLog.create({
      data: {
        entityType: "ACCOUNT",
        entityId: session.tradeAccount.id,
        action: "SESSIONS_REVOKED",
        performedBy: session.user.email,
        note: `All other active sessions revoked. Session version bumped to ${updatedUser.sessionVersion}`,
      },
    });
  }

  revalidatePath("/trade/portal/account");

  return {
    success: true,
    message: "All other sessions have been logged out.",
    sessionVersion: updatedUser.sessionVersion,
  };
}

/**
 * Universal Audit Logging Helper for every price, terms, or status modification.
 */
export async function logTradeAuditChange(params: {
  entityType: "APPLICATION" | "ACCOUNT" | "RFQ" | "SAMPLE" | "QUOTE" | "ORDER" | "INVOICE";
  entityId: string;
  action: string;
  previousState?: any;
  newState?: any;
  performedBy?: string;
  note: string;
}) {
  const prisma = getSafeDb();
  let userEmail = params.performedBy;

  if (!userEmail) {
    const session = await getTradeSession();
    userEmail = session.user?.email || "system_audit";
  }

  return await prisma.tradeAuditLog.create({
    data: {
      entityType: params.entityType,
      entityId: params.entityId,
      action: params.action,
      previousState: params.previousState ? JSON.parse(JSON.stringify(params.previousState)) : undefined,
      newState: params.newState ? JSON.parse(JSON.stringify(params.newState)) : undefined,
      performedBy: userEmail,
      note: params.note,
    },
  });
}
