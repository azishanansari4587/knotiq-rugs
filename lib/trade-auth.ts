/**
 * Knotiq Rugs - B2B Trade Program Server-Side Authorization & Price Gating
 * 
 * HARD RULE: Trade pricing, trade discounts, and wholesale price multipliers
 * must NEVER be exposed to anonymous users, unapproved accounts, or in public JSON-LD/APIs.
 * All trade pricing logic is executed strictly server-side.
 */

import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-session";
import { db } from "@/lib/db";

export interface TradeAccountData {
  id: string;
  userId: string;
  companyName: string;
  businessType: string;
  tradeStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  track: "WHOLESALE" | "RETAIL" | "DESIGNER";
  taxId?: string | null;
  website?: string | null;
  country: string;
  city: string;
  currency: string;
  discountPercent: number; // e.g. 20.00 (%)
  priceMultiplier: number; // e.g. 0.8000
  assignedManager?: string | null;
  notes?: string | null;
  approvedAt?: Date | null;
  paymentTermsText?: string | null;
  creditLimit?: number | null;
  billingAddress?: any;
  agreementAcceptedAt?: Date | null;
}

export interface TradeSession {
  isAuthenticated: boolean;
  isTradeApproved: boolean;
  isAdmin: boolean;
  tradeStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  tradeTrack?: "WHOLESALE" | "RETAIL" | "DESIGNER" | null;
  tradeAccount: TradeAccountData | null;
  memberRole?: "OWNER" | "BUYER" | "FINANCE" | "VIEWER";
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName?: string | null;
    role: "ADMIN" | "CUSTOMER";
  } | null;
}

/**
 * Retrieves the trade session for the currently authenticated user.
 * Returns null tradeAccount and isTradeApproved: false if unauthenticated or not approved.
 */
export async function getTradeSession(): Promise<TradeSession> {
  if ((globalThis as any).__TEST_TRADE_SESSION__) {
    return (globalThis as any).__TEST_TRADE_SESSION__;
  }

  const session = await getCurrentSession();

  if (!session) {
    return {
      isAuthenticated: false,
      isTradeApproved: false,
      isAdmin: false,
      tradeStatus: "NONE",
      tradeTrack: null,
      tradeAccount: null,
      memberRole: "VIEWER",
      user: null,
    };
  }

  try {
    const user = await db.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        tradeStatus: true,
        tradeTrack: true,
        tradeAccount: true,
      },
    });

    if (!user) {
      return {
        isAuthenticated: false,
        isTradeApproved: false,
        isAdmin: false,
        tradeStatus: "NONE",
        tradeTrack: null,
        tradeAccount: null,
        memberRole: "VIEWER",
        user: null,
      };
    }

    const isAdmin = user.role === "ADMIN";

    // Check direct account ownership or team membership via TradeMember
    let rawAccount: any = user.tradeAccount;
    let memberRole: "OWNER" | "BUYER" | "FINANCE" | "VIEWER" = isAdmin ? "OWNER" : "BUYER";
    let isMemberSuspended = false;

    if (rawAccount) {
      memberRole = "OWNER";
    } else if (!isAdmin) {
      const membership = await db.tradeMember.findFirst({
        where: { userId: user.id },
        include: { tradeAccount: true },
      }).catch(() => null);

      if (membership && membership.tradeAccount) {
        rawAccount = membership.tradeAccount;
        memberRole = membership.role as any;
        if (membership.status === "SUSPENDED") {
          isMemberSuspended = true;
        }
      }
    }

    // Authoritative trade status comes directly from TradeAccount if present, otherwise user.tradeStatus
    let authoritativeStatus = rawAccount?.tradeStatus || user.tradeStatus || "NONE";
    if (isMemberSuspended) {
      authoritativeStatus = "SUSPENDED";
    }

    const isApproved = isAdmin || (rawAccount !== null && authoritativeStatus === "APPROVED");

    let tradeAccount: TradeAccountData | null = null;
    if (rawAccount) {
      tradeAccount = {
        id: rawAccount.id,
        userId: rawAccount.userId || user.id,
        companyName: rawAccount.companyName,
        businessType: rawAccount.businessType,
        tradeStatus: rawAccount.tradeStatus,
        track: rawAccount.track,
        taxId: rawAccount.taxId,
        website: rawAccount.website,
        country: rawAccount.country,
        city: rawAccount.city,
        currency: rawAccount.currency || "USD",
        discountPercent: Number(rawAccount.discountPercent || 0),
        priceMultiplier: Number(rawAccount.priceMultiplier || 1),
        assignedManager: rawAccount.assignedManager,
        notes: rawAccount.notes,
        approvedAt: rawAccount.approvedAt,
        paymentTermsText: rawAccount.paymentTermsText,
        creditLimit: rawAccount.creditLimit ? Number(rawAccount.creditLimit) : null,
        billingAddress: rawAccount.billingAddress,
        agreementAcceptedAt: rawAccount.agreementAcceptedAt,
      };
    } else if (isAdmin) {
      // Default virtual admin trade account for testing/portal preview
      tradeAccount = {
        id: "admin-trade-preview",
        userId: user.id,
        companyName: "Knotiq Admin Preview",
        businessType: "Internal Trade Administration",
        tradeStatus: "APPROVED",
        track: "WHOLESALE",
        country: "United Arab Emirates",
        city: "Dubai",
        currency: "USD",
        discountPercent: 20.0,
        priceMultiplier: 0.8,
        assignedManager: "Bhadohi Master Atelier",
      };
    }

    return {
      isAuthenticated: true,
      isTradeApproved: isApproved,
      isAdmin,
      tradeStatus: authoritativeStatus,
      tradeTrack: rawAccount?.track || user.tradeTrack || null,
      tradeAccount,
      memberRole,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  } catch (error) {
    console.error("Error retrieving trade session:", error);
    return {
      isAuthenticated: true,
      isTradeApproved: false,
      isAdmin: false,
      tradeStatus: "NONE",
      tradeTrack: null,
      tradeAccount: null,
      user: null,
    };
  }
}

