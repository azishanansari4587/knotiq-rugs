"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { getCurrentSession } from "@/lib/auth-session";
import { checkRateLimit, getClientIpAsync } from "@/lib/rate-limiter";
import { encryptString, decryptString } from "@/lib/security/crypto-vault";
import { generateUniqueReferralCode, sanitizeCodeCandidate } from "@/lib/referral/code-generator";
import { DEFAULT_REFERRAL_RULES } from "@/lib/referral/constants";
import { calculateCommission, roundMoney } from "@/lib/referral/commission";
import { evaluateReferralEligibility } from "@/lib/referral/eligibility";
import {
  getReferrerBalance,
  approveCommission,
  recordPayout,
} from "@/lib/referral/service";
import {
  CreateReferrerSchema,
  CreateReferrerInput,
  UpdateReferrerSchema,
  UpdateReferrerInput,
  CreatePayoutSchema,
  CreatePayoutInput,
  PartnerApplicationSchema,
  PartnerApplicationInput,
  ReferralValidationResult,
  CommissionStatus,
  ReferrerStatus,
} from "@/lib/referral/types";
import { Prisma } from "@prisma/client";
import { formatMoney } from "@/lib/currency/fx";

// ============================================================================
// PUBLIC STOREFRONT VALIDATION ACTION
// ============================================================================

export async function validateReferralCodeAction(params: {
  code: string;
  lines: Array<{
    productId?: string;
    variantId?: string | null;
    name?: string;
    price: number;
    quantity: number;
    isCustom?: boolean;
    fulfillmentType?: string | null;
  }>;
  currency?: string;
  subtotal?: number;
}): Promise<ReferralValidationResult> {
  const cleanCode = (params.code || "").trim().toUpperCase();
  if (!cleanCode) {
    return { isValid: false, code: cleanCode, rejectionReason: "Please enter a promo code." };
  }

  // Rate limiting to prevent promo code enumeration
  const ip = await getClientIpAsync();
  const rateLimit = await checkRateLimit(`ref_code_val_${ip}`, {
    maxRequests: 20,
    windowSeconds: 60,
  });
  if (!rateLimit.success) {
    return {
      isValid: false,
      code: cleanCode,
      rejectionReason: `Too many attempts. Please try again in ${rateLimit.resetSeconds || 60} seconds.`,
    };
  }

  // Look up referral code
  const referralCode = await db.referralCode.findFirst({
    where: { code: cleanCode },
    include: {
      referrer: true,
      coupon: true,
    },
  });

  if (!referralCode) {
    return { isValid: false, code: cleanCode, rejectionReason: "Invalid referral code." };
  }

  const session = await getCurrentSession();
  const calculatedSubtotal = params.subtotal ?? params.lines.reduce((s, l) => s + l.price * l.quantity, 0);

  // Evaluate eligibility rules
  const eligibility = evaluateReferralEligibility({
    lines: params.lines,
    subtotal: calculatedSubtotal,
    currency: params.currency || "INR",
    buyer: session?.userId ? { id: session.userId } : null,
    referrer: {
      id: referralCode.referrer.id,
      email: referralCode.referrer.email,
      phone: referralCode.referrer.phone,
      userId: referralCode.referrer.userId,
    },
    codeInfo: {
      code: referralCode.code,
      isActive: referralCode.isActive && referralCode.referrer.status === ReferrerStatus.ACTIVE,
      startsAt: referralCode.startsAt,
      endsAt: referralCode.endsAt,
      usageCount: referralCode.usageCount,
      totalUsageLimit: referralCode.totalUsageLimit,
      rules: (referralCode.rules as any) || null,
    },
  });

  if (!eligibility.isEligible) {
    return {
      isValid: false,
      code: cleanCode,
      rejectionReason: eligibility.rejectionReason,
    };
  }

  // Calculate discount
  const commissionCalc = calculateCommission({
    eligibleSubtotal: eligibility.eligibleSubtotal,
    buyerDiscountPct: Number(referralCode.buyerDiscountPct),
    commissionPct: Number(referralCode.commissionPct),
    currency: params.currency || "INR",
  });

  return {
    isValid: true,
    code: cleanCode,
    referrerId: referralCode.referrer.id,
    referrerName: referralCode.referrer.name,
    buyerDiscountPct: Number(referralCode.buyerDiscountPct),
    commissionPct: Number(referralCode.commissionPct),
    discountAmount: commissionCalc.discountAmount,
    discountAmountFormatted: formatMoney(commissionCalc.discountAmount, params.currency || "INR"),
    marginWarning: commissionCalc.isMarginExceeded,
    rules: (referralCode.rules as any) || undefined,
  };
}

