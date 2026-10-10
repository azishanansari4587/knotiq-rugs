"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-session";

export type PaymentProvider = "stripe" | "razorpay" | "cod";

export interface PaymentCredentials {
    stripe?: {
        publishableKey?: string;
        secretKey?: string;
    };
    razorpay?: {
        keyId?: string;
        keySecret?: string;
    };
}

export interface PaymentMethodData {
    provider: PaymentProvider;
    isEnabled: boolean;
    isTestMode: boolean;
    credentials?: PaymentCredentials[keyof PaymentCredentials];
}

/**
 * Fetch all payment settings from the database (Admin only)
 */
export async function getPaymentSettings() {
    try {
        await requireAdmin();

        const settings = await db.paymentMethod.findMany({
            orderBy: {
                provider: "asc",
            },
        });

        return {
            success: true,
            data: settings,
        };
    } catch (error: any) {
        console.error("Error fetching payment settings:", error);
        return {
            success: false,
            error: error?.message || "Failed to fetch payment settings",
        };
    }
}

/**
 * Update or create payment method settings (Admin only)
 */
export async function updatePaymentSettings(data: PaymentMethodData) {
    try {
        await requireAdmin();

        // Validate provider
        if (!["stripe", "razorpay", "cod"].includes(data.provider)) {
            return {
                success: false,
                error: "Invalid payment provider",
            };
        }

        // For COD, credentials are not required
        if (data.provider !== "cod" && data.isEnabled) {
            if (!data.credentials || Object.keys(data.credentials).length === 0) {
                return {
                    success: false,
                    error: `Credentials are required to enable ${data.provider}`,
                };
            }
        }

        // Upsert the payment method
        const paymentMethod = await db.paymentMethod.upsert({
            where: {
                provider: data.provider,
            },
            update: {
                isEnabled: data.isEnabled,
                isTestMode: data.isTestMode,
                credentials: (data.credentials || {}) as any,
            },
            create: {
                provider: data.provider,
                isEnabled: data.isEnabled,
                isTestMode: data.isTestMode,
                credentials: (data.credentials || {}) as any,
            },
        });

        // Revalidate the payment settings page
        revalidatePath("/admin/settings/payment");

        return {
            success: true,
            data: paymentMethod,
            message: `${data.provider.charAt(0).toUpperCase() + data.provider.slice(1)} settings saved successfully`,
        };
    } catch (error: any) {
        console.error("Error updating payment settings:", error);
        return {
            success: false,
            error: error?.message || "Failed to save payment settings.",
        };
    }
}

/**
 * Get a specific payment method by provider (Client-safe: strips secret keys)
 */
export async function getPaymentMethodByProvider(provider: PaymentProvider) {
    try {
        const paymentMethod = await db.paymentMethod.findUnique({
            where: {
                provider,
            },
        });

        if (!paymentMethod) {
            return { success: false, error: "Payment method not found" };
        }

        // Strip secret keys before returning to client components
        const rawCreds = (paymentMethod.credentials || {}) as Record<string, string>;
        const safeCreds: Record<string, string> = {};

        if (rawCreds.publishableKey) safeCreds.publishableKey = rawCreds.publishableKey;
        if (rawCreds.keyId) safeCreds.keyId = rawCreds.keyId;

        return {
            success: true,
            data: {
                id: paymentMethod.id,
                provider: paymentMethod.provider,
                isEnabled: paymentMethod.isEnabled,
                isTestMode: paymentMethod.isTestMode,
                credentials: safeCreds,
            },
        };
    } catch (error) {
        console.error(`Error fetching ${provider} settings:`, error);
        return {
            success: false,
            error: `Failed to fetch ${provider} settings`,
        };
    }
}
