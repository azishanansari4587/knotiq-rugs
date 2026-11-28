"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { Prisma } from "@prisma/client";

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

const OfferFormSchema = z.object({
    title: z.string().min(2, "Title must be at least 2 characters").max(200),
    slug: z
        .string()
        .min(2, "Slug must be at least 2 characters")
        .max(100)
        .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
    description: z.string().max(2000).optional().nullable(),
    discountType: z.enum(["PERCENTAGE", "FIXED"]).default("PERCENTAGE"),
    discountValue: z.number().min(0, "Discount value cannot be negative"),
    validFrom: z.string().or(z.date()),
    validUntil: z.string().or(z.date()),
    productIds: z.array(z.string()).optional().nullable(),
    collectionIds: z.array(z.string()).optional().nullable(),
    image: z.string().url().optional().nullable().or(z.literal("")),
    bannerText: z.string().max(255).optional().nullable(),
    terms: z.string().max(3000).optional().nullable(),
    isActive: z.boolean().default(true),
    autoApply: z.boolean().default(false),
    stackable: z.boolean().default(false),
    priority: z.number().int().default(0),
    minSubtotal: z.number().min(0).optional().nullable(),
});

export type OfferFormData = z.infer<typeof OfferFormSchema>;

// ============================================================================
// ADMIN ACTIONS
// ============================================================================

/**
 * Fetch all promotional offers with active filtering and KPI aggregations.
 */
export async function getAdminOffers() {
    await requireAdmin();

    const now = new Date();
    const offers = await db.offer.findMany({
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });

    let activeCount = 0;
    let autoApplyCount = 0;

    const transformedOffers = offers.map((o) => {
        const isCurrentlyActive =
            o.isActive && o.validFrom <= now && o.validUntil >= now;
        if (isCurrentlyActive) activeCount++;
        if (o.autoApply && isCurrentlyActive) autoApplyCount++;

        return {
            id: o.id,
            title: o.title,
            slug: o.slug,
            description: o.description,
            discountType: o.discountType as "PERCENTAGE" | "FIXED",
            discountValue: Number(o.discountValue),
            validFrom: o.validFrom,
            validUntil: o.validUntil,
            productIds: (o.productIds as string[]) || [],
            collectionIds: (o.collectionIds as string[]) || [],
            image: o.image,
            bannerText: o.bannerText,
            terms: o.terms,
            isActive: o.isActive,
            autoApply: o.autoApply,
            stackable: o.stackable,
            priority: o.priority,
            minSubtotal: o.minSubtotal ? Number(o.minSubtotal) : null,
            isCurrentlyActive,
            createdAt: o.createdAt,
            updatedAt: o.updatedAt,
        };
    });

    return {
        success: true,
        data: {
            offers: transformedOffers,
            kpis: {
                totalOffers: offers.length,
                activeCount,
                autoApplyCount,
            },
        },
    };
}

/**
 * Get single offer by ID for editing.
 */
export async function getOfferById(id: string) {
    await requireAdmin();

    const offer = await db.offer.findUnique({
        where: { id },
    });

    if (!offer) {
        return { success: false, error: "Offer not found" };
    }

    return { success: true, data: offer };
}

/**
 * Create a new offer.
 */
export async function createOffer(rawInput: unknown) {
    await requireAdmin();

    const parsed = OfferFormSchema.safeParse(rawInput);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation error" };
    }

    const data = parsed.data;

    const existingSlug = await db.offer.findUnique({
        where: { slug: data.slug },
    });

    if (existingSlug) {
        return { success: false, error: `Offer slug '${data.slug}' already exists.` };
    }

    const created = await db.offer.create({
        data: {
            title: data.title,
            slug: data.slug,
            description: data.description || null,
            discountType: data.discountType,
            discountValue: new Prisma.Decimal(data.discountValue),
            validFrom: new Date(data.validFrom),
            validUntil: new Date(data.validUntil),
            productIds: data.productIds && data.productIds.length > 0 ? data.productIds : Prisma.JsonNull,
            collectionIds: data.collectionIds && data.collectionIds.length > 0 ? data.collectionIds : Prisma.JsonNull,
            image: data.image || null,
            bannerText: data.bannerText || null,
            terms: data.terms || null,
            isActive: data.isActive,
            autoApply: data.autoApply,
            stackable: data.stackable,
            priority: data.priority,
            minSubtotal: data.minSubtotal ? new Prisma.Decimal(data.minSubtotal) : null,
        },
    });

    revalidatePath("/admin/marketing/offers");
    revalidatePath("/offers");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    return { success: true, data: created, message: `Offer '${data.title}' created successfully.` };
}

/**
 * Update an existing offer.
 */