// ============================================================================
// ADMIN ACTIONS
// ============================================================================

/**
 * Overview statistics for /admin/referrals dashboard
 */
export async function getReferralAdminOverview() {
  await requireAdmin();

  const [
    totalReferrers,
    activeReferrers,
    totalAttributedOrders,
    totalClicks,
    attributions,
    ledgerTotals,
  ] = await Promise.all([
    db.referrer.count(),
    db.referrer.count({ where: { status: ReferrerStatus.ACTIVE } }),
    db.referralAttribution.count(),
    db.referralClick.count(),
    db.referralAttribution.findMany({
      select: {
        commissionAmountInr: true,
        commissionBaseInr: true,
        discountAmount: true,
        status: true,
      },
    }),
    db.commissionLedger.groupBy({
      by: ["type"],
      _sum: { amountInr: true },
    }),
  ]);

  let totalGmvInr = 0;
  let totalPendingCommissionInr = 0;
  let totalApprovedCommissionInr = 0;
  let totalPaidCommissionInr = 0;

  for (const a of attributions) {
    totalGmvInr += Number(a.commissionBaseInr);
    if (a.status === CommissionStatus.PENDING) {
      totalPendingCommissionInr += Number(a.commissionAmountInr);
    } else if (a.status === CommissionStatus.APPROVED) {
      totalApprovedCommissionInr += Number(a.commissionAmountInr);
    } else if (a.status === CommissionStatus.PAID) {
      totalPaidCommissionInr += Number(a.commissionAmountInr);
    }
  }

  // Conversion rate
  const conversionRate = totalClicks > 0 ? ((totalAttributedOrders / totalClicks) * 100).toFixed(1) : "0.0";

  return {
    totalReferrers,
    activeReferrers,
    totalClicks,
    totalAttributedOrders,
    conversionRate: `${conversionRate}%`,
    totalGmvInr: roundMoney(totalGmvInr),
    totalPendingCommissionInr: roundMoney(totalPendingCommissionInr),
    totalApprovedCommissionInr: roundMoney(totalApprovedCommissionInr),
    totalPaidCommissionInr: roundMoney(totalPaidCommissionInr),
  };
}

/**
 * Paginated list of referrers for /admin/referrals
 */
export async function getReferrersListAction(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
}) {
  await requireAdmin();

  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 20));
  const skip = (page - 1) * limit;

  const where: Prisma.ReferrerWhereInput = {};

  if (params.status && params.status !== "ALL") {
    where.status = params.status as any;
  }

  if (params.type && params.type !== "ALL") {
    where.type = params.type as any;
  }

  if (params.search) {
    const q = params.search.trim();
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
      { codes: { some: { code: { contains: q } } } },
    ];
  }

  const [referrers, totalCount] = await Promise.all([
    db.referrer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        codes: {
          select: {
            id: true,
            code: true,
            buyerDiscountPct: true,
            commissionPct: true,
            usageCount: true,
            isActive: true,
            _count: { select: { clicks: true } },
          },
        },
        _count: {
          select: { attributions: true },
        },
      },
    }),
    db.referrer.count({ where }),
  ]);

  // Enrich with financial balances
  const enriched = await Promise.all(
    referrers.map(async (r) => {
      const balance = await getReferrerBalance(r.id);
      const totalClicks = r.codes.reduce((sum, c) => sum + c._count.clicks, 0);
      return {
        ...r,
        balance,
        totalClicks,
      };
    })
  );

  return {
    referrers: enriched,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  };
}

/**
 * Detailed view of a single referrer for /admin/referrals/[id]
 */
export async function getReferrerDetailAction(id: string) {
  await requireAdmin();

  const referrer = await db.referrer.findUnique({
    where: { id },
    include: {
      codes: {
        include: {
          coupon: true,
          _count: { select: { clicks: true, attributions: true } },
        },
      },
      attributions: {
        take: 50,
        orderBy: { createdAt: "desc" },
        include: {
          order: {
            select: {
              id: true,
              orderNumber: true,
              totalAmount: true,
              currency: true,
              createdAt: true,
              paymentStatus: true,
            },
          },
        },
      },
      payouts: {
        take: 50,
        orderBy: { paidAt: "desc" },
      },
    },
  });

  if (!referrer) {
    throw new Error("Referrer not found");
  }

  const balance = await getReferrerBalance(referrer.id);

  // Decrypt sensitive payout details for admin view
  let decryptedPayoutDetails: Record<string, string> | null = null;
  if (referrer.payoutDetails) {
    try {
      const raw = decryptString(referrer.payoutDetails);
      decryptedPayoutDetails = JSON.parse(raw);
    } catch {
      decryptedPayoutDetails = { raw: decryptString(referrer.payoutDetails) };
    }
  }

  return {
    ...referrer,
    balance,
    decryptedPayoutDetails,
  };
}

