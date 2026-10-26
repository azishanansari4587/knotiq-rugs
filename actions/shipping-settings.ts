"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";

const orm = db as any;

export interface SerializedShippingRate {
    id: string;
    zoneId: string;
    name: string;
    type: "FLAT" | "QUOTE" | "WEIGHT" | "SUBTOTAL";
    minValue: number | null;
    maxValue: number | null;
    price: number;
    currency: string;
    freeOver: number | null;
    etaMinDays: number | null;
    etaMaxDays: number | null;
    insuranceText: string | null;
    description: string | null;
    requiresQuote: boolean;
    sortOrder: number;
    createdAt: string;
    updatedAt: string;
}

export interface SerializedShippingZone {
    id: string;
    name: string;
    countries: string[];
    isActive: boolean;
    rates: SerializedShippingRate[];
    createdAt: string;
    updatedAt: string;
}

const ShippingZoneSchema = z.object({
    name: z.string().min(2, "Zone name must be at least 2 characters"),
    countries: z.array(z.string().min(2).max(2).toUpperCase()).min(1, "Select at least one country"),
    isActive: z.boolean().default(true),
});

const ShippingRateSchema = z.object({
    zoneId: z.string().uuid(),
    name: z.string().min(2, "Rate name must be at least 2 characters"),
    type: z.enum(["FLAT", "QUOTE", "WEIGHT", "SUBTOTAL"]).default("FLAT"),
    price: z.number().min(0, "Price cannot be negative").default(0),
    currency: z.string().default("INR"),
    freeOver: z.number().min(0).nullable().optional(),
    etaMinDays: z.number().int().min(1).nullable().optional(),
    etaMaxDays: z.number().int().min(1).nullable().optional(),
    insuranceText: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    requiresQuote: z.boolean().default(false),
    sortOrder: z.number().int().default(0),
});

/**
 * Fetch all shipping zones with rates for admin management
 */
export async function getShippingZonesAdmin(): Promise<{
    success: boolean;
    zones: SerializedShippingZone[];
    error?: string;
}> {
    try {
        await requireAdmin();

        const zones = await orm.shippingZone.findMany({
            include: {
                rates: {
                    orderBy: { sortOrder: "asc" },
                },
            },
            orderBy: { createdAt: "asc" },
        });

        const serialized: SerializedShippingZone[] = zones.map((z: any) => ({
            id: z.id,
            name: z.name,
            countries: Array.isArray(z.countries)
                ? (z.countries as string[])
                : JSON.parse(String(z.countries || "[]")),
            isActive: z.isActive,
            rates: z.rates.map((r: any) => ({
                id: r.id,
                zoneId: r.zoneId,
                name: r.name,
                type: r.type as "FLAT" | "QUOTE" | "WEIGHT" | "SUBTOTAL",
                minValue: r.minValue ? Number(r.minValue) : null,
                maxValue: r.maxValue ? Number(r.maxValue) : null,
                price: Number(r.price),
                currency: r.currency,
                freeOver: r.freeOver ? Number(r.freeOver) : null,
                etaMinDays: r.etaMinDays,
                etaMaxDays: r.etaMaxDays,
                insuranceText: r.insuranceText,
                description: r.description,
                requiresQuote: r.requiresQuote,
                sortOrder: r.sortOrder,
                createdAt: r.createdAt.toISOString(),
                updatedAt: r.updatedAt.toISOString(),
            })),
            createdAt: z.createdAt.toISOString(),
            updatedAt: z.updatedAt.toISOString(),
        }));

        return { success: true, zones: serialized };
    } catch (err: unknown) {
        console.error("Failed to load shipping zones:", err);
        return { success: false, zones: [], error: err instanceof Error ? err.message : "Failed to load shipping zones" };
    }
}

/**
 * Create a new Shipping Zone
 */
export async function createShippingZone(data: {
    name: string;
    countries: string[];
    isActive?: boolean;
}): Promise<{ success: boolean; zone?: SerializedShippingZone; error?: string }> {
    try {
        await requireAdmin();
        const validated = ShippingZoneSchema.parse(data);

        const created = await orm.shippingZone.create({
            data: {
                name: validated.name,
                countries: validated.countries,
                isActive: validated.isActive,
            },
            include: { rates: true },
        });

        revalidatePath("/admin/settings/shipping");
        revalidatePath("/checkout");

        return {
            success: true,
            zone: {
                id: created.id,
                name: created.name,
                countries: created.countries as string[],
                isActive: created.isActive,
                rates: [],
                createdAt: created.createdAt.toISOString(),
                updatedAt: created.updatedAt.toISOString(),
            },
        };
    } catch (err: unknown) {
        console.error("Failed to create shipping zone:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to create shipping zone" };
    }
}

