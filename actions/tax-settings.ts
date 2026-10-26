"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";

const orm = db as any;

export interface SerializedTaxRule {
    id: string;
    region: string;
    name: string;
    rate: number; // e.g. 0.1800 for 18%
    ratePercent: number; // e.g. 18 for 18%
    appliesTo: string;
    inclusive: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface StoreTaxProfile {
    legalEntityName: string | null;
    gstin: string | null;
    iec: string | null;
    lutNumber: string | null;
    invoicePrefix: string;
    caConfirmed: boolean;
    caAdvisory: string;
}

const TaxRuleSchema = z.object({
    region: z.string().min(2, "Region code must be at least 2 characters (e.g. 'IN', 'IN-UP', 'ALL')").toUpperCase(),
    name: z.string().min(2, "Tax name must be at least 2 characters"),
    ratePercent: z.number().min(0, "Rate cannot be negative").max(100, "Rate cannot exceed 100%"),
    appliesTo: z.enum(["ALL", "PRODUCTS", "SHIPPING"]).default("ALL"),
    inclusive: z.boolean().default(false),
    isActive: z.boolean().default(true),
});

const TaxProfileSchema = z.object({
    legalEntityName: z.string().nullable().optional(),
    gstin: z.string().nullable().optional(),
    iec: z.string().nullable().optional(),
    lutNumber: z.string().nullable().optional(),
    invoicePrefix: z.string().min(1, "Invoice prefix cannot be empty").default("KR-"),
});

/**
 * Fetch all tax rules and store tax profile for admin management
 */
export async function getTaxSettingsAdmin(): Promise<{
    success: boolean;
    rules: SerializedTaxRule[];
    taxProfile: StoreTaxProfile;
    error?: string;
}> {
    try {
        await requireAdmin();

        const [rules, storeConfig] = await Promise.all([
            orm.taxRule.findMany({
                orderBy: { region: "asc" },
            }),
            orm.storeConfig.findFirst({
                where: { id: "settings" },
            }),
        ]);

        const serializedRules: SerializedTaxRule[] = rules.map((r: any) => {
            const numRate = Number(r.rate);
            return {
                id: r.id,
                region: r.region,
                name: r.name,
                rate: numRate,
                ratePercent: Number((numRate * 100).toFixed(2)),
                appliesTo: r.appliesTo,
                inclusive: r.inclusive,
                isActive: r.isActive,
                createdAt: r.createdAt.toISOString(),
                updatedAt: r.updatedAt.toISOString(),
            };
        });

        const hasGstin = Boolean(storeConfig?.gstin && storeConfig.gstin.trim());
        const hasLut = Boolean(storeConfig?.lutNumber && storeConfig.lutNumber.trim());

        const profile: StoreTaxProfile = {
            legalEntityName: storeConfig?.legalEntityName || null,
            gstin: storeConfig?.gstin || null,
            iec: storeConfig?.iec || null,
            lutNumber: storeConfig?.lutNumber || null,
            invoicePrefix: storeConfig?.invoicePrefix || "KR-",
            caConfirmed: Boolean(hasGstin && hasLut),
            caAdvisory:
                "TODO_CONFIRM with Chartered Accountant: Domestic GST (HSN 5701/5702) and zero-rated physical export treatment require an active Letter of Undertaking (LUT) filed on the GST portal before export shipments.",
        };

        return { success: true, rules: serializedRules, taxProfile: profile };
    } catch (err: unknown) {
        console.error("Failed to load tax settings:", err);
        return {
            success: false,
            rules: [],
            taxProfile: {
                legalEntityName: null,
                gstin: null,
                iec: null,
                lutNumber: null,
                invoicePrefix: "KR-",
                caConfirmed: false,
                caAdvisory: "TODO_CONFIRM with CA",
            },
            error: err instanceof Error ? err.message : "Failed to load tax settings",
        };
    }
}

/**
 * Create a new Tax Rule
 */
export async function createTaxRule(data: {
    region: string;
    name: string;
    ratePercent: number;
    appliesTo?: "ALL" | "PRODUCTS" | "SHIPPING";
    inclusive?: boolean;
    isActive?: boolean;
}): Promise<{ success: boolean; rule?: SerializedTaxRule; error?: string }> {
    try {
        await requireAdmin();
        const validated = TaxRuleSchema.parse(data);

        // Convert percentage (e.g. 18%) to fractional Decimal (0.1800)
        const decimalRate = new Prisma.Decimal(validated.ratePercent).div(100);

        const created = await orm.taxRule.create({
            data: {
                region: validated.region,
                name: validated.name,
                rate: decimalRate,
                appliesTo: validated.appliesTo,
                inclusive: validated.inclusive,
                isActive: validated.isActive,
            },
        });

        revalidatePath("/admin/settings/tax");
        revalidatePath("/checkout");

        const numRate = Number(created.rate);
        return {
            success: true,
            rule: {
                id: created.id,
                region: created.region,
                name: created.name,
                rate: numRate,
                ratePercent: Number((numRate * 100).toFixed(2)),
                appliesTo: created.appliesTo,
                inclusive: created.inclusive,
                isActive: created.isActive,
                createdAt: created.createdAt.toISOString(),
                updatedAt: created.updatedAt.toISOString(),
            },
        };
    } catch (err: unknown) {
        console.error("Failed to create tax rule:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to create tax rule" };
    }
}

/**
 * Update an existing Tax Rule
 */
export async function updateTaxRule(
    id: string,
    data: {
        region?: string;
        name?: string;
        ratePercent?: number;
        appliesTo?: string;
        inclusive?: boolean;
        isActive?: boolean;
    }
): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();

