"use server";

import { z } from "zod";
import Stripe from "stripe";
import Razorpay from "razorpay";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { encryptString, decryptString, maskSecret } from "@/lib/security/crypto-vault";
import { SITE_URL } from "@/lib/seo";

export type PaymentProvider = "stripe" | "razorpay" | "paypal" | "wire" | "cod";

export interface ProviderConfig {
    displayName?: string;
    sortOrder?: number;
    allowedCountries?: string[]; // ISO-2 country codes
    allowedCurrencies?: string[]; // ISO-4217 currency codes
    minOrderAmount?: number;
    maxOrderAmount?: number;
    instructions?: string; // e.g. for wire transfer bank details or COD restrictions
}

export interface MaskedProviderData {
    provider: PaymentProvider;
    isEnabled: boolean;
    isTestMode: boolean;
    config: ProviderConfig;
    maskedCredentials: Record<string, string>;
    hasSecretKey: boolean;
    isEnvConfigured: boolean;
}

// Zod validation schemas
const UpdateProviderSchema = z.object({
    provider: z.enum(["stripe", "razorpay", "paypal", "wire", "cod"]),
    isEnabled: z.boolean(),
    isTestMode: z.boolean(),
    credentials: z.record(z.string(), z.string().optional()).optional(),
    config: z.object({
        displayName: z.string().optional(),
        sortOrder: z.number().optional(),
        allowedCountries: z.array(z.string()).optional(),
        allowedCurrencies: z.array(z.string()).optional(),
        minOrderAmount: z.number().optional(),
        maxOrderAmount: z.number().optional(),
        instructions: z.string().optional(),
    }).optional(),
});

const UpdateCheckoutRulesSchema = z.object({
    guestCheckoutEnabled: z.boolean(),
    depositPercentCustom: z.number().min(0).max(100).nullable().optional(),
    invoicePrefix: z.string().max(20).optional(),
    legalEntityName: z.string().max(255).nullable().optional(),
    iec: z.string().max(50).nullable().optional(),
    gstin: z.string().max(50).nullable().optional(),
    lutNumber: z.string().max(100).nullable().optional(),
});

const UpdateCurrencySettingsSchema = z.object({
    defaultCurrency: z.string().length(3),
    enabledCurrencies: z.array(z.string().length(3)),
});

/**
 * Fetch complete Payment Hub settings for Admin:
 * - Providers with masked secrets
 * - Webhook endpoints & health status
 * - Currencies and FX configuration
 * - Checkout rules & Export compliance status
 */