/**
 * Creates a new Referrer, creates linked Coupon, and sets up ReferralCode
 */
export async function createReferrerAction(rawInput: CreateReferrerInput) {
  const admin = await requireAdmin();
  const input = CreateReferrerSchema.parse(rawInput);

  // Check email uniqueness
  const existingEmail = await db.referrer.findUnique({
    where: { email: input.email.trim().toLowerCase() },
  });
  if (existingEmail) {
    throw new Error(`A referrer with email '${input.email}' already exists.`);
  }

  // Generate or sanitize promo code
  let candidateCode: string;
  if (input.customCode && input.customCode.trim().length > 0) {
    candidateCode = sanitizeCodeCandidate(input.customCode.trim());
    const existingCode = await db.referralCode.findFirst({ where: { code: candidateCode } });
    if (existingCode) {
      throw new Error(`Referral code '${candidateCode}' is already taken.`);
    }
    const existingCoupon = await db.coupon.findFirst({ where: { code: candidateCode } });
    if (existingCoupon) {
      throw new Error(`A coupon with code '${candidateCode}' already exists.`);
    }
  } else {
    candidateCode = await generateUniqueReferralCode(input.name, input.buyerDiscountPct);
  }

  // Encrypt sensitive payout details and tax info using AES-256-GCM
  const encryptedPayoutDetails = input.payoutDetails
    ? encryptString(JSON.stringify(input.payoutDetails))
    : null;
  const encryptedTaxInfo = input.taxInfo ? encryptString(input.taxInfo) : null;

  // Margin guard calculation
  const combinedPct = input.buyerDiscountPct + input.commissionPct;
  const isMarginWarning = combinedPct > 30.0;

  // Create Referrer, Coupon, and ReferralCode in a single Prisma transaction
  const result = await db.$transaction(async (tx) => {
    // 1. Create Referrer
    const referrer = await tx.referrer.create({
      data: {
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        whatsappOptIn: input.whatsappOptIn,
        whatsappOptInAt: input.whatsappOptIn ? new Date() : null,
        country: input.country || "India",
        type: input.type,
        socialLinks: input.socialLinks || Prisma.JsonNull,
        status: input.status,
        payoutMethod: input.payoutMethod,
        payoutDetails: encryptedPayoutDetails,
        taxInfo: encryptedTaxInfo,
        notes: input.notes,
        userId: input.userId || null,
      },
    });

    // 2. Create linked Coupon for pricing engine
    const coupon = await tx.coupon.create({
      data: {
        code: candidateCode,
        description: `Referral partner code for ${referrer.name} (${input.buyerDiscountPct}% discount)`,
        type: "PERCENT",
        value: new Prisma.Decimal(input.buyerDiscountPct),
        currency: "INR",
        isReferral: true,
        isActive: input.status === ReferrerStatus.ACTIVE,
        firstOrderOnly: input.rules?.firstOrderOnly ?? false,
        stackable: input.rules?.allowStacking ?? true,
      },
    });

    // 3. Create ReferralCode
    const referralCode = await tx.referralCode.create({
      data: {
        code: candidateCode,
        referrerId: referrer.id,
        couponId: coupon.id,
        buyerDiscountPct: new Prisma.Decimal(input.buyerDiscountPct),
        commissionPct: new Prisma.Decimal(input.commissionPct),
        rules: {
          ...DEFAULT_REFERRAL_RULES,
          ...(input.rules || {}),
          allowStacking: input.rules?.allowStacking ?? true,
        } as any,
        isActive: input.status === ReferrerStatus.ACTIVE,
      },
    });

    return { referrer, referralCode, coupon };
  });

  revalidatePath("/admin/referrals");
  revalidatePath("/cart");

  return {
    success: true,
    referrerId: result.referrer.id,
    code: result.referralCode.code,
    marginWarning: isMarginWarning,
    message: isMarginWarning
      ? `Referrer created with code '${candidateCode}'. Warning: Combined margin discount is ${combinedPct}% (>30%).`
      : `Referrer created successfully with code '${candidateCode}'.`,
  };
}

/**
 * Updates an existing referrer's profile or status
 */