/**
 * Update an existing Shipping Zone
 */
export async function updateShippingZone(
    id: string,
    data: { name?: string; countries?: string[]; isActive?: boolean }
): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();

        await orm.shippingZone.update({
            where: { id },
            data: {
                ...(data.name ? { name: data.name } : {}),
                ...(data.countries ? { countries: data.countries } : {}),
                ...(typeof data.isActive === "boolean" ? { isActive: data.isActive } : {}),
            },
        });

        revalidatePath("/admin/settings/shipping");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to update shipping zone:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to update shipping zone" };
    }
}

/**
 * Delete a Shipping Zone
 */
export async function deleteShippingZone(id: string): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();

        await orm.shippingZone.delete({
            where: { id },
        });

        revalidatePath("/admin/settings/shipping");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to delete shipping zone:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to delete shipping zone" };
    }
}

/**
 * Create a new Shipping Rate under a Zone
 */
export async function createShippingRate(data: {
    zoneId: string;
    name: string;
    type?: "FLAT" | "QUOTE" | "WEIGHT" | "SUBTOTAL";
    price: number;
    currency?: string;
    freeOver?: number | null;
    etaMinDays?: number | null;
    etaMaxDays?: number | null;
    insuranceText?: string | null;
    description?: string | null;
    requiresQuote?: boolean;
    sortOrder?: number;
}): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();
        const validated = ShippingRateSchema.parse(data);

        await orm.shippingRate.create({
            data: {
                zoneId: validated.zoneId,
                name: validated.name,
                type: validated.type,
                price: new Prisma.Decimal(validated.price),
                currency: validated.currency,
                freeOver: validated.freeOver != null ? new Prisma.Decimal(validated.freeOver) : null,
                etaMinDays: validated.etaMinDays,
                etaMaxDays: validated.etaMaxDays,
                insuranceText: validated.insuranceText || null,
                description: validated.description || null,
                requiresQuote: validated.requiresQuote,
                sortOrder: validated.sortOrder,
            },
        });

        revalidatePath("/admin/settings/shipping");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to create shipping rate:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to create shipping rate" };
    }
}

/**
 * Update an existing Shipping Rate
 */
export async function updateShippingRate(
    id: string,
    data: {
        name?: string;
        type?: "FLAT" | "QUOTE" | "WEIGHT" | "SUBTOTAL";
        price?: number;
        currency?: string;
        freeOver?: number | null;
        etaMinDays?: number | null;
        etaMaxDays?: number | null;
        insuranceText?: string | null;
        description?: string | null;
        requiresQuote?: boolean;
        sortOrder?: number;
    }
): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();

        await orm.shippingRate.update({
            where: { id },
            data: {
                ...(data.name ? { name: data.name } : {}),
                ...(data.type ? { type: data.type } : {}),
                ...(typeof data.price === "number" ? { price: new Prisma.Decimal(data.price) } : {}),
                ...(data.currency ? { currency: data.currency } : {}),
                ...(data.freeOver !== undefined
                    ? { freeOver: data.freeOver != null ? new Prisma.Decimal(data.freeOver) : null }
                    : {}),
                ...(data.etaMinDays !== undefined ? { etaMinDays: data.etaMinDays } : {}),
                ...(data.etaMaxDays !== undefined ? { etaMaxDays: data.etaMaxDays } : {}),
                ...(data.insuranceText !== undefined ? { insuranceText: data.insuranceText } : {}),
                ...(data.description !== undefined ? { description: data.description } : {}),
                ...(typeof data.requiresQuote === "boolean" ? { requiresQuote: data.requiresQuote } : {}),
                ...(typeof data.sortOrder === "number" ? { sortOrder: data.sortOrder } : {}),
            },
        });

        revalidatePath("/admin/settings/shipping");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to update shipping rate:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to update shipping rate" };
    }
}

/**
 * Delete a Shipping Rate
 */
export async function deleteShippingRate(id: string): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();

        await orm.shippingRate.delete({
            where: { id },
        });

        revalidatePath("/admin/settings/shipping");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to delete shipping rate:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to delete shipping rate" };
    }
}

/**
 * Seed baseline shipping zones and rates if none exist
 */