export async function getPaymentHubSettings() {
    try {
        await requireAdmin();

        // 1. Fetch DB providers
        const dbMethods = await db.paymentMethod.findMany();

        // 2. Fetch Global Settings
        const settings = await db.settings.findUnique({
            where: { id: "settings" },
        });

        // 3. Webhook statistics from WebhookEvent
        const [stripeWebhookCount, razorpayWebhookCount, lastStripeEvent, lastRazorpayEvent] = await Promise.all([
            db.webhookEvent.count({ where: { provider: "stripe" } }),
            db.webhookEvent.count({ where: { provider: "razorpay" } }),
            db.webhookEvent.findFirst({
                where: { provider: "stripe" },
                orderBy: { receivedAt: "desc" },
            }),
            db.webhookEvent.findFirst({
                where: { provider: "razorpay" },
                orderBy: { receivedAt: "desc" },
            }),
        ]);

        const allProviders: PaymentProvider[] = ["stripe", "razorpay", "wire", "cod", "paypal"];

        const providers: MaskedProviderData[] = allProviders.map((provider) => {
            const existing = dbMethods.find((m) => m.provider === provider);
            const rawCreds = (existing?.credentials as Record<string, string> | null) || {};
            const config = (existing?.config as ProviderConfig | null) || {};

            let isEnvConfigured = false;
            let hasSecretKey = false;
            const maskedCredentials: Record<string, string> = {};

            if (provider === "stripe") {
                const envSecret = process.env.STRIPE_SECRET_KEY;
                const envPub = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
                const dbSecret = rawCreds.secretKey ? decryptString(rawCreds.secretKey) : "";
                const dbPub = rawCreds.publishableKey ? decryptString(rawCreds.publishableKey) : "";

                isEnvConfigured = !!envSecret;
                hasSecretKey = !!(envSecret || dbSecret);
                maskedCredentials.publishableKey = envPub || dbPub || "";
                maskedCredentials.secretKey = maskSecret(envSecret || dbSecret);
            } else if (provider === "razorpay") {
                const envKey = process.env.RAZORPAY_KEY_ID;
                const envSecret = process.env.RAZORPAY_KEY_SECRET;
                const dbKey = rawCreds.keyId ? decryptString(rawCreds.keyId) : "";
                const dbSecret = rawCreds.keySecret ? decryptString(rawCreds.keySecret) : "";

                isEnvConfigured = !!envSecret;
                hasSecretKey = !!(envSecret || dbSecret);
                maskedCredentials.keyId = envKey || dbKey || "";
                maskedCredentials.keySecret = maskSecret(envSecret || dbSecret);
            } else if (provider === "wire") {
                maskedCredentials.bankName = rawCreds.bankName || "";
                maskedCredentials.accountNumber = maskSecret(rawCreds.accountNumber);
                maskedCredentials.routingOrSwift = rawCreds.routingOrSwift || "";
                hasSecretKey = !!rawCreds.accountNumber;
            }

            return {
                provider,
                isEnabled: existing?.isEnabled ?? false,
                isTestMode: existing?.isTestMode ?? true,
                config,
                maskedCredentials,
                hasSecretKey,
                isEnvConfigured,
            };
        });

        // Webhooks information
        const webhooks = {
            stripe: {
                url: `${SITE_URL}/api/webhooks/stripe`,
                hasSecret: !!process.env.STRIPE_WEBHOOK_SECRET,
                totalEvents: stripeWebhookCount,
                lastReceivedAt: lastStripeEvent?.receivedAt || null,
                lastEventType: lastStripeEvent?.type || null,
            },
            razorpay: {
                url: `${SITE_URL}/api/webhooks/razorpay`,
                hasSecret: !!process.env.RAZORPAY_WEBHOOK_SECRET,
                totalEvents: razorpayWebhookCount,
                lastReceivedAt: lastRazorpayEvent?.receivedAt || null,
                lastEventType: lastRazorpayEvent?.type || null,
            },
        };

        // Currencies information
        const currencies = {
            defaultCurrency: settings?.defaultCurrency || "INR",
            enabledCurrencies: Array.isArray(settings?.enabledCurrencies)
                ? (settings.enabledCurrencies as string[])
                : ["INR", "USD", "EUR", "GBP", "AED"],
        };

        // Checkout rules & compliance
        const checkoutRules = {
            guestCheckoutEnabled: settings?.guestCheckoutEnabled ?? false,
            depositPercentCustom: settings?.depositPercentCustom ? Number(settings.depositPercentCustom) : 50,
            invoicePrefix: settings?.invoicePrefix || "KR-",
            legalEntityName: settings?.legalEntityName || "",
            iec: settings?.iec || "",
            gstin: settings?.gstin || "",
            lutNumber: settings?.lutNumber || "",
        };

        return {
            success: true,
            data: {
                providers,
                webhooks,
                currencies,
                checkoutRules,
            },
        };
    } catch (error: unknown) {
        console.error("Error loading payment hub settings:", error);
        return {
            success: false,
            error: (error as Error)?.message || "Failed to load payment settings.",
        };
    }
}

/**
 * Update payment provider settings with AES-256-GCM encryption for secrets
 */
