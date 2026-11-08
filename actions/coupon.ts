"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin, getCurrentSession } from "@/lib/auth-session";
import { calculatePricingPure, PricingEngineLineItem } from "@/lib/checkout/pricing-engine";
import { checkRateLimit, getClientIpAsync } from "@/lib/rate-limiter";
import { Prisma } from "@prisma/client";

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

const CouponTypeEnum = z.enum(["PERCENT", "FIXED", "FREE_SHIPPING"]);
const CouponAppliesToEnum = z.enum(["ALL", "PRODUCTS", "COLLECTIONS", "CATEGORIES"]);

const CouponFormSchema = z.object({
    code: z
        .string()
        .min(2, "Code must be at least 2 characters")
        .max(50, "Code cannot exceed 50 characters")
        .regex(/^[A-Za-z0-9_-]+$/, "Code can only contain letters, numbers, hyphens, and underscores"),
    description: z.string().max(500).optional().nullable(),
    type: CouponTypeEnum,
    value: z.number().min(0, "Discount value cannot be negative"),
    currency: z.string().max(10).default("INR"),
    minSubtotal: z.number().min(0).optional().nullable(),
    maxDiscount: z.number().min(0).optional().nullable(),
    startsAt: z.string().or(z.date()),
    endsAt: z.string().or(z.date()).optional().nullable(),
    usageLimit: z.number().int().min(1).optional().nullable(),
    perCustomerLimit: z.number().int().min(1).optional().nullable(),
    firstOrderOnly: z.boolean().default(false),
    appliesTo: CouponAppliesToEnum.default("ALL"),
    targetIds: z.array(z.string()).optional().nullable(),
    excludeSaleItems: z.boolean().default(false),
    stackable: z.boolean().default(false),
    isActive: z.boolean().default(true),
});

export type CouponFormData = z.infer<typeof CouponFormSchema>;

const BulkGenerateCouponsSchema = z.object({
    prefix: z
        .string()
        .max(20)
        .regex(/^[A-Za-z0-9_-]*$/, "Prefix can only contain letters, numbers, hyphens")
        .default(""),
    count: z.number().int().min(1).max(500, "Maximum 500 coupons per bulk generation"),
    codeLength: z.number().int().min(4).max(16).default(8),
    template: CouponFormSchema.omit({ code: true }),
});

export type BulkGenerateCouponsData = z.infer<typeof BulkGenerateCouponsSchema>;

// ============================================================================
// ADMIN ACTIONS
// ============================================================================

/**
 * Fetch all coupons with usage statistics, revenue influenced, and filters.
 */
