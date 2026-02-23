"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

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
 * Fetch all payment settings from the database
 */
export async function getPaymentSettings() {
    try {
        const settings = await db.paymentMethod.findMany({
            orderBy: {
                provider: "asc",
            },
        });

        return {
            success: true,
            data: settings,
        };
    } catch (error) {
        console.error("Error fetching payment settings:", error);
        return {
            success: false,
            error: "Failed to fetch payment settings",
        };
    }
}

/**
 * Update or create payment method settings
 */
export async function updatePaymentSettings(data: PaymentMethodData) {
    try {
        // Validate provider
        if (!["stripe", "razorpay", "cod"].includes(data.provider)) {
            return {
                success: false,
                error: "Invalid payment provider",
            };
        }

        // For COD, credentials are not required
        if (data.provider !== "cod" && data.isEnabled) {
            // Validate that credentials are provided when enabling non-COD providers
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
                credentials: data.credentials || {},
            },
            create: {
                provider: data.provider,
                isEnabled: data.isEnabled,
                isTestMode: data.isTestMode,
                credentials: data.credentials || {},
            },
        });

        // Revalidate the payment settings page
        revalidatePath("/admin/settings/payment");

        return {
            success: true,
            data: paymentMethod,
            message: `${data.provider.charAt(0).toUpperCase() + data.provider.slice(1)} settings saved successfully`,
        };
    } catch (error) {
        console.error("Error updating payment settings:", error);
        return {
            success: false,
            error: "Failed to save payment settings. Please try again.",
        };
    }
}

/**
 * Get a specific payment method by provider
 */
export async function getPaymentMethodByProvider(provider: PaymentProvider) {
    try {
        const paymentMethod = await db.paymentMethod.findUnique({
            where: {
                provider,
            },
        });

        return {
            success: true,
            data: paymentMethod,
        };
    } catch (error) {
        console.error(`Error fetching ${provider} settings:`, error);
        return {
            success: false,
            error: `Failed to fetch ${provider} settings`,
        };
    }
}