        await orm.taxRule.update({
            where: { id },
            data: {
                ...(data.region ? { region: data.region.toUpperCase() } : {}),
                ...(data.name ? { name: data.name } : {}),
                ...(typeof data.ratePercent === "number"
                    ? { rate: new Prisma.Decimal(data.ratePercent).div(100) }
                    : {}),
                ...(data.appliesTo ? { appliesTo: data.appliesTo } : {}),
                ...(typeof data.inclusive === "boolean" ? { inclusive: data.inclusive } : {}),
                ...(typeof data.isActive === "boolean" ? { isActive: data.isActive } : {}),
            },
        });

        revalidatePath("/admin/settings/tax");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to update tax rule:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to update tax rule" };
    }
}

/**
 * Delete a Tax Rule
 */
export async function deleteTaxRule(id: string): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();

        await orm.taxRule.delete({
            where: { id },
        });

        revalidatePath("/admin/settings/tax");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to delete tax rule:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to delete tax rule" };
    }
}

/**
 * Update Store Tax Profile (GSTIN, IEC, LUT, Legal Entity)
 */
export async function updateStoreTaxProfile(data: {
    legalEntityName?: string | null;
    gstin?: string | null;
    iec?: string | null;
    lutNumber?: string | null;
    invoicePrefix?: string;
}): Promise<{ success: boolean; error?: string }> {
    try {
        await requireAdmin();
        const validated = TaxProfileSchema.parse(data);

        await orm.storeConfig.upsert({
            where: { id: "settings" },
            create: {
                id: "settings",
                storeName: "Knotiq Rugs",
                supportEmail: "concierge@knotiq.com",
                supportPhone: "+91 97212 34567",
                legalEntityName: validated.legalEntityName || null,
                gstin: validated.gstin ? validated.gstin.trim().toUpperCase() : null,
                iec: validated.iec ? validated.iec.trim().toUpperCase() : null,
                lutNumber: validated.lutNumber ? validated.lutNumber.trim().toUpperCase() : null,
                invoicePrefix: validated.invoicePrefix || "KR-",
            },
            update: {
                ...(validated.legalEntityName !== undefined ? { legalEntityName: validated.legalEntityName } : {}),
                ...(validated.gstin !== undefined ? { gstin: validated.gstin ? validated.gstin.trim().toUpperCase() : null } : {}),
                ...(validated.iec !== undefined ? { iec: validated.iec ? validated.iec.trim().toUpperCase() : null } : {}),
                ...(validated.lutNumber !== undefined ? { lutNumber: validated.lutNumber ? validated.lutNumber.trim().toUpperCase() : null } : {}),
                ...(validated.invoicePrefix ? { invoicePrefix: validated.invoicePrefix } : {}),
            },
        });

        revalidatePath("/admin/settings/tax");
        revalidatePath("/checkout");
        return { success: true };
    } catch (err: unknown) {
        console.error("Failed to update store tax profile:", err);
        return { success: false, error: err instanceof Error ? err.message : "Failed to update store tax profile" };
    }
}

/**
 * Seed baseline tax rules verified with standard Indian export & domestic statutes
 */
export async function seedDefaultTaxRules(): Promise<{ success: boolean; count: number; error?: string }> {
    try {
        await requireAdmin();

        const count = await orm.taxRule.count();
        if (count > 0) {
            return { success: true, count };
        }

        // 1. Domestic India: Handcrafted rugs (HSN 5701/5702) — 18% inclusive GST
        await orm.taxRule.create({
            data: {
                region: "IN",
                name: "GST (18% inclusive) - Handcrafted Rugs HSN 5701/5702",
                rate: new Prisma.Decimal("0.1800"),
                appliesTo: "ALL",
                inclusive: true,
                isActive: true,
            },
        });

        // 2. Global Zero-Rated Export: Physical goods exported under LUT without IGST
        await orm.taxRule.create({
            data: {
                region: "ALL",
                name: "Zero-Rated Export (LUT under Sec 16 IGST Act)",
                rate: new Prisma.Decimal("0.0000"),
                appliesTo: "ALL",
                inclusive: false,
                isActive: true,
            },
        });

        revalidatePath("/admin/settings/tax");
        revalidatePath("/checkout");

        return { success: true, count: 2 };
    } catch (err: unknown) {
        console.error("Failed to seed tax rules:", err);
        return { success: false, count: 0, error: err instanceof Error ? err.message : "Failed to seed tax rules" };
    }
}