/**
 * Strict server-side gate for all /trade/portal/* routes.
 * Redirects to /trade/login if unauthenticated.
 * Strictly rejects PENDING, REJECTED, and SUSPENDED states.
 */
export async function requireTradeApproved(redirectUrl = "/trade/portal/dashboard"): Promise<TradeSession> {
  const session = await getTradeSession();

  if (!session.isAuthenticated) {
    redirect(`/trade/login?redirect=${encodeURIComponent(redirectUrl)}`);
  }

  // Admins always have access
  if (session.isAdmin) {
    return session;
  }

  // Suspended trade account
  if (session.tradeStatus === "SUSPENDED" || session.tradeAccount?.tradeStatus === "SUSPENDED") {
    redirect("/trade/portal/pending?status=suspended");
  }

  // Rejected trade account
  if (session.tradeStatus === "REJECTED" || session.tradeAccount?.tradeStatus === "REJECTED") {
    redirect("/trade/portal/pending?status=rejected");
  }

  // Pending approval or no trade account
  if (!session.isTradeApproved || session.tradeStatus === "PENDING" || session.tradeStatus === "NONE") {
    redirect("/trade/portal/pending");
  }

  return session;
}

/**
 * Server-Side Gated Price Calculation.
 * NEVER returns trade pricing if tradeAccount is missing, not approved, or suspended.
 */
export function calculateTradePrice(params: {
  retailPrice: number;
  tradeAccount: TradeAccountData | null;
}) {
  const { retailPrice, tradeAccount } = params;

  if (!tradeAccount || tradeAccount.tradeStatus !== "APPROVED") {
    return {
      hasTradeAccess: false,
      retailPrice,
      tradePrice: null,
      savingsAmount: null,
      discountPercent: 0,
      currency: "USD",
    };
  }

  const multiplier =
    tradeAccount.priceMultiplier > 0 && tradeAccount.priceMultiplier < 1
      ? tradeAccount.priceMultiplier
      : tradeAccount.discountPercent > 0
      ? (100 - tradeAccount.discountPercent) / 100
      : 1;

  const tradePrice = Math.round(retailPrice * multiplier);
  const savingsAmount = Math.max(0, retailPrice - tradePrice);
  const discountPercent =
    retailPrice > 0 ? Math.round(((retailPrice - tradePrice) / retailPrice) * 100) : 0;

  return {
    hasTradeAccess: true,
    retailPrice,
    tradePrice,
    savingsAmount,
    discountPercent,
    currency: tradeAccount.currency || "USD",
  };
}