export async function updateOffer(id: string, rawInput: unknown) {
    await requireAdmin();

    const parsed = OfferFormSchema.safeParse(rawInput);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation error" };
    }

    const data = parsed.data;

    const existing = await db.offer.findUnique({ where: { id } });
    if (!existing) {
        return { success: false, error: "Offer not found" };
    }

    if (existing.slug !== data.slug) {
        const conflict = await db.offer.findUnique({ where: { slug: data.slug } });
        if (conflict) {
            return { success: false, error: `Offer slug '${data.slug}' already exists.` };
        }
    }

    const updated = await db.offer.update({
        where: { id },
        data: {
            title: data.title,
            slug: data.slug,
            description: data.description || null,
            discountType: data.discountType,
            discountValue: new Prisma.Decimal(data.discountValue),
            validFrom: new Date(data.validFrom),
            validUntil: new Date(data.validUntil),
            productIds: data.productIds && data.productIds.length > 0 ? data.productIds : Prisma.JsonNull,
            collectionIds: data.collectionIds && data.collectionIds.length > 0 ? data.collectionIds : Prisma.JsonNull,
            image: data.image || null,
            bannerText: data.bannerText || null,
            terms: data.terms || null,
            isActive: data.isActive,
            autoApply: data.autoApply,
            stackable: data.stackable,
            priority: data.priority,
            minSubtotal: data.minSubtotal ? new Prisma.Decimal(data.minSubtotal) : null,
        },
    });

    revalidatePath("/admin/marketing/offers");
    revalidatePath(`/offers/${updated.slug}`);
    revalidatePath("/offers");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    return { success: true, data: updated, message: `Offer '${data.title}' updated successfully.` };
}

/**
 * Toggle active status of an offer.
 */
export async function toggleOfferActive(id: string, isActive: boolean) {
    await requireAdmin();

    const updated = await db.offer.update({
        where: { id },
        data: { isActive },
        select: { id: true, title: true, isActive: true },
    });

    revalidatePath("/admin/marketing/offers");
    revalidatePath("/offers");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    return {
        success: true,
        message: `Offer '${updated.title}' is now ${isActive ? "Active" : "Inactive"}.`,
    };
}

/**
 * Delete an offer.
 */
export async function deleteOffer(id: string) {
    await requireAdmin();

    const deleted = await db.offer.delete({
        where: { id },
        select: { title: true },
    });

    revalidatePath("/admin/marketing/offers");
    revalidatePath("/offers");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    return { success: true, message: `Offer '${deleted.title}' deleted successfully.` };
}

// ============================================================================
// PUBLIC STOREFRONT OFFER BADGE RESOLVER
// ============================================================================

export interface ProductOfferBadge {
    offerId: string;
    title: string;
    badgeText: string;
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    salePrice: number;
    originalPrice: number;
    offerUrl: string;
}

/**
 * Resolves active offers for products to render discount badges & strikethrough prices.
 */
export async function getActiveOffersForProducts(
    products: Array<{ id: string; basePrice: number; collectionId?: string | null }>
): Promise<Record<string, ProductOfferBadge>> {
    const now = new Date();

    const activeOffers = await db.offer.findMany({
        where: {
            isActive: true,
            validFrom: { lte: now },
            validUntil: { gte: now },
        },
        orderBy: { priority: "desc" },
    });

    const resultMap: Record<string, ProductOfferBadge> = {};

    for (const prod of products) {
        if (!prod.basePrice || prod.basePrice <= 0) continue;

        for (const offer of activeOffers) {
            const productIds = Array.isArray(offer.productIds) ? (offer.productIds as string[]) : null;
            const collectionIds = Array.isArray(offer.collectionIds) ? (offer.collectionIds as string[]) : null;

            const matchesProduct = !productIds || productIds.length === 0 || productIds.includes(prod.id);
            const matchesCollection = !collectionIds || collectionIds.length === 0 || (prod.collectionId && collectionIds.includes(prod.collectionId));

            if (matchesProduct && matchesCollection) {
                const discVal = Number(offer.discountValue);
                let salePrice = prod.basePrice;

                if (offer.discountType === "PERCENTAGE") {
                    salePrice = Math.max(0, Math.round(prod.basePrice * (1 - discVal / 100)));
                } else {
                    salePrice = Math.max(0, Math.round(prod.basePrice - discVal));
                }

                const badgeText = offer.discountType === "PERCENTAGE"
                    ? `${discVal}% OFF`
                    : `SAVE ₹${discVal.toLocaleString("en-IN")}`;

                resultMap[prod.id] = {
                    offerId: offer.id,
                    title: offer.title,
                    badgeText,
                    discountType: offer.discountType as "PERCENTAGE" | "FIXED",
                    discountValue: discVal,
                    salePrice,
                    originalPrice: prod.basePrice,
                    offerUrl: `/offers/${offer.slug}`,
                };

                // Apply highest priority offer only
                break;
            }
        }
    }

    return resultMap;
}