export async function getAdminCoupons(options?: {
    search?: string;
    status?: "all" | "active" | "expired" | "draft";
    type?: string;
    page?: number;
    limit?: number;
}) {
    await requireAdmin();

    const page = options?.page || 1;
    const limit = options?.limit || 50;
    const skip = (page - 1) * limit;
    const now = new Date();

    const where: Prisma.CouponWhereInput = {};

    if (options?.search) {
        where.OR = [
            { code: { contains: options.search } },
            { description: { contains: options.search } },
        ];
    }

    if (options?.type && options.type !== "all") {
        where.type = options.type as "PERCENT" | "FIXED" | "FREE_SHIPPING";
    }

    if (options?.status === "active") {
        where.isActive = true;
        where.startsAt = { lte: now };
        where.OR = [{ endsAt: null }, { endsAt: { gte: now } }];
    } else if (options?.status === "expired") {
        where.endsAt = { lt: now };
    } else if (options?.status === "draft") {
        where.isActive = false;
    }

    const [total, coupons] = await Promise.all([
        db.coupon.count({ where }),
        db.coupon.findMany({
            where,
            include: {
                _count: {
                    select: { redemptions: true },
                },
                redemptions: {
                    select: {
                        amount: true,
                        order: {
                            select: { totalAmount: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: "desc" },
            skip,
            take: limit,
        }),
    ]);

    // Aggregate overall KPI metrics
    const allCoupons = await db.coupon.findMany({
        include: {
            redemptions: {
                select: {
                    amount: true,
                    order: { select: { totalAmount: true } },
                },
            },
        },
    });

    let totalRedemptions = 0;
    let totalDiscountGiven = 0;
    let totalRevenueInfluenced = 0;
    let activeCouponsCount = 0;

    for (const c of allCoupons) {
        const isCurrentlyActive =
            c.isActive && c.startsAt <= now && (!c.endsAt || c.endsAt >= now);
        if (isCurrentlyActive) activeCouponsCount++;

        for (const r of c.redemptions) {
            totalRedemptions++;
            totalDiscountGiven += Number(r.amount);
            if (r.order) {
                totalRevenueInfluenced += Number(r.order.totalAmount);
            }
        }
    }

    const transformedCoupons = coupons.map((c) => {
        let discountGiven = 0;
        let revenueInfluenced = 0;
        for (const r of c.redemptions) {
            discountGiven += Number(r.amount);
            if (r.order) revenueInfluenced += Number(r.order.totalAmount);
        }

        const isCurrentlyActive =
            c.isActive && c.startsAt <= now && (!c.endsAt || c.endsAt >= now);

        return {
            id: c.id,
            code: c.code,
            description: c.description,
            type: c.type,
            value: Number(c.value),
            currency: c.currency || "INR",
            minSubtotal: c.minSubtotal ? Number(c.minSubtotal) : null,
            maxDiscount: c.maxDiscount ? Number(c.maxDiscount) : null,
            startsAt: c.startsAt,
            endsAt: c.endsAt,
            usageLimit: c.usageLimit,
            perCustomerLimit: c.perCustomerLimit,
            firstOrderOnly: c.firstOrderOnly,
            appliesTo: c.appliesTo,
            targetIds: (c.targetIds as string[]) || [],
            excludeSaleItems: c.excludeSaleItems,
            stackable: c.stackable,
            isActive: c.isActive,
            isCurrentlyActive,
            redemptionsCount: c._count.redemptions,
            discountGiven,
            revenueInfluenced,
            createdAt: c.createdAt,
            updatedAt: c.updatedAt,
        };
    });

    return {
        success: true,
        data: {
            coupons: transformedCoupons,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            kpis: {
                activeCouponsCount,
                totalCouponsCount: total,
                totalRedemptions,
                totalDiscountGiven,
                totalRevenueInfluenced,
            },
        },
    };
}

/**
 * Get detailed coupon info with recent redemption audit logs.
 */
export async function getCouponById(id: string) {
    await requireAdmin();

    const coupon = await db.coupon.findUnique({
        where: { id },
        include: {
            redemptions: {
                orderBy: { createdAt: "desc" },
                take: 100,
                include: {
                    user: {
                        select: {
                            id: true,
                            email: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                    order: {
                        select: {
                            id: true,
                            orderNumber: true,
                            totalAmount: true,
                            currency: true,
                            paymentStatus: true,
                            createdAt: true,
                        },
                    },
                },
            },
            _count: {
                select: { redemptions: true },
            },
        },
    });

    if (!coupon) {
        return { success: false, error: "Coupon not found" };
    }

    return { success: true, data: coupon };
}

/**
 * Create a new coupon.
 */
export async function createCoupon(rawInput: unknown) {
    await requireAdmin();

    const parsed = CouponFormSchema.safeParse(rawInput);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation error" };
    }

    const data = parsed.data;
    const cleanCode = data.code.trim().toUpperCase();

    const existing = await db.coupon.findUnique({
        where: { code: cleanCode },
    });

    if (existing) {
        return { success: false, error: `Coupon code '${cleanCode}' already exists.` };
    }

    const created = await db.coupon.create({
        data: {
            code: cleanCode,
            description: data.description || null,
            type: data.type,
            value: new Prisma.Decimal(data.value),
            currency: data.currency || "INR",
            minSubtotal: data.minSubtotal ? new Prisma.Decimal(data.minSubtotal) : null,
            maxDiscount: data.maxDiscount ? new Prisma.Decimal(data.maxDiscount) : null,
            startsAt: new Date(data.startsAt),
            endsAt: data.endsAt ? new Date(data.endsAt) : null,
            usageLimit: data.usageLimit || null,
            perCustomerLimit: data.perCustomerLimit || null,
            firstOrderOnly: data.firstOrderOnly,
            appliesTo: data.appliesTo,
            targetIds: data.targetIds && data.targetIds.length > 0 ? data.targetIds : Prisma.JsonNull,
            excludeSaleItems: data.excludeSaleItems,
            stackable: data.stackable,
            isActive: data.isActive,
        },
    });

    revalidatePath("/admin/marketing/coupons");
    return { success: true, data: created, message: `Coupon '${cleanCode}' created successfully.` };
}

/**
 * Update an existing coupon.
 */
export async function updateCoupon(id: string, rawInput: unknown) {
    await requireAdmin();

    const parsed = CouponFormSchema.safeParse(rawInput);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation error" };
    }

    const data = parsed.data;
    const cleanCode = data.code.trim().toUpperCase();

    const existing = await db.coupon.findUnique({
        where: { id },
    });

    if (!existing) {
        return { success: false, error: "Coupon not found" };
    }

    // Check code uniqueness if code changed
    if (existing.code !== cleanCode) {
        const conflict = await db.coupon.findUnique({
            where: { code: cleanCode },
        });
        if (conflict) {
            return { success: false, error: `Coupon code '${cleanCode}' already exists.` };
        }
    }

    const updated = await db.coupon.update({
        where: { id },
        data: {
            code: cleanCode,
            description: data.description || null,
            type: data.type,
            value: new Prisma.Decimal(data.value),
            currency: data.currency || "INR",
            minSubtotal: data.minSubtotal ? new Prisma.Decimal(data.minSubtotal) : null,
            maxDiscount: data.maxDiscount ? new Prisma.Decimal(data.maxDiscount) : null,
            startsAt: new Date(data.startsAt),
            endsAt: data.endsAt ? new Date(data.endsAt) : null,
            usageLimit: data.usageLimit || null,
            perCustomerLimit: data.perCustomerLimit || null,
            firstOrderOnly: data.firstOrderOnly,
            appliesTo: data.appliesTo,
            targetIds: data.targetIds && data.targetIds.length > 0 ? data.targetIds : Prisma.JsonNull,
            excludeSaleItems: data.excludeSaleItems,
            stackable: data.stackable,
            isActive: data.isActive,
        },
    });

    revalidatePath("/admin/marketing/coupons");
    return { success: true, data: updated, message: `Coupon '${cleanCode}' updated successfully.` };
}

/**
 * Duplicate an existing coupon with a new unique code.
 */
export async function duplicateCoupon(id: string) {
    await requireAdmin();

    const source = await db.coupon.findUnique({ where: { id } });
    if (!source) {
        return { success: false, error: "Source coupon not found" };
    }

    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    let newCode = `${source.code}_COPY_${randomSuffix}`;

    // Ensure uniqueness
    let attempts = 0;
    while (await db.coupon.findUnique({ where: { code: newCode } })) {
        attempts++;
        newCode = `${source.code}_COPY_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        if (attempts > 5) break;
    }

    const duplicated = await db.coupon.create({
        data: {
            code: newCode,
            description: source.description ? `${source.description} (Copy)` : null,
            type: source.type,
            value: source.value,
            currency: source.currency,
            minSubtotal: source.minSubtotal,
            maxDiscount: source.maxDiscount,
            startsAt: new Date(),
            endsAt: source.endsAt,
            usageLimit: source.usageLimit,
            perCustomerLimit: source.perCustomerLimit,
            firstOrderOnly: source.firstOrderOnly,
            appliesTo: source.appliesTo,
            targetIds: source.targetIds ?? Prisma.JsonNull,
            excludeSaleItems: source.excludeSaleItems,
            stackable: source.stackable,
            isActive: false, // Default duplicated coupon to draft/inactive
        },
    });

    revalidatePath("/admin/marketing/coupons");
    return { success: true, data: duplicated, message: `Duplicated as '${newCode}' (draft).` };
}

/**
 * Toggle active state for a coupon.
 */
export async function toggleCouponActive(id: string, isActive: boolean) {
    await requireAdmin();

    const updated = await db.coupon.update({
        where: { id },
        data: { isActive },
        select: { id: true, code: true, isActive: true },
    });

    revalidatePath("/admin/marketing/coupons");
    return {
        success: true,
        message: `Coupon '${updated.code}' is now ${isActive ? "Active" : "Inactive"}.`,
    };
}

/**
 * Delete a coupon and its redemptions.
 */
export async function deleteCoupon(id: string) {
    await requireAdmin();

    const deleted = await db.coupon.delete({
        where: { id },
        select: { code: true },
    });

    revalidatePath("/admin/marketing/coupons");
    return { success: true, message: `Coupon '${deleted.code}' deleted successfully.` };
}

/**
 * Bulk generate unique single-use or multi-use coupons.
 */
export async function bulkGenerateCoupons(rawInput: unknown) {
    await requireAdmin();

    const parsed = BulkGenerateCouponsSchema.safeParse(rawInput);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation error" };
    }

    const { prefix, count, codeLength, template } = parsed.data;
    const cleanPrefix = prefix.trim().toUpperCase();

    const generatedCodes = new Set<string>();
    const characters = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // No confusing 0/O, 1/I

    const generateRandomStr = (len: number) => {
        let str = "";
        for (let i = 0; i < len; i++) {
            str += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        return str;
    };

    while (generatedCodes.size < count) {
        const randomPart = generateRandomStr(codeLength);
        const code = cleanPrefix ? `${cleanPrefix}-${randomPart}` : randomPart;
        generatedCodes.add(code);
    }

    const codesArray = Array.from(generatedCodes);

    // Filter out any that already exist in DB
    const existing = await db.coupon.findMany({
        where: { code: { in: codesArray } },
        select: { code: true },
    });

    const existingSet = new Set(existing.map((e) => e.code));
    const uniqueCodes = codesArray.filter((c) => !existingSet.has(c));

    const recordsToCreate = uniqueCodes.map((code) => ({
        code,
        description: template.description || null,
        type: template.type,
        value: new Prisma.Decimal(template.value),
        currency: template.currency || "INR",
        minSubtotal: template.minSubtotal ? new Prisma.Decimal(template.minSubtotal) : null,
        maxDiscount: template.maxDiscount ? new Prisma.Decimal(template.maxDiscount) : null,
        startsAt: new Date(template.startsAt),
        endsAt: template.endsAt ? new Date(template.endsAt) : null,
        usageLimit: template.usageLimit || null,
        perCustomerLimit: template.perCustomerLimit || null,
        firstOrderOnly: template.firstOrderOnly,
        appliesTo: template.appliesTo,
        targetIds: template.targetIds && template.targetIds.length > 0 ? template.targetIds : Prisma.JsonNull,
        excludeSaleItems: template.excludeSaleItems,
        stackable: template.stackable,
        isActive: template.isActive,
    }));

    await db.coupon.createMany({
        data: recordsToCreate,
        skipDuplicates: true,
    });

    revalidatePath("/admin/marketing/coupons");
    return {
        success: true,
        message: `Successfully generated ${recordsToCreate.length} unique coupons.`,
        data: { createdCount: recordsToCreate.length },
    };
}

/**
 * Export all coupons to CSV format.
 */
export async function exportCouponsCsv() {
    await requireAdmin();

    const coupons = await db.coupon.findMany({
        include: {
            _count: { select: { redemptions: true } },
            redemptions: {
                select: {
                    amount: true,
                    order: { select: { totalAmount: true } },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    const headers = [
        "Code",
        "Type",
        "Value",
        "Currency",
        "Active",
        "Min Subtotal",
        "Max Discount",
        "Usage Limit",
        "Redemptions Count",
        "Total Discount Given",
        "Revenue Influenced",
        "First Order Only",
        "Starts At",
        "Ends At",
        "Created At",
    ];

    const rows = coupons.map((c) => {
        let totalDiscount = 0;
        let revenueInfluenced = 0;
        for (const r of c.redemptions) {
            totalDiscount += Number(r.amount);
            if (r.order) revenueInfluenced += Number(r.order.totalAmount);
        }

        return [
            `"${c.code}"`,
            `"${c.type}"`,
            c.value.toString(),
            `"${c.currency || "INR"}"`,
            c.isActive ? "Yes" : "No",
            c.minSubtotal ? c.minSubtotal.toString() : "",
            c.maxDiscount ? c.maxDiscount.toString() : "",
            c.usageLimit !== null ? c.usageLimit.toString() : "Unlimited",
            c._count.redemptions.toString(),
            totalDiscount.toFixed(2),
            revenueInfluenced.toFixed(2),
            c.firstOrderOnly ? "Yes" : "No",
            `"${c.startsAt.toISOString().split("T")[0]}"`,
            c.endsAt ? `"${c.endsAt.toISOString().split("T")[0]}"` : "Never",
            `"${c.createdAt.toISOString().split("T")[0]}"`,
        ].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    return { success: true, csv: csvContent, filename: `coupons-export-${new Date().toISOString().split("T")[0]}.csv` };
}

// ============================================================================
// PUBLIC STOREFRONT VALIDATION ACTION
// ============================================================================

export async function validateStorefrontCoupon(params: {
    code: string;
    lines: PricingEngineLineItem[];
    currency?: string;
    destinationCountry?: string;
}) {
    const cleanCode = (params.code || "").trim().toUpperCase();
    if (!cleanCode) {
        return { success: false, error: "Please enter a valid coupon code." };
    }

    const session = await getCurrentSession();
    const customer = session?.userId
        ? { id: session.userId }
        : null;

    const ip = await getClientIpAsync();
    const rateKey = customer?.id ? `coupon_val_user_${customer.id}` : `coupon_val_ip_${ip}`;
    const rateLimit = await checkRateLimit(rateKey, { maxRequests: 15, windowSeconds: 60 });
    if (!rateLimit.success) {
        return { success: false, error: `Too many coupon attempts. Please wait ${rateLimit.resetSeconds || 60} seconds.` };
    }

    try {
        let targetCoupon = await db.coupon.findFirst({
            where: { code: cleanCode },
            include: {
                _count: { select: { redemptions: true } },
                referralCode: {
                    include: { referrer: true },
                },
            },
        });

        let customerRedemptionsCount = 0;
        if (targetCoupon) {
            if (customer?.id) {
                customerRedemptionsCount = await db.couponRedemption.count({
                    where: { couponId: targetCoupon.id, userId: customer.id },
                });
            }
        } else {
            // Also accept promotional offer title or slug as a valid promo code
            const now = new Date();
            const matchingOffer = await (db.offer as any).findFirst({
                where: {
                    isActive: true,
                    validFrom: { lte: now },
                    validUntil: { gte: now },
                    OR: [
                        { slug: cleanCode.toLowerCase() },
                        { title: cleanCode },
                        { slug: cleanCode.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() },
                    ],
                },
            });

            if (matchingOffer) {
                const offerObj = matchingOffer as any;
                targetCoupon = {
                    id: offerObj.id,
                    code: offerObj.title || cleanCode,
                    description: offerObj.description,
                    type: offerObj.discountType === "PERCENTAGE" ? "PERCENT" : "FIXED",
                    value: offerObj.discountValue,
                    currency: "INR",
                    minSubtotal: offerObj.minSubtotal,
                    maxDiscount: null,
                    startsAt: offerObj.validFrom,
                    endsAt: offerObj.validUntil,
                    usageLimit: null,
                    perCustomerLimit: null,
                    firstOrderOnly: false,
                    appliesTo: "ALL",
                    targetIds: offerObj.productIds,
                    excludeSaleItems: false,
                    stackable: offerObj.stackable,
                    isActive: offerObj.isActive,
                    _count: { redemptions: 0 },
                } as any;
            }
        }

        if (!targetCoupon) {
            return {
                success: false,
                error: "Invalid or expired coupon code.",
            };
        }

        // Referral specific anti-fraud and eligibility checks
        if ((targetCoupon as any).isReferral && (targetCoupon as any).referralCode) {
            const ref = (targetCoupon as any).referralCode.referrer;
            if (session?.userId && ref.userId && session.userId === ref.userId) {
                return { success: false, error: "You cannot use your own referral promo code." };
            }
            const rules = ((targetCoupon as any).referralCode.rules as any) || {};
            const excludeCustom = rules.excludeCustomRugs !== false;
            if (excludeCustom && params.lines.length > 0) {
                const hasOnlyCustom = params.lines.every((l) => 
                    (l as any).isCustom === true || (l.title && l.title.toLowerCase().includes("bespoke"))
                );
                if (hasOnlyCustom) {
                    return { success: false, error: "Referral promo codes are not valid on custom or bespoke rugs." };
                }
            }
        }

        let previousOrderCount = 0;
        if (customer?.id) {
            previousOrderCount = await db.order.count({
                where: {
                    userId: customer.id,
                    paymentStatus: { in: ["PAID", "AUTHORIZED", "PARTIALLY_REFUNDED"] },
                },
            });
        }

        const pricingResult = calculatePricingPure(
            {
                lines: params.lines,
                destinationCountry: params.destinationCountry || "IN",
                currency: params.currency || "INR",
                couponCode: cleanCode,
                customer,
            },
            {
                coupon: {
                    id: targetCoupon.id,
                    code: targetCoupon.code,
                    type: targetCoupon.type as "PERCENT" | "FIXED" | "FREE_SHIPPING",
                    value: targetCoupon.value,
                    currency: targetCoupon.currency,
                    minSubtotal: targetCoupon.minSubtotal,
                    maxDiscount: targetCoupon.maxDiscount,
                    startsAt: targetCoupon.startsAt,
                    endsAt: targetCoupon.endsAt,
                    usageLimit: targetCoupon.usageLimit,
                    perCustomerLimit: targetCoupon.perCustomerLimit,
                    firstOrderOnly: targetCoupon.firstOrderOnly,
                    appliesTo: targetCoupon.appliesTo as "ALL" | "PRODUCTS" | "COLLECTIONS" | "CATEGORIES",
                    targetIds: targetCoupon.targetIds,
                    excludeSaleItems: targetCoupon.excludeSaleItems,
                    stackable: targetCoupon.stackable,
                    isActive: targetCoupon.isActive,
                    redemptionsCount: targetCoupon._count.redemptions,
                    customerRedemptionsCount,
                },
                previousOrderCount,
                now: new Date(),
            }
        );

        if (!pricingResult.coupon?.isValid) {
            return {
                success: false,
                error: pricingResult.coupon?.rejectionReason || "Coupon cannot be applied to this cart.",
            };
        }

        return {
            success: true,
            data: {
                code: cleanCode,
                couponId: targetCoupon.id,
                type: targetCoupon.type,
                discountAmount: Number(pricingResult.coupon.discountAmount),
                freeShipping: pricingResult.coupon.freeShipping,
                savingsFormatted: pricingResult.breakdown.discountTotalFormatted,
                newTotalFormatted: pricingResult.breakdown.totalFormatted,
            },
            message: `Coupon '${cleanCode}' applied successfully!`,
        };
    } catch (err) {
        console.error("Storefront coupon error:", err);
        return { success: false, error: "Failed to apply coupon. Please try again." };
    }
}