export async function updatePaymentProviderSettings(rawInput: unknown) {
    try {
        await requireAdmin();
        const input = UpdateProviderSchema.parse(rawInput);

        const existing = await db.paymentMethod.findUnique({
            where: { provider: input.provider },
        });

        const existingCreds = (existing?.credentials as Record<string, string> | null) || {};
        const updatedCreds: Record<string, string> = { ...existingCreds };

        if (input.credentials) {
            for (const [key, value] of Object.entries(input.credentials)) {
                if (value !== undefined) {
                    const trimmed = value.trim();
                    // If user didn't enter masked dots, update and encrypt the new secret
                    if (trimmed.length > 0 && !trimmed.includes("••••")) {
                        updatedCreds[key] = encryptString(trimmed);
                    }
                }
            }
        }

        const updated = await db.paymentMethod.upsert({
            where: { provider: input.provider },
            update: {
                isEnabled: input.isEnabled,
                isTestMode: input.isTestMode,
                credentials: updatedCreds,
                config: input.config || {},
            },
            create: {
                provider: input.provider,
                isEnabled: input.isEnabled,
                isTestMode: input.isTestMode,
                credentials: updatedCreds,
                config: input.config || {},
            },
        });

        revalidatePath("/admin/settings/payment");
        revalidatePath("/checkout");

        return {
            success: true,
            data: updated,
            message: `${input.provider.toUpperCase()} settings saved successfully.`,
        };
    } catch (error: unknown) {
        console.error("Error updating provider settings:", error);
        return {
            success: false,
            error: (error as Error)?.message || "Failed to update provider settings.",
        };
    }
}

/**
 * Server-side test connection that verifies API keys without moving money
 */
export async function testPaymentConnection(provider: "stripe" | "razorpay") {
    try {
        await requireAdmin();

        const method = await db.paymentMethod.findUnique({
            where: { provider },
        });

        const creds = (method?.credentials as Record<string, string> | null) || {};

        if (provider === "stripe") {
            const secretKey =
                process.env.STRIPE_SECRET_KEY ||
                (creds.secretKey ? decryptString(creds.secretKey) : null);

            if (!secretKey) {
                return { success: false, error: "Stripe Secret Key is not configured." };
            }

            const stripe = new Stripe(secretKey, { apiVersion: "2026-01-28.clover" });
            const balance = await stripe.balance.retrieve();

            return {
                success: true,
                message: `Stripe connection successful! Connected in ${balance.livemode ? "LIVE" : "TEST"} mode.`,
            };
        } else if (provider === "razorpay") {
            const keyId =
                process.env.RAZORPAY_KEY_ID ||
                (creds.keyId ? decryptString(creds.keyId) : null);
            const keySecret =
                process.env.RAZORPAY_KEY_SECRET ||
                (creds.keySecret ? decryptString(creds.keySecret) : null);

            if (!keyId || !keySecret) {
                return { success: false, error: "Razorpay Key ID or Key Secret is missing." };
            }

            const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
            await razorpay.orders.all({ count: 1 });

            return {
                success: true,
                message: "Razorpay connection successful! API credentials verified.",
            };
        }

        return { success: false, error: "Unsupported provider test." };
    } catch (error: unknown) {
        console.error("Test connection failure:", error);
        return {
            success: false,
            error: (error as Error)?.message || "Connection verification failed.",
        };
    }
}

/**
 * Update checkout rules & export compliance fields
 */
export async function updateCheckoutRules(rawInput: unknown) {
    try {
        await requireAdmin();
        const input = UpdateCheckoutRulesSchema.parse(rawInput);

        await db.settings.upsert({
            where: { id: "settings" },
            update: {
                guestCheckoutEnabled: input.guestCheckoutEnabled,
                depositPercentCustom: input.depositPercentCustom,
                invoicePrefix: input.invoicePrefix || "KR-",
                legalEntityName: input.legalEntityName || null,
                iec: input.iec || null,
                gstin: input.gstin || null,
                lutNumber: input.lutNumber || null,
            },
            create: {
                id: "settings",
                guestCheckoutEnabled: input.guestCheckoutEnabled,
                depositPercentCustom: input.depositPercentCustom,
                invoicePrefix: input.invoicePrefix || "KR-",
                legalEntityName: input.legalEntityName || null,
                iec: input.iec || null,
                gstin: input.gstin || null,
                lutNumber: input.lutNumber || null,
            },
        });

        revalidatePath("/admin/settings/payment");
        revalidatePath("/checkout");

        return {
            success: true,
            message: "Checkout rules & export compliance settings updated.",
        };
    } catch (error: unknown) {
        console.error("Error updating checkout rules:", error);
        return {
            success: false,
            error: (error as Error)?.message || "Failed to update checkout rules.",
        };
    }
}

