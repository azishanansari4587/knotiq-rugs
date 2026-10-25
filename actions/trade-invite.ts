"use server";

import crypto from "crypto";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { db, getTradeDb } from "@/lib/db";
import { setSessionCookie, createSessionToken } from "@/lib/auth-session";
import { sanitizeText } from "@/lib/sanitize";
import { getClientIp } from "@/lib/rate-limiter";

export interface ValidateInviteResult {
  valid: boolean;
  reason?: "EXPIRED" | "USED" | "INVALID";
  message?: string;
  invite?: {
    id: string;
    email: string;
    role: string;
    companyName: string;
    track: string;
    discountPercent: number;
    currency: string;
    tierName?: string | null;
    paymentTerms?: string | null;
    moq?: string | null;
    assignedManager?: string | null;
  };
}

export interface AcceptInviteInput {
  token: string;
  password: string;
  acceptAgreement: boolean;
  enable2FA?: boolean;
}

export interface AcceptInviteResult {
  success: boolean;
  message: string;
  redirectUrl?: string;
  errors?: Record<string, string>;
}

/**
 * Validates a single-use trade onboarding invite token
 */
export async function validateInviteToken(rawToken: string): Promise<ValidateInviteResult> {
  try {
    if (!rawToken || rawToken.trim().length < 20) {
      return { valid: false, reason: "INVALID", message: "Invalid or malformed invitation link." };
    }

    const tokenHash = crypto.createHash("sha256").update(rawToken.trim()).digest("hex");
    const prisma = getTradeDb() || db;

    const invite = await prisma.tradeInvite.findUnique({
      where: { tokenHash },
      include: {
        tradeAccount: {
          include: {
            tier: true,
          },
        },
      },
    });

    if (!invite) {
      return { valid: false, reason: "INVALID", message: "This invitation link could not be found." };
    }

    if (invite.usedAt) {
      return {
        valid: false,
        reason: "USED",
        message: "This invitation link has already been used. Please log in with your credentials.",
      };
    }

    if (new Date() > new Date(invite.expiresAt)) {
      return {
        valid: false,
        reason: "EXPIRED",
        message: "This invitation link has expired (72-hour window). Please request a fresh invitation.",
      };
    }

    return {
      valid: true,
      invite: {
        id: invite.id,
        email: invite.email,
        role: invite.role,
        companyName: invite.tradeAccount.companyName,
        track: invite.tradeAccount.track,
        discountPercent: Number(invite.tradeAccount.discountPercent),
        currency: invite.tradeAccount.currency,
        tierName: invite.tradeAccount.tier?.name || null,
        paymentTerms: invite.tradeAccount.paymentTermsText || null,
        moq: invite.tradeAccount.moq || null,
        assignedManager: invite.tradeAccount.assignedManager || null,
      },
    };
  } catch (error: any) {
    console.error("❌ Error in validateInviteToken:", error);
    return { valid: false, reason: "INVALID", message: "Error validating invitation." };
  }
}

/**
 * Accepts the invitation, establishes the user's password, records agreement acceptance, and initiates session
 */