export async function seedDefaultShippingZones(): Promise<{ success: boolean; count: number; error?: string }> {
    try {
        await requireAdmin();

        const count = await orm.shippingZone.count();
        if (count > 0) {
            return { success: true, count };
        }

        // 1. Domestic India Zone
        await orm.shippingZone.create({
            data: {
                name: "Domestic (India)",
                countries: ["IN"],
                isActive: true,
                rates: {
                    create: [
                        {
                            name: "Domestic Standard Courier",
                            type: "FLAT",
                            price: new Prisma.Decimal(2500),
                            currency: "INR",
                            freeOver: new Prisma.Decimal(50000), // Free over ₹50,000
                            etaMinDays: 4,
                            etaMaxDays: 7,
                            insuranceText: "Complimentary all-risk door-to-door transit insurance included",
                            description: "Insured surface/air courier with tracking and delivery confirmation",
                            sortOrder: 1,
                        },
                        {
                            name: "White Glove In-Home Placement",
                            type: "FLAT",
                            price: new Prisma.Decimal(6500),
                            currency: "INR",
                            freeOver: new Prisma.Decimal(150000), // Free over ₹1.5L
                            etaMinDays: 5,
                            etaMaxDays: 10,
                            insuranceText: "Full transit and handling coverage during uncrating and placement",
                            description: "Professional unrolling, underlayment placement, and packaging disposal",
                            sortOrder: 2,
                        },
                        {
                            name: "Bespoke / Oversized Rug Special Freight",
                            type: "QUOTE",
                            price: new Prisma.Decimal(0),
                            currency: "INR",
                            requiresQuote: true,
                            etaMinDays: 10,
                            etaMaxDays: 21,
                            insuranceText: "Specialized crating & high-value artwork transit underwriting",
                            description: "Custom wooden crating and dedicated logistics coordination for rugs > 12x15 ft",
                            sortOrder: 3,
                        },
                    ],
                },
            },
        });

        // 2. North America (USA & Canada)
        await orm.shippingZone.create({
            data: {
                name: "North America (USA & Canada)",
                countries: ["US", "CA"],
                isActive: true,
                rates: {
                    create: [
                        {
                            name: "International Express Air Courier (DAP)",
                            type: "FLAT",
                            price: new Prisma.Decimal(5500), // ~$65
                            currency: "INR",
                            freeOver: new Prisma.Decimal(125000), // ~$1,500
                            etaMinDays: 5,
                            etaMaxDays: 9,
                            insuranceText: "Complimentary door-to-door insured air express transit",
                            description: "DHL / FedEx Priority Air Express directly from Bhadohi master weavers to your door",
                            sortOrder: 1,
                        },
                        {
                            name: "Oversized Rug Air Cargo Quote",
                            type: "QUOTE",
                            price: new Prisma.Decimal(0),
                            currency: "INR",
                            requiresQuote: true,
                            etaMinDays: 10,
                            etaMaxDays: 18,
                            insuranceText: "Comprehensive Lloyd's cargo insurance for oversized export crates",
                            description: "Commercial freight booking for palace-sized and mansion rugs",
                            sortOrder: 2,
                        },
                    ],
                },
            },
        });

        // 3. Europe & United Kingdom
        await orm.shippingZone.create({
            data: {
                name: "Europe & United Kingdom",
                countries: ["GB", "DE", "FR", "IT", "ES", "NL", "CH", "SE", "BE", "AT", "DK", "NO", "IE"],
                isActive: true,
                rates: {
                    create: [
                        {
                            name: "Priority Air Express (DAP)",
                            type: "FLAT",
                            price: new Prisma.Decimal(6000), // ~€68
                            currency: "INR",
                            freeOver: new Prisma.Decimal(135000), // ~€1,500
                            etaMinDays: 6,
                            etaMaxDays: 11,
                            insuranceText: "Full transit insurance included against transit damage or loss",
                            description: "Express courier with European customs clearance coordination (DAP terms)",
                            sortOrder: 1,
                        },
                    ],
                },
            },
        });

        // 4. Middle East & GCC
        await orm.shippingZone.create({
            data: {
                name: "Middle East & GCC",
                countries: ["AE", "SA", "QA", "KW", "OM", "BH"],
                isActive: true,
                rates: {
                    create: [
                        {
                            name: "GCC Express Courier (DAP)",
                            type: "FLAT",
                            price: new Prisma.Decimal(4500), // ~AED 200
                            currency: "INR",
                            freeOver: new Prisma.Decimal(110000), // ~AED 5,000
                            etaMinDays: 4,
                            etaMaxDays: 7,
                            insuranceText: "Door-to-door transit insurance included",
                            description: "Direct air express via Dubai hub to all GCC destinations",
                            sortOrder: 1,
                        },
                    ],
                },
            },
        });

        revalidatePath("/admin/settings/shipping");
        revalidatePath("/checkout");

        return { success: true, count: 4 };
    } catch (err: unknown) {
        console.error("Failed to seed default shipping zones:", err);
        return { success: false, count: 0, error: err instanceof Error ? err.message : "Failed to seed shipping zones" };
    }
}