export async function updateReferrerAction(rawInput: UpdateReferrerInput) {
  await requireAdmin();
  const input = UpdateReferrerSchema.parse(rawInput);

  const existing = await db.referrer.findUnique({
    where: { id: input.id },
    include: { codes: true },
  });
  if (!existing) {
    throw new Error("Referrer not found");
  }

  const updateData: Prisma.ReferrerUpdateInput = {};

  if (input.name) updateData.name = input.name.trim();
  if (input.email) updateData.email = input.email.trim().toLowerCase();
  if (input.phone) updateData.phone = input.phone.trim();
  if (input.whatsappOptIn !== undefined) updateData.whatsappOptIn = input.whatsappOptIn;
  if (input.country) updateData.country = input.country;
  if (input.type) updateData.type = input.type;
  if (input.socialLinks !== undefined) updateData.socialLinks = input.socialLinks as any;
  if (input.status) updateData.status = input.status;
  if (input.payoutMethod) updateData.payoutMethod = input.payoutMethod;
  if (input.notes !== undefined) updateData.notes = input.notes;

  if (input.payoutDetails) {
    updateData.payoutDetails = encryptString(JSON.stringify(input.payoutDetails));
  }
  if (input.taxInfo) {
    updateData.taxInfo = encryptString(input.taxInfo);
  }

  await db.$transaction(async (tx) => {
    await tx.referrer.update({
      where: { id: input.id },
      data: updateData,
    });

    // If status changed to PAUSED/TERMINATED, sync coupon active status
    if (input.status) {
      const isNowActive = input.status === ReferrerStatus.ACTIVE;
      for (const code of existing.codes) {
        await tx.referralCode.update({
          where: { id: code.id },
          data: { isActive: isNowActive },
        });
        await tx.coupon.update({
          where: { id: code.couponId },
          data: { isActive: isNowActive },
        });
      }
    }
  });

  revalidatePath(`/admin/referrals/${input.id}`);
  revalidatePath("/admin/referrals");

  return { success: true, message: "Referrer updated successfully." };
}

/**
 * Manually marks a payout as processed
 */
export async function recordPayoutAction(rawInput: CreatePayoutInput) {
  const admin = await requireAdmin();
  const input = CreatePayoutSchema.parse(rawInput);

  const payout = await recordPayout({
    referrerId: input.referrerId,
    amount: input.amount,
    currency: input.currency,
    method: input.method,
    reference: input.reference,
    note: input.note,
    paidBy: admin.userId,
  });

  revalidatePath(`/admin/referrals/${input.referrerId}`);
  revalidatePath("/admin/referrals");

  return {
    success: true,
    payoutId: payout.id,
    payoutNumber: payout.payoutNumber,
    message: `Payout #${payout.payoutNumber} of ₹${input.amount} recorded successfully.`,
  };
}

/**
 * Manually approves a pending commission
 */
export async function approveCommissionAction(attributionId: string) {
  const admin = await requireAdmin();

  const approved = await approveCommission(attributionId, admin.userId);

  revalidatePath(`/admin/referrals/${approved.referrerId}`);
  revalidatePath("/admin/referrals");

  return { success: true, message: "Commission approved successfully." };
}

// ============================================================================
// PUBLIC APPLICATION ACTION (/referral-program)
// ============================================================================

export async function submitPartnerApplicationAction(rawInput: PartnerApplicationInput) {
  const input = PartnerApplicationSchema.parse(rawInput);

  // Rate limiting to prevent bot spam
  const ip = await getClientIpAsync();
  const rateLimit = await checkRateLimit(`partner_app_${ip}`, {
    maxRequests: 3,
    windowSeconds: 300,
  });
  if (!rateLimit.success) {
    return {
      success: false,
      error: `Too many submissions. Please wait ${rateLimit.resetSeconds || 300} seconds before trying again.`,
    };
  }

  // Check existing email
  const existing = await db.referrer.findUnique({
    where: { email: input.email.trim().toLowerCase() },
  });
  if (existing) {
    return {
      success: false,
      error: "An application or partner account with this email already exists.",
    };
  }

  // Create PENDING Referrer profile
  const referrer = await db.referrer.create({
    data: {
      name: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      country: input.country,
      type: input.type,
      socialLinks: {
        instagram: input.instagramHandle || null,
        youtube: input.youtubeChannel || null,
        website: input.websiteUrl || null,
        audienceSize: input.audienceSize || null,
      },
      status: ReferrerStatus.PENDING,
      notes: input.notes ? `Application Note: ${input.notes}` : null,
    },
  });

  return {
    success: true,
    referrerId: referrer.id,
    message: "Thank you for applying to the Knotiq Rugs Partner Program! Our concierge atelier team will review your application within 2-3 business days.",
  };
}