export async function acceptTradeInvite(input: AcceptInviteInput): Promise<AcceptInviteResult> {
  try {
    const rawToken = input.token.trim();
    const password = input.password;

    if (!input.acceptAgreement) {
      return {
        success: false,
        message: "You must accept the Knotiq Rugs Haute Loom Trade Terms to proceed.",
        errors: { acceptAgreement: "Required" },
      };
    }

    // Password strength enforcement: min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()[\]{}+=._-]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return {
        success: false,
        message: "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        errors: {
          password: "Must include uppercase, lowercase, number, and special symbol (min 8 chars)",
        },
      };
    }

    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const prisma = getTradeDb() || db;

    const invite = await prisma.tradeInvite.findUnique({
      where: { tokenHash },
      include: {
        tradeAccount: true,
      },
    });

    if (!invite) {
      return { success: false, message: "Invalid invitation token." };
    }

    if (invite.usedAt) {
      return { success: false, message: "This invitation has already been redeemed." };
    }

    if (new Date() > new Date(invite.expiresAt)) {
      return { success: false, message: "This invitation link has expired." };
    }

    // Client metadata
    let clientIp = "127.0.0.1";
    let userAgent = "Unknown";
    try {
      const h = await headers();
      clientIp = getClientIp(h);
      userAgent = h.get("user-agent") || "Unknown";
    } catch {
      // outside request context
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const agreementVersion = "v2026.1";

    const result = await prisma.$transaction(async (tx: any) => {
      // 1. Find or create user
      let user = await tx.user.findUnique({
        where: { email: invite.email.toLowerCase().trim() },
      });

      if (!user) {
        user = await tx.user.create({
          data: {
            email: invite.email.toLowerCase().trim(),
            password: hashedPassword,
            firstName: invite.tradeAccount.companyName.split(" ")[0] || "Trade",
            lastName: "Partner",
            role: "CUSTOMER",
            tradeStatus: "APPROVED",
            tradeTrack: invite.tradeAccount.track,
            emailVerified: new Date(),
          },
        });
      } else {
        user = await tx.user.update({
          where: { id: user.id },
          data: {
            password: hashedPassword,
            tradeStatus: "APPROVED",
            tradeTrack: invite.tradeAccount.track,
            emailVerified: new Date(),
          },
        });
      }

      // 2. Mark invite as used
      await tx.tradeInvite.update({
        where: { id: invite.id },
        data: { usedAt: new Date() },
      });

      // 3. Ensure TradeMember is active
      let member = await tx.tradeMember.findUnique({
        where: {
          tradeAccountId_userId: {
            tradeAccountId: invite.tradeAccountId,
            userId: user.id,
          },
        },
      });

      if (!member) {
        member = await tx.tradeMember.create({
          data: {
            tradeAccountId: invite.tradeAccountId,
            userId: user.id,
            role: invite.role,
            status: "ACTIVE",
          },
        });
      } else {
        member = await tx.tradeMember.update({
          where: { id: member.id },
          data: { status: "ACTIVE" },
        });
      }

      // 4. Update TradeAccount with agreement acceptance
      await tx.tradeAccount.update({
        where: { id: invite.tradeAccountId },
        data: {
          status: "ACTIVE",
          tradeStatus: "APPROVED",
          agreementVersionAccepted: agreementVersion,
          agreementAcceptedAt: new Date(),
          agreementAcceptedBy: user.email,
        },
      });

      // 5. Record legal acceptance record
      let agreement = await tx.tradeAgreement.findUnique({
        where: { version: agreementVersion },
      });
      if (!agreement) {
        agreement = await tx.tradeAgreement.create({
          data: {
            version: agreementVersion,
            title: `Knotiq Rugs Trade Master Agreement (${agreementVersion})`,
            contentMarkdown: "Standard B2B Terms of Trade, Confidentiality, and Direct Wholesale Supply.",
            effectiveDate: new Date(),
            isActive: true,
          },
        });
      }

      await tx.tradeAgreementAcceptance.create({
        data: {
          agreementId: agreement.id,
          tradeAccountId: invite.tradeAccountId,
          memberId: member.id,
          acceptedByEmail: user.email,
          agreementVersion,
          ipAddress: clientIp,
          userAgent: sanitizeText(userAgent, 250),
        },
      });

      // 6. Audit log
      await tx.tradeAuditLog.create({
        data: {
          entityType: "ACCOUNT",
          entityId: invite.tradeAccountId,
          action: "INVITE_ACCEPTED",
          performedBy: user.email,
          note: `Trade partner invite accepted by ${user.email}. Agreement ${agreementVersion} signed.`,
          newState: {
            userId: user.id,
            email: user.email,
            agreementVersion,
            clientIp,
          },
        },
      });

      return user;
    });

    // 7. Establish secure user session
    try {
      const sessionToken = await createSessionToken(result.id, "CUSTOMER", result.sessionVersion || 1);
      await setSessionCookie(sessionToken, "CUSTOMER");
    } catch (sessionErr) {
      console.warn("Could not set session cookie directly (may be in test context):", sessionErr);
    }

    return {
      success: true,
      message: "Your trade account has been successfully activated. Welcome to the portal.",
      redirectUrl: "/trade/portal/dashboard",
    };
  } catch (error: any) {
    console.error("❌ Error in acceptTradeInvite:", error);
    return {
      success: false,
      message: error?.message || "Could not complete account onboarding. Please contact concierge.",
    };
  }
}
