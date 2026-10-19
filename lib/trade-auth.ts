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
}

export interface TradeSession {
  isAuthenticated: boolean;
  isTradeApproved: boolean;
  isAdmin: boolean;
  tradeStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  tradeTrack?: "WHOLESALE" | "RETAIL" | "DESIGNER" | null;
  tradeAccount: TradeAccountData | null;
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
  const session = await getCurrentSession();

  if (!session) {
    return {
      isAuthenticated: false,
      isTradeApproved: false,
      isAdmin: false,
      tradeStatus: "NONE",
      tradeTrack: null,
      tradeAccount: null,
      user: null,
    };
  }

  try {
    const user = await (db as any).user.findUnique({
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
        user: null,
      };
    }

    const isAdmin = user.role === "ADMIN";
    const isApproved = user.tradeStatus === "APPROVED" || isAdmin;

    let tradeAccount: TradeAccountData | null = null;
    if (user.tradeAccount) {
      tradeAccount = {
        id: user.tradeAccount.id,
        userId: user.tradeAccount.userId,
        companyName: user.tradeAccount.companyName,
        businessType: user.tradeAccount.businessType,
        tradeStatus: user.tradeAccount.tradeStatus,
        track: user.tradeAccount.track,
        taxId: user.tradeAccount.taxId,
        website: user.tradeAccount.website,
        country: user.tradeAccount.country,
        city: user.tradeAccount.city,
        currency: user.tradeAccount.currency || "USD",
        discountPercent: Number(user.tradeAccount.discountPercent || 0),
        priceMultiplier: Number(user.tradeAccount.priceMultiplier || 1),
        assignedManager: user.tradeAccount.assignedManager,
        notes: user.tradeAccount.notes,
        approvedAt: user.tradeAccount.approvedAt,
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
      tradeStatus: user.tradeStatus || "NONE",
      tradeTrack: user.tradeTrack || null,
      tradeAccount,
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
 * Redirects to /login if unauthenticated, or to /trade/apply if not a trade account.
 */
export async function requireTradeApproved(callbackUrl = "/trade/portal/dashboard"): Promise<TradeSession> {
  const session = await getTradeSession();

  if (!session.isAuthenticated) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  if (!session.isTradeApproved) {
    // If user has a pending application or hasn't applied
    redirect("/trade/portal/pending");
  }

  return session;
}

/**
 * Server-Side Gated Price Calculation.
 * NEVER returns trade pricing if tradeAccount is missing or unapproved.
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