/**
 * Update active default and enabled currencies
 */
export async function updateCurrencySettings(rawInput: unknown) {
    try {
        await requireAdmin();
        const input = UpdateCurrencySettingsSchema.parse(rawInput);

        await db.settings.upsert({
            where: { id: "settings" },
            update: {
                defaultCurrency: input.defaultCurrency,
                enabledCurrencies: input.enabledCurrencies,
            },
            create: {
                id: "settings",
                defaultCurrency: input.defaultCurrency,
                enabledCurrencies: input.enabledCurrencies,
            },
        });

        revalidatePath("/admin/settings/payment");
        revalidatePath("/checkout");

        return {
            success: true,
            message: "Currency settings updated successfully.",
        };
    } catch (error: unknown) {
        console.error("Error updating currencies:", error);
        return {
            success: false,
            error: (error as Error)?.message || "Failed to update currency settings.",
        };
    }
}

/**
 * Legacy compatibility export for existing consumers
 */
export async function getPaymentSettings() {
    return getPaymentHubSettings();
}

export async function updatePaymentSettings(data: Record<string, unknown>) {
    return updatePaymentProviderSettings({
        provider: data.provider as PaymentProvider,
        isEnabled: Boolean(data.isEnabled),
        isTestMode: Boolean(data.isTestMode),
        credentials: (data.credentials || {}) as Record<string, string>,
    });
}

/**
 * Admin Action: Process refund for an order (with optional inventory restock)
 */
export async function processOrderRefundAction(input: {
    orderId: string;
    amount: number;
    reason: string;
    restockInventory?: boolean;
}) {
    try {
        const adminSession = await requireAdmin();

        const order = await db.order.findUnique({
            where: { id: input.orderId },
            include: {
                items: true,
                refunds: true,
            },
        });

        if (!order) {
            return { success: false, error: "Order not found" };
        }

        if (!order.isPaid) {
            return { success: false, error: "Cannot refund an unpaid order" };
        }

        const totalRefundedSoFar = order.refunds.reduce(
            (acc, r) => acc + Number(r.amount),
            0
        );
        const maxRefundable = Number(order.totalAmount) - totalRefundedSoFar;

        if (input.amount <= 0 || input.amount > maxRefundable) {
            return {
                success: false,
                error: `Invalid refund amount. Maximum refundable: ${order.currency} ${maxRefundable.toFixed(2)}`,
            };
        }

        let providerRefundId: string | null = null;

        // Process refund with payment gateway if applicable
        if (order.paymentProvider === "stripe" && order.paymentId) {
            const stripeConfig = await db.paymentMethod.findUnique({
                where: { provider: "stripe" },
            });
            const creds = stripeConfig?.credentials as any;
            const secretKey = creds?.secretKey
                ? decryptString(creds.secretKey)
                : process.env.STRIPE_SECRET_KEY;

            if (secretKey) {
                const stripe = new Stripe(secretKey, { apiVersion: "2026-01-28.clover" });
                const isZeroDecimal = ["JPY", "KRW"].includes((order.currency || "INR").toUpperCase());
                const refundAmountSmallestUnit = isZeroDecimal
                    ? Math.round(input.amount)
                    : Math.round(input.amount * 100);

                const stripeRefund = await stripe.refunds.create({
                    payment_intent: order.paymentId,
                    amount: refundAmountSmallestUnit,
                    reason: "requested_by_customer",
                    metadata: {
                        orderId: order.id,
                        orderNumber: String(order.orderNumber),
                        adminId: adminSession.userId,
                    },
                });
                providerRefundId = stripeRefund.id;
            }
        } else if (order.paymentProvider === "razorpay" && order.paymentId) {
            const rzpConfig = await db.paymentMethod.findUnique({
                where: { provider: "razorpay" },
            });
            const creds = rzpConfig?.credentials as any;
            const keyId = creds?.keyId ? decryptString(creds.keyId) : process.env.RAZORPAY_KEY_ID;
            const keySecret = creds?.keySecret ? decryptString(creds.keySecret) : process.env.RAZORPAY_KEY_SECRET;

            if (keyId && keySecret) {
                const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
                const rzpRefund = await razorpay.payments.refund(order.paymentId, {
                    amount: Math.round(input.amount * 100),
                    notes: {
                        orderId: order.id,
                        reason: input.reason,
                    },
                });
                providerRefundId = rzpRefund.id;
            }
        } else {
            providerRefundId = `MANUAL-REFUND-${Date.now()}`;
        }

        const isFullRefund = totalRefundedSoFar + input.amount >= Number(order.totalAmount);

        await db.$transaction(async (tx) => {
            // Update order status
            await (tx as any).order.update({
                where: { id: order.id },
                data: {
                    paymentStatus: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
                    status: isFullRefund ? "CANCELLED" : order.status,
                },
            });

            // Create OrderRefund record
            await (tx as any).orderRefund.create({
                data: {
                    orderId: order.id,
                    paymentId: order.paymentId,
                    amount: input.amount,
                    currency: order.currency || "INR",
                    reason: input.reason,
                    providerRefundId,
                    createdBy: `ADMIN:${adminSession.userId}`,
                },
            });

            // Restock inventory if requested
            if (input.restockInventory) {
                for (const item of order.items) {
                    if (item.variantId) {
                        await (tx as any).productVariant.update({
                            where: { id: item.variantId },
                            data: {
                                stockQuantity: {
                                    increment: item.quantity,
                                },
                            },
                        });
                    }
                }
            }

            // Record audit log
            await (tx as any).orderEvent.create({
                data: {
                    orderId: order.id,
                    type: "REFUNDED",
                    actor: "ADMIN",
                    data: {
                        adminId: adminSession.userId,
                        amount: input.amount,
                        currency: order.currency,
                        isFullRefund,
                        reason: input.reason,
                        providerRefundId,
                        restocked: Boolean(input.restockInventory),
                    },
                },
            });
        });

        revalidatePath(`/admin/orders`);
        revalidatePath(`/admin/orders/${order.id}`);

        return {
            success: true,
            message: `Refund of ${order.currency} ${input.amount.toFixed(2)} processed successfully.`,
        };
    } catch (err: any) {
        console.error("Error processing order refund:", err);
        return { success: false, error: err.message || "Failed to process refund" };
    }
}

/**
 * Admin Action: Log dispute evidence or contest status
 */
export async function logDisputeEvidenceAction(input: {
    orderId: string;
    disputeId: string;
    evidenceText: string;
    trackingCarrierUrl?: string;
}) {
    try {
        const adminSession = await requireAdmin();

        await (db as any).orderEvent.create({
            data: {
                orderId: input.orderId,
                type: "DISPUTE_EVIDENCE_SUBMITTED",
                actor: "ADMIN",
                data: {
                    adminId: adminSession.userId,
                    disputeId: input.disputeId,
                    evidenceText: input.evidenceText,
                    trackingCarrierUrl: input.trackingCarrierUrl,
                },
            },
        });

        revalidatePath(`/admin/orders/${input.orderId}`);

        return { success: true, message: "Dispute evidence logged successfully." };
    } catch (err: any) {
        console.error("Error logging dispute evidence:", err);
        return { success: false, error: err.message || "Failed to log dispute evidence" };
    }
}

/**
 * Admin Action: Get Webhook health status and recent events
 */
export async function getWebhookHealthStatsAction() {
    try {
        await requireAdmin();

        const [recentEvents, totalCount] = await Promise.all([
            (db as any).webhookEvent.findMany({
                take: 20,
                orderBy: { receivedAt: "desc" },
            }),
            (db as any).webhookEvent.count(),
        ]);

        return {
            success: true,
            data: {
                totalCount,
                recentEvents,
            },
        };
    } catch (err: any) {
        console.error("Error fetching webhook health:", err);
        return { success: false, error: err.message || "Failed to fetch webhook health" };
    }
}

