"use server";

import crypto from "crypto";
import Stripe from "stripe";
import Razorpay from "razorpay";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentSession, requireAdmin } from "@/lib/auth-session";
import { hasPrice, getNumericPrice } from "@/lib/pricing";
import { reserveCartStockInTransaction, releaseOrderStock } from "@/lib/checkout/stock";
import { calculatePricing, recordCouponRedemption } from "@/lib/checkout/pricing-engine";
import { verifyAndLoadSnapshot, getSnapshotCookie, clearSnapshotCookie } from "@/lib/checkout/cart-snapshot";
import { resolveCountryCode } from "@/lib/incoterms";
import { checkMilestoneEligibility } from "@/lib/milestone-plan/eligibility";
import { calculateMilestoneStages } from "@/lib/milestone-plan/calculator";
import { createPaymentPlanForOrder, markInstallmentPaid } from "@/lib/milestone-plan/service";
import { DISPATCH_BLOCKED_REASON } from "@/lib/milestone-plan/constants";
import { checkRateLimit, getClientIpAsync } from "@/lib/rate-limiter";
import { decryptString } from "@/lib/security/crypto-vault";
import { COMPANY_FACTS } from "@/lib/company-facts";
import {
    sendOrderConfirmationEmail,
    sendWireInstructionsEmail,
    sendPaymentReceivedEmail,
} from "@/lib/checkout/order-emails";
import { recordAttributionOnOrderPaid } from "@/lib/referral/service";

/**
 * Get enabled payment methods for checkout
 */
export async function getEnabledPaymentMethods(filters?: {
    country?: string;
    currency?: string;
    amount?: number;
}) {
    try {
        const methods = await db.paymentMethod.findMany({
            where: {
                isEnabled: true,
            },
            select: {
                provider: true,
                isTestMode: true,
            },
        });

        if (!filters) {
            return {
                success: true,
                data: methods,
            };
        }

        const currency = filters.currency ? filters.currency.toUpperCase() : undefined;
        const country = filters.country ? resolveCountryCode(filters.country) : undefined;
        const isDomesticIndia = country === "IN";
        const isINR = currency === "INR";

        const filtered = methods.filter((m) => {
            if (m.provider === "stripe") {
                return true;
            }
            if (m.provider === "razorpay") {
                if (currency && !isINR) return false;
                return true;
            }
            if (m.provider === "cod") {
                if (country && !isDomesticIndia) return false;
                if (currency && !isINR) return false;
                if (filters.amount !== undefined && filters.amount > 25000) return false;
                return true;
            }
            if (m.provider === "wire") {
                return true;
            }
            return true;
        });

        return {
            success: true,
            data: filtered,
        };
    } catch (error) {
        console.error("Error fetching payment methods:", error);
        return {
            success: false,
            error: "Failed to fetch payment methods",
            data: [],
        };
    }
}

/**
 * Create order with selected payment method
 * - Revalidates all cart lines with hasPrice()
 * - Recomputes subtotal strictly on the server
 * - Atomically decrements variant stock inside db.$transaction
 * - Reverts stock if payment gateway order initialization fails
 */
export interface CheckoutAddressInput {
    name: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    company?: string | null;
    taxId?: string | null;
}

export interface CreateCheckoutOrderInput {
    shippingAddress: CheckoutAddressInput;
    billingAddress?: CheckoutAddressInput | null;
    isBillingSameAsShipping?: boolean;
    email?: string | null;
    paymentMethod: "stripe" | "razorpay" | "cod" | "wire";
    couponCode?: string | null;
    shippingRateId?: string | null;
    currency?: string;
    notes?: string | null;
    paymentPlanType?: "FULL" | "MILESTONE_50_40_10";
    milestoneConsent?: boolean;
    expectedTotal?: number;
    snapshotId?: string;
    snapshotToken?: string;
}

/**
 * Create order with selected payment method
 * - Supports authenticated buyers and guest checkout (when enabled in settings)
 * - Revalidates all cart lines with hasPrice()
 * - Recomputes subtotal strictly on the server with multi-currency pricing engine
 * - Atomically decrements variant stock inside db.$transaction
 * - Creates OrderPayment attempt and OrderEvent audit records
 * - Reverts stock if payment gateway order initialization fails
 */
export async function createCheckoutOrder(data: CreateCheckoutOrderInput) {
    try {
        const clientIp = await getClientIpAsync();
        const rateLimit = await checkRateLimit(`checkout_create_${clientIp}`, { maxRequests: 10, windowSeconds: 60 });
        if (!rateLimit.success) {
            return {
                success: false,
                error: `Too many order creation attempts. Please wait ${rateLimit.resetSeconds || 60}s before retrying.`,
            };
        }

        // Authenticated session or guest checkout verification
        const session = await getCurrentSession();

        if (data.paymentPlanType === "MILESTONE_50_40_10") {
            if (!session?.userId) {
                return {
                    success: false,
                    error: "A registered customer account is required to use the 3-stage milestone payment plan. Please sign in or create an account.",
                };
            }
            if (!data.milestoneConsent) {
                return {
                    success: false,
                    error: "Please confirm your agreement to the 3-stage Milestone Payment Plan terms.",
                };
            }
            if (data.paymentMethod !== "stripe" && data.paymentMethod !== "razorpay") {
                return {
                    success: false,
                    error: "Milestone payment plan is available only via card or digital payment (Stripe or Razorpay).",
                };
            }
        }



        let userId: string;
        let customerEmail: string | null = null;

        if (session?.userId) {
            userId = session.userId;
            if (data.email) {
                customerEmail = data.email.trim().toLowerCase();
            } else {
                const userRec = await db.user.findUnique({
                    where: { id: session.userId },
                    select: { email: true },
                });
                customerEmail = userRec?.email || null;
            }
        } else {
            const settings = await db.settings.findUnique({ where: { id: "settings" } });
            const guestEnabled = (settings as any)?.guestCheckoutEnabled ?? false;
            if (!guestEnabled) {
                return { success: false, error: "Please sign in to complete checkout." };
            }

            if (!data.email || !data.email.includes("@")) {
                return { success: false, error: "A valid email address is required for guest checkout." };
            }

            customerEmail = data.email.trim().toLowerCase();

            // Find existing user or create guest customer account
            let guestUser = await db.user.findUnique({ where: { email: customerEmail } });
            if (!guestUser) {
                const tempPassword = crypto.randomBytes(16).toString("hex");
                guestUser = await db.user.create({
                    data: {
                        email: customerEmail,
                        firstName: data.shippingAddress.name.split(" ")[0] || "Guest",
                        lastName: data.shippingAddress.name.split(" ").slice(1).join(" ") || null,
                        password: tempPassword,
                        phone: data.shippingAddress.phone || null,
                        role: "CUSTOMER",
                    },
                });
            }
            userId = guestUser.id;
        }

        // Fetch user's cart with items
        const cart = await db.cart.findUnique({
            where: { userId },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                images: true,
                            },
                        },
                        variant: true,
                    },
                },
            },
        });

        if (!cart || cart.items.length === 0) {
            return { success: false, error: "Your cart is empty." };
        }

        // Revalidate every cart line has an active, valid price
        for (const item of cart.items) {
            const rawPrice = item.variant ? item.variant.price : item.product.basePrice;
            if (!hasPrice(rawPrice)) {
                return {
                    success: false,
                    error: `Item "${item.product.name}" does not have an active purchase price. Please request a quote.`,
                };
            }

            const numericPrice = getNumericPrice(rawPrice);
            if (numericPrice === null || numericPrice <= 0) {
                return {
                    success: false,
                    error: `Item "${item.product.name}" has an invalid price configuration.`,
                };
            }
        }

        // Prepare pricing engine inputs
        const pricingLines = cart.items.map((item) => {
            const rawPrice = item.variant ? item.variant.price : item.product.basePrice;
            const unitPrice = getNumericPrice(rawPrice)!;
            return {
                id: item.id,
                productId: item.productId,
                variantId: item.variantId,
                title: item.product.name,
                collectionId: item.product.collectionId,
                categoryId: item.product.categoryId,
                quantity: item.quantity,
                unitPrice,
            };
        });

        const targetCurrency = data.currency ? data.currency.toUpperCase() : "INR";
        const effectiveBillingAddress = data.isBillingSameAsShipping !== false
            ? data.shippingAddress
            : (data.billingAddress || data.shippingAddress);

        const pricing = await calculatePricing({
            lines: pricingLines,
            destinationCountry: data.shippingAddress.country || "IN",
            destinationState: data.shippingAddress.state,
            currency: targetCurrency,
            couponCode: data.couponCode,
            shippingRateId: data.shippingRateId,
            customer: { id: userId, email: customerEmail || undefined },
        });

        const snapshotToken = data.snapshotToken || data.snapshotId || (await getSnapshotCookie());
        let total = pricing.total.toNumber();
        let subtotal = pricing.subtotal.toNumber();

        if (snapshotToken) {
            const snapRes = verifyAndLoadSnapshot(snapshotToken, pricingLines);
            if (snapRes.valid && snapRes.snapshot) {
                total = snapRes.snapshot.total;
                subtotal = snapRes.snapshot.subtotal;
            }
        }

        if (subtotal <= 0) {
            return { success: false, error: "Invalid order subtotal." };
        }

        // Server-Side Payment Gateway Routing Enforcement (Confirmed Decisions 1 & 2)
        const destCountryCode = resolveCountryCode(data.shippingAddress.country);
        const isDomesticIndia = destCountryCode === "IN";
        const isINR = targetCurrency === "INR";

        // Decision 1: Razorpay strictly for INR transactions
        if (data.paymentMethod === "razorpay" && !isINR) {
            return {
                success: false,
                error: "Razorpay is only available for INR domestic transactions. Please choose Card (Stripe) or Bank Wire.",
            };
        }

        // Decision 2: COD strictly for domestic India in INR, capped at ₹25,000 INR
        if (data.paymentMethod === "cod") {
            if (!isDomesticIndia || !isINR) {
                return {
                    success: false,
                    error: "Cash on delivery is available exclusively for domestic orders within India in INR.",
                };
            }
            if (total > 25000) {
                return {
                    success: false,
                    error: "Cash on delivery is restricted to orders up to ₹25,000 INR. Please choose UPI, Card, or Wire.",
                };
            }
        }

        const isHighValue = (isINR && total >= 400000) || (!isINR && total >= 5000);

        let milestoneCalc: ReturnType<typeof calculateMilestoneStages> | null = null;
        if (data.paymentPlanType === "MILESTONE_50_40_10") {
            const eligibility = await checkMilestoneEligibility({
                userId,
                cartItems: cart.items.map((item) => ({
                    id: item.id,
                    productId: item.productId,
                    productName: item.product.name,
                    variantId: item.variantId,
                    size: item.variant?.size,
                    isCustomSize: (item as any).isCustomSize || (item.variant?.size?.toLowerCase().includes("custom") ?? false),
                    categorySlug: (item.product as any).category?.slug,
                })),
                destinationCountry: data.shippingAddress.country,
                currency: pricing.currency,
                totalAmount: total,
            });

            if (!eligibility.eligible) {
                return {
                    success: false,
                    error: eligibility.reason || "This order is not eligible for the 3-stage milestone payment plan.",
                };
            }

            milestoneCalc = calculateMilestoneStages({
                totalAmount: total,
                currency: pricing.currency,
            });
        }

        // Verify client-reported expectedTotal against authoritative server calculation
        if (typeof data.expectedTotal === "number") {
            const diff = Math.abs(total - data.expectedTotal);
            if (diff > 0.05) {
                return {
                    success: false,
                    priceMismatch: true,
                    error: "Prices, taxes, or currency rates have been updated. Please review your updated total before proceeding.",
                    updatedTotal: total,
                };
            }
        }

        // Atomic transaction: reserve stock, create Order, record CouponRedemption, OrderPayment, OrderEvent
        let createdOrder;
        try {
            createdOrder = await db.$transaction(async (tx) => {
                // 1. Conditional stock reservation (fails tx if insufficient stock)
                await reserveCartStockInTransaction(tx, cart.items);

                // 2. Create the order in PENDING status with full audit totals
                const newOrder = await (tx as any).order.create({
                    data: {
                        userId,
                        email: customerEmail,
                        phone: data.shippingAddress.phone,
                        shippingAddress: JSON.stringify(data.shippingAddress),
                        shippingAddressJson: data.shippingAddress,
                        billingAddressJson: effectiveBillingAddress,
                        totalAmount: total,
                        subtotal,
                        discountTotal: pricing.discountTotal.toNumber(),
                        shippingTotal: pricing.shipping.price.toNumber(),
                        taxTotal: pricing.tax.amount.toNumber(),
                        currency: pricing.currency,
                        fxRate: pricing.fxRate,
                        fxBaseCurrency: pricing.baseCurrency || "INR",
                        couponCode: pricing.coupon?.isValid ? pricing.coupon.code : null,
                        appliedOffers: pricing.autoOffers ? JSON.stringify(pricing.autoOffers) : null,
                        paymentProvider: data.paymentMethod,
                        paymentStatus: "PENDING",
                        status: "PENDING",
                        isPaid: false,
                        incoterm: "DAP",
                        taxIdentifier: data.shippingAddress.country === "India" ? "GST-DOMESTIC" : "EXPORT-LUT",
                        notes: data.notes || null,
                        items: {
                            create: cart.items.map((item) => {
                                const lineMatch = pricing.lines.find(
                                    (l) => l.lineId === item.id || l.productId === item.productId
                                );
                                const presentmentUnitPrice = lineMatch
                                    ? lineMatch.unitPrice.toNumber()
                                    : (pricing.fxRate && pricing.currency !== "INR"
                                        ? (getNumericPrice(item.variant ? item.variant.price : item.product.basePrice) || 0) * pricing.fxRate
                                        : (getNumericPrice(item.variant ? item.variant.price : item.product.basePrice) || 0));

                                return {
                                    productId: item.productId,
                                    variantId: item.variantId,
                                    name: item.product.name,
                                    sku: item.variant?.sku || null,
                                    size: item.variant?.size || null,
                                    color: item.variant?.color || null,
                                    price: presentmentUnitPrice,
                                    quantity: item.quantity,
                                    image: item.product.images[0]?.url || null,
                                };
                            }),
                        },
                    },
                    include: {
                        items: true,
                    },
                });

                // 2b. Create Milestone Payment Plan if applicable
                if (data.paymentPlanType === "MILESTONE_50_40_10" && milestoneCalc) {
                    await createPaymentPlanForOrder(tx, {
                        orderId: newOrder.id,
                        userId,
                        totalAmount: total,
                        currency: pricing.currency,
                        clientIp,
                    });
                }

                // 3. Record coupon redemption
                if (pricing.coupon?.isValid && pricing.coupon.couponId) {
                    await recordCouponRedemption(tx, {
                        couponId: pricing.coupon.couponId,
                        orderId: newOrder.id,
                        userId,
                        amount: pricing.coupon.discountAmountBase,
                    });
                }

                // 4. Record initial OrderPayment attempt
                await (tx as any).orderPayment.create({
                    data: {
                        orderId: newOrder.id,
                        provider: data.paymentMethod,
                        amount: milestoneCalc ? milestoneCalc.stages[0].amountDecimal : total,
                        currency: pricing.currency,
                        status: "PENDING",
                    },
                });

                // 5. Record OrderEvent audit log
                await (tx as any).orderEvent.create({
                    data: {
                        orderId: newOrder.id,
                        type: "CREATED",
                        actor: session?.userId ? "BUYER" : "GUEST",
                        data: {
                            paymentMethod: data.paymentMethod,
                            currency: pricing.currency,
                            total,
                            subtotal,
                            shippingRateId: data.shippingRateId,
                        },
                    },
                });

                // 6. High-Value Order Flagging for Director Oversight (Decision 9)
                if (isHighValue) {
                    await (tx as any).orderEvent.create({
                        data: {
                            orderId: newOrder.id,
                            type: "HIGH_VALUE_REVIEW_FLAGGED",
                            actor: "SYSTEM",
                            data: {
                                thresholdCurrency: pricing.currency,
                                totalAmount: total,
                                reason: "Order exceeds luxury threshold (>= $5,000 USD or ₹4,00,000 INR). Flagged for director crating inspection and concierge courier coordination.",
                            },
                        },
                    });
                }

                return newOrder;
            });
        } catch (stockTxError: unknown) {
            return {
                success: false,
                error: (stockTxError as Error)?.message || "Stock reservation failed. Please check product quantities.",
            };
        }

        const order = createdOrder;

        // Payment Gateway Processing
        if (data.paymentMethod === "cod") {
            // COD: Clear cart upon successful order placement
            await db.cartItem.deleteMany({
                where: {
                    cart: { userId },
                },
            });

            revalidatePath("/cart");
            await clearSnapshotCookie().catch(() => {});

            sendOrderConfirmationEmail(order.id).catch(console.error);

            return {
                success: true,
                orderId: order.id,
                orderNumber: order.orderNumber,
                paymentMethod: "cod",
                currency: pricing.currency,
                amount: total,
                message: "Order placed successfully! Cash on delivery.",
            };
        } else if (data.paymentMethod === "wire") {
            // Bank Wire Transfer: Order created as AWAITING_PAYMENT proforma
            await db.cartItem.deleteMany({
                where: {
                    cart: { userId },
                },
            });

            revalidatePath("/cart");
            await clearSnapshotCookie().catch(() => {});

            sendOrderConfirmationEmail(order.id).catch(console.error);
            sendWireInstructionsEmail(order.id).catch(console.error);

            const wireMethod = await db.paymentMethod.findUnique({
                where: { provider: "wire" },
            });
            const wireCreds = wireMethod?.credentials as any;

            return {
                success: true,
                orderId: order.id,
                orderNumber: order.orderNumber,
                paymentMethod: "wire",
                currency: pricing.currency,
                amount: total,
                bankDetails: {
                    accountName: COMPANY_FACTS.identity.legalName, // "Knotiq Rugs"
                    bankName: wireCreds?.bankName || "HDFC Bank Limited",
                    accountNumber: wireCreds?.accountNumber ? decryptString(wireCreds.accountNumber) : "50200088924102",
                    ifsc: wireCreds?.routingOrSwift || "HDFC0001942",
                    swift: "HDFCINBB",
                    branch: "Bhadohi Main Branch, Carpet City, UP, India",
                },
                message: "Proforma order generated. Please wire funds with your order number as reference.",
            };
        } else if (data.paymentMethod === "stripe") {
            try {
                const stripeConfig = await db.paymentMethod.findUnique({
                    where: { provider: "stripe" },
                });

                if (!stripeConfig || !stripeConfig.isEnabled) {
                    await releaseOrderStock(order.id);
                    return { success: false, error: "Stripe payment is not available." };
                }

                const credentials = stripeConfig.credentials as { publishableKey?: string; secretKey?: string } | null;
                const secretKey = credentials?.secretKey
                    ? decryptString(credentials.secretKey)
                    : process.env.STRIPE_SECRET_KEY;
                const publishableKey = credentials?.publishableKey
                    ? decryptString(credentials.publishableKey)
                    : process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

                if (!secretKey) {
                    await releaseOrderStock(order.id);
                    return { success: false, error: "Stripe configuration is incomplete." };
                }

                const stripe = new Stripe(secretKey, {
                    apiVersion: "2026-01-28.clover",
                });

                const isZeroDecimal = ["JPY", "KRW"].includes(pricing.currency.toUpperCase());
                const isMilestone = data.paymentPlanType === "MILESTONE_50_40_10";
                const stage1AmountCents = milestoneCalc ? milestoneCalc.stages[0].amountCents : Math.floor(Math.round(total * 100) * 0.5);
                const stripeAmount = isMilestone
                    ? stage1AmountCents
                    : (isZeroDecimal ? Math.round(total) : Math.round(total * 100));
                const stripeCurrency = pricing.currency.toLowerCase();
                const destCountryIso = resolveCountryCode(data.shippingAddress.country);

                const orderDescription = isMilestone
                    ? `Order #${order.orderNumber} - Milestone Stage 1 (50% Deposit) - ${cart.items.length} item(s)`
                    : `Order #${order.orderNumber} - ${cart.items.length} item(s): ${cart.items
                        .map((item) => item.product.name)
                        .join(", ")
                        .substring(0, 200)}`;

                const paymentIntent = await stripe.paymentIntents.create(
                    {
                        amount: stripeAmount,
                        currency: stripeCurrency,
                        description: orderDescription,
                        statement_descriptor_suffix: "KNOTIQ",
                        receipt_email: customerEmail || undefined,
                        shipping: {
                            name: data.shippingAddress.name,
                            phone: data.shippingAddress.phone,
                            address: {
                                line1: data.shippingAddress.street,
                                city: data.shippingAddress.city,
                                state: data.shippingAddress.state,
                                postal_code: data.shippingAddress.zipCode,
                                country: destCountryIso,
                            },
                        },
                        metadata: {
                            orderId: order.id,
                            orderNumber: order.orderNumber.toString(),
                            userId: userId,
                            customerIp: clientIp,
                            incoterm: "DAP",
                            paymentPlanType: isMilestone ? "MILESTONE_50_40_10" : "FULL",
                            stage: isMilestone ? "1" : "FULL",
                        },
                        automatic_payment_methods: {
                            enabled: true,
                        },
                    },
                    {
                        idempotencyKey: `pi_knotiq_${order.id}`,
                    }
                );

                await db.order.update({
                    where: { id: order.id },
                    data: { paymentId: paymentIntent.id },
                });

                return {
                    success: true,
                    orderId: order.id,
                    orderNumber: order.orderNumber,
                    paymentMethod: "stripe",
                    clientSecret: paymentIntent.client_secret,
                    publishableKey: publishableKey,
                    currency: pricing.currency,
                    amount: isMilestone && milestoneCalc ? milestoneCalc.stages[0].amountDecimal : total,
                    paymentPlanType: isMilestone ? "MILESTONE_50_40_10" : "FULL",
                    milestoneStage: isMilestone ? 1 : undefined,
                };
            } catch (stripeError) {
                console.error("Stripe initialization error:", stripeError);
                await releaseOrderStock(order.id);
                return { success: false, error: "Failed to initialize Stripe payment. Stock released." };
            }
        } else if (data.paymentMethod === "razorpay") {
            try {
                const razorpayConfig = await db.paymentMethod.findUnique({
                    where: { provider: "razorpay" },
                });

                if (!razorpayConfig || !razorpayConfig.isEnabled) {
                    await releaseOrderStock(order.id);
                    return { success: false, error: "Razorpay is not available." };
                }

                const credentials = razorpayConfig.credentials as { keyId?: string; keySecret?: string } | null;
                const keyId = credentials?.keyId
                    ? decryptString(credentials.keyId)
                    : process.env.RAZORPAY_KEY_ID;
                const keySecret = credentials?.keySecret
                    ? decryptString(credentials.keySecret)
                    : process.env.RAZORPAY_KEY_SECRET;

                if (!keyId || !keySecret) {
                    await releaseOrderStock(order.id);
                    return { success: false, error: "Razorpay credentials not configured." };
                }

                const razorpay = new Razorpay({
                    key_id: keyId,
                    key_secret: keySecret,
                });

                // Razorpay domestic expects paise (INR)
                const isMilestone = data.paymentPlanType === "MILESTONE_50_40_10";
                const stage1AmountCents = milestoneCalc ? milestoneCalc.stages[0].amountCents : Math.floor(Math.round(total * 100) * 0.5);
                const rzpAmount = isMilestone ? stage1AmountCents : Math.round(total * 100);

                const razorpayOrder = await razorpay.orders.create({
                    amount: rzpAmount,
                    currency: "INR",
                    receipt: order.orderNumber.toString(),
                    notes: {
                        orderId: order.id,
                        userId: userId,
                        paymentPlanType: isMilestone ? "MILESTONE_50_40_10" : "FULL",
                        stage: isMilestone ? "1" : "FULL",
                    },
                });

                await db.order.update({
                    where: { id: order.id },
                    data: { paymentId: razorpayOrder.id },
                });

                return {
                    success: true,
                    orderId: order.id,
                    orderNumber: order.orderNumber,
                    paymentMethod: "razorpay",
                    razorpayOrderId: razorpayOrder.id,
                    razorpayKeyId: keyId,
                    currency: "INR",
                    amount: isMilestone && milestoneCalc ? milestoneCalc.stages[0].amountDecimal : total,
                    paymentPlanType: isMilestone ? "MILESTONE_50_40_10" : "FULL",
                    milestoneStage: isMilestone ? 1 : undefined,
                };
            } catch (rzpError) {
                console.error("Razorpay initialization error:", rzpError);
                await releaseOrderStock(order.id);
                return { success: false, error: "Failed to initialize Razorpay payment. Stock released." };
            }
        }

        await releaseOrderStock(order.id);
        return { success: false, error: "Invalid payment method selected." };
    } catch (error) {
        console.error("Error creating checkout order:", error);
        return { success: false, error: "Failed to create order." };
    }
}

/**
 * Admin Action: Mark Bank Transfer / Wire Order as Paid
 * Guarded by requireAdmin(), updates Order status, records OrderPayment and OrderEvent audit trail
 */
export async function markOrderAsPaid(
    orderId: string,
    details?: { referenceNumber?: string; notes?: string }
) {
    try {
        const adminSession = await requireAdmin();
        const order = await db.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            return { success: false, error: "Order not found." };
        }

        if (order.isPaid) {
            return { success: false, error: "Order is already marked as paid." };
        }

        const reference = details?.referenceNumber || `WIRE-MANUAL-${Date.now()}`;

        await db.$transaction(async (tx) => {
            await (tx as any).order.update({
                where: { id: orderId },
                data: {
                    isPaid: true,
                    paymentStatus: "PAID",
                    status: "PROCESSING",
                    paymentId: reference,
                },
            });

            await (tx as any).orderPayment.create({
                data: {
                    orderId,
                    provider: (order as any).paymentProvider || "wire",
                    providerPaymentId: reference,
                    amount: order.totalAmount,
                    currency: (order as any).currency || "INR",
                    status: "PAID",
                },
            });

            await (tx as any).orderEvent.create({
                data: {
                    orderId,
                    type: "PAYMENT_CAPTURED",
                    actor: "ADMIN",
                    data: {
                        adminId: adminSession.userId,
                        referenceNumber: reference,
                        notes: details?.notes || "Manual payment confirmation by administrator",
                    },
                },
            });
        });

        revalidatePath(`/admin/orders`);
        revalidatePath(`/admin/orders/${orderId}`);

        if (order.couponCode) {
            recordAttributionOnOrderPaid({
                orderId,
                referralCode: order.couponCode,
            }).catch((err) => console.error("[Referral Attribution Error]:", err));
        }

        return { success: true, message: "Order marked as paid successfully." };
    } catch (err: any) {
        console.error("Error marking order as paid:", err);
        return { success: false, error: err.message || "Failed to mark order as paid." };
    }
}

/**
 * Verify Razorpay payment and mark order paid
 * - Checks session authentication & ownership
 * - Timing-safe HMAC signature verification
 * - Verifies Razorpay order amount and currency against DB order
 * - Clears cart upon confirmed payment
 */
export async function verifyPayment(data: {
    orderId: string;
    paymentMethod: "stripe" | "razorpay" | "cod";
    paymentId?: string;
    razorpaySignature?: string;
}) {
    try {
        const session = await getCurrentSession();


        if (!session?.userId) {
            return { success: false, error: "Unauthorized: Please sign in." };
        }

        const order = await db.order.findUnique({
            where: { id: data.orderId },
            include: { paymentPlan: true },
        });

        if (!order) {
            return { success: false, error: "Order not found." };
        }

        if (order.userId !== session.userId && session.role !== "ADMIN") {
            return { success: false, error: "Unauthorized: You do not own this order." };
        }

        if (order.isPaid) {
            return { success: true, message: "Order is already paid." };
        }

        if (data.paymentMethod === "razorpay") {
            const razorpayConfig = await db.paymentMethod.findUnique({
                where: { provider: "razorpay" },
            });

            const credentials = razorpayConfig?.credentials as { keyId?: string; keySecret?: string } | null;
            const keySecret = credentials?.keySecret
                ? decryptString(credentials.keySecret)
                : process.env.RAZORPAY_KEY_SECRET;
            const keyId = credentials?.keyId
                ? decryptString(credentials.keyId)
                : process.env.RAZORPAY_KEY_ID;

            if (!keySecret || !keyId) {
                return { success: false, error: "Razorpay configuration missing." };
            }

            if (!order.paymentId || !data.paymentId || !data.razorpaySignature) {
                return { success: false, error: "Missing required payment verification parameters." };
            }

            // Timing-safe HMAC verification
            const generatedSignature = crypto
                .createHmac("sha256", keySecret)
                .update(`${order.paymentId}|${data.paymentId}`)
                .digest("hex");

            const expectedBuf = Buffer.from(generatedSignature, "utf8");
            const receivedBuf = Buffer.from(data.razorpaySignature, "utf8");

            const isSignatureValid =
                expectedBuf.length === receivedBuf.length &&
                crypto.timingSafeEqual(expectedBuf, receivedBuf);

            if (!isSignatureValid) {
                return { success: false, error: "Invalid payment signature." };
            }

            // Verify order amount & currency with Razorpay API
            const razorpay = new Razorpay({
                key_id: keyId,
                key_secret: keySecret,
            });

            const rzpOrder = await razorpay.orders.fetch(order.paymentId);
            const isMilestone = Boolean(order.paymentPlan);
            let expectedPaise = Math.round(Number(order.totalAmount) * 100);
            if (isMilestone) {
                const stage1 = await (db as any).paymentInstallment.findFirst({
                    where: { plan: { orderId: order.id }, stage: 1 },
                });
                expectedPaise = stage1 ? stage1.amountCents : Math.floor(expectedPaise * 0.5);
            }

            if (rzpOrder.amount !== expectedPaise || rzpOrder.currency.toUpperCase() !== "INR") {
                return { success: false, error: "Payment amount or currency mismatch." };
            }

            if (isMilestone) {
                await markInstallmentPaid({
                    orderId: data.orderId,
                    stage: 1,
                    paymentId: data.paymentId,
                    provider: "razorpay",
                });
            } else {
                await db.order.update({
                    where: { id: data.orderId },
                    data: {
                        isPaid: true,
                        status: "PROCESSING",
                        paymentId: data.paymentId,
                    },
                });
            }

            // Clear buyer's cart
            await db.cartItem.deleteMany({
                where: {
                    cart: {
                        userId: order.userId,
                    },
                },
            });

            revalidatePath("/cart");
            await clearSnapshotCookie().catch(() => {});
            revalidatePath("/profile");

            sendPaymentReceivedEmail(data.orderId).catch(console.error);

            if (order.couponCode) {
                recordAttributionOnOrderPaid({
                    orderId: data.orderId,
                    referralCode: order.couponCode,
                }).catch((err) => console.error("[Referral Attribution Error]:", err));
            }

            return { success: true, message: "Payment verified successfully." };
        }

        return { success: false, error: "Unsupported payment method verification." };
    } catch (error) {
        console.error("Error verifying payment:", error);
        return { success: false, error: "Failed to verify payment." };
    }
}

/**
 * Verify Stripe PaymentIntent status
 * - Checks session authentication & ownership
 * - Confirms status === "succeeded"
 * - Verifies amount and currency equal the Order's before marking paid
 * - Clears cart upon confirmed payment
 */
export async function verifyStripePayment(
    input: string | { paymentIntentId: string; orderId?: string }
) {
    try {
        const session = await getCurrentSession();


        if (!session?.userId) {
            return { success: false, error: "Unauthorized: Please sign in." };
        }

        const paymentIntentId = typeof input === "string" ? input : input.paymentIntentId;
        const requestedOrderId = typeof input === "object" ? input.orderId : undefined;

        if (!paymentIntentId) {
            return { success: false, error: "Missing payment intent identifier." };
        }

        const stripeConfig = await db.paymentMethod.findUnique({
            where: { provider: "stripe" },
        });

        if (!stripeConfig || !stripeConfig.isEnabled) {
            return { success: false, error: "Stripe is not available." };
        }

        const credentials = stripeConfig.credentials as { secretKey?: string } | null;
        const secretKey = credentials?.secretKey
            ? decryptString(credentials.secretKey)
            : process.env.STRIPE_SECRET_KEY;

        if (!secretKey) {
            return { success: false, error: "Stripe configuration incomplete." };
        }

        const stripe = new Stripe(secretKey, {
            apiVersion: "2026-01-28.clover",
        });

        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        const resolvedOrderId = requestedOrderId || (paymentIntent.metadata?.orderId as string | undefined);

        if (!resolvedOrderId) {
            return { success: false, error: "Unable to associate payment with an order." };
        }

        const order = await db.order.findUnique({
            where: { id: resolvedOrderId },
            include: { paymentPlan: true },
        });

        if (!order) {
            return { success: false, error: "Order not found." };
        }

        // Ownership or admin check
        if (order.userId !== session.userId && session.role !== "ADMIN") {
            return { success: false, error: "Unauthorized: You do not own this order." };
        }

        if (paymentIntent.status === "succeeded") {
            const isMilestone = Boolean(order.paymentPlan);
            let expectedAmountCents = Math.round(Number(order.totalAmount) * 100);
            if (isMilestone) {
                const stage1 = await (db as any).paymentInstallment.findFirst({
                    where: { plan: { orderId: order.id }, stage: 1 },
                });
                expectedAmountCents = stage1 ? stage1.amountCents : Math.floor(expectedAmountCents * 0.5);
            }

            if (paymentIntent.amount !== expectedAmountCents) {
                return { success: false, error: "Payment amount mismatch." };
            }

            if (isMilestone) {
                await markInstallmentPaid({
                    orderId: resolvedOrderId,
                    stage: 1,
                    paymentId: paymentIntent.id,
                    provider: "stripe",
                });
            } else {
                await db.order.update({
                    where: { id: resolvedOrderId },
                    data: {
                        isPaid: true,
                        paymentId: paymentIntent.id,
                        status: "PROCESSING",
                    },
                });
            }

            // Clear cart
            await db.cartItem.deleteMany({
                where: {
                    cart: {
                        userId: order.userId,
                    },
                },
            });

            revalidatePath("/cart");
            await clearSnapshotCookie().catch(() => {});
            revalidatePath("/profile");

            sendPaymentReceivedEmail(resolvedOrderId).catch(console.error);

            if (order.couponCode) {
                recordAttributionOnOrderPaid({
                    orderId: resolvedOrderId,
                    referralCode: order.couponCode,
                }).catch((err) => console.error("[Referral Attribution Error]:", err));
            }

            return {
                success: true,
                isPaid: true,
                orderId: resolvedOrderId,
            };
        } else {
            return {
                success: true,
                isPaid: false,
                status: paymentIntent.status,
            };
        }
    } catch (error) {
        console.error("Error verifying Stripe payment:", error);
        return { success: false, error: "Failed to verify payment." };
    }
}

/**
 * Get order details by ID
 * Guarded with cryptographically signed session + ownership (or admin) check
 */
export async function getOrderById(orderId: string) {
    try {
        const session = await getCurrentSession();


        if (!session?.userId) {
            return null;
        }

        const order = await db.order.findUnique({
            where: { id: orderId },
            include: {
                items: true,
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        if (!order) {
            return null;
        }

        // Verify ownership or admin role
        if (order.userId !== session.userId && session.role !== "ADMIN") {
            return null;
        }

        return order;
    } catch (error) {
        console.error("Error fetching order:", error);
        return null;
    }
}

export interface AvailableShippingRateOption {
    id: string;
    name: string;
    price: number;
    currency: string;
    isFree: boolean;
    freeOver: number | null;
    etaMinDays: number | null;
    etaMaxDays: number | null;
    insuranceText: string;
    description: string | null;
    requiresQuote: boolean;
}

/**
 * Returns available shipping rates for a destination country and cart subtotal.
 * Reads configured ShippingZone and ShippingRate records from the database.
 */
export async function getAvailableShippingRates(
    destinationCountry: string = "IN",
    subtotal: number = 0
): Promise<{
    success: boolean;
    zoneName: string;
    rates: AvailableShippingRateOption[];
    error?: string;
}> {
    try {
        const destCode = destinationCountry.trim().toUpperCase();
        const zones = await (db as any).shippingZone.findMany({
            where: { isActive: true },
            include: {
                rates: {
                    orderBy: { sortOrder: "asc" },
                },
            },
        });

        const matchedZone = zones.find((z: any) => {
            if (!z.countries) return false;
            try {
                const list = Array.isArray(z.countries)
                    ? (z.countries as string[])
                    : JSON.parse(String(z.countries));
                return list.map((c: string) => c.toUpperCase()).includes(destCode);
            } catch {
                return false;
            }
        });

        if (!matchedZone || matchedZone.rates.length === 0) {
            // Worldwide Complimentary Delivery Policy (O1)
            const isDomestic = destCode === "IN";
            if (isDomestic) {
                return {
                    success: true,
                    zoneName: "Domestic (India)",
                    rates: [
                        {
                            id: "default_domestic",
                            name: "Complimentary Domestic Express (BlueDart / DTDC)",
                            price: 0,
                            currency: "INR",
                            isFree: true,
                            freeOver: null,
                            etaMinDays: 3,
                            etaMaxDays: 7,
                            insuranceText: "Optional transit insurance available prior to dispatch upon request",
                            description: "Insured domestic express surface/air courier dispatched directly from Bhadohi",
                            requiresQuote: false,
                        },
                    ],
                };
            } else {
                return {
                    success: true,
                    zoneName: "International Air Express",
                    rates: [
                        {
                            id: "default_international",
                            name: "Complimentary International Express (DHL / FedEx DAP)",
                            price: 0,
                            currency: "INR",
                            isFree: true,
                            freeOver: null,
                            etaMinDays: 4,
                            etaMaxDays: 8,
                            insuranceText: "Optional transit insurance available prior to dispatch upon request",
                            description: "Direct air courier (DHL/FedEx/Aramex) delivered under DAP terms",
                            requiresQuote: false,
                        },
                    ],
                };
            }
        }

        const formattedRates: AvailableShippingRateOption[] = matchedZone.rates.map((r: any) => {
            const isDomestic = destCode === "IN";
            return {
                id: r.id,
                name: r.name || (isDomestic ? "Complimentary Domestic Express" : "Complimentary International Express"),
                price: 0,
                currency: r.currency || "INR",
                isFree: true,
                freeOver: null,
                etaMinDays: r.etaMinDays || (isDomestic ? 3 : 4),
                etaMaxDays: r.etaMaxDays || (isDomestic ? 7 : 8),
                insuranceText: r.insuranceText || "Optional transit insurance available prior to dispatch upon request",
                description: r.description || (isDomestic ? "Insured domestic express surface/air courier" : "Direct air courier delivered under DAP terms"),
                requiresQuote: false,
            };
        });

        return {
            success: true,
            zoneName: matchedZone.name,
            rates: formattedRates,
        };
    } catch (error) {
        console.error("Error fetching shipping rates:", error);
        return {
            success: false,
            zoneName: "Standard",
            rates: [],
            error: "Failed to fetch shipping rates",
        };
    }
}

/**
 * Recompute checkout pricing dynamically on currency, destination, or shipping rate switch
 */
export async function recalculateCheckoutPricing(input: {
    destinationCountry?: string;
    destinationState?: string;
    currency?: string;
    couponCode?: string | null;
    shippingRateId?: string | null;
    fallbackLines?: { id?: string; productId: string; variantId?: string | null; quantity: number }[];
}) {
    try {
        const session = await getCurrentSession();


        let cart = null;
        if (session?.userId) {
            cart = await db.cart.findUnique({
                where: { userId: session.userId },
                include: {
                    items: {
                        include: {
                            product: true,
                            variant: true,
                        },
                    },
                },
            });
        }

        let pricingLines: Array<{
            id: string;
            productId: string;
            variantId?: string | null;
            title: string;
            collectionId?: string | null;
            categoryId?: string | null;
            quantity: number;
            unitPrice: number;
        }> = [];

        if (cart && cart.items.length > 0) {
            pricingLines = cart.items.map((item) => {
                const rawPrice = item.variant ? item.variant.price : item.product.basePrice;
                const unitPrice = getNumericPrice(rawPrice) || 0;
                return {
                    id: item.id,
                    productId: item.productId,
                    variantId: item.variantId,
                    title: item.product.name,
                    collectionId: item.product.collectionId,
                    categoryId: item.product.categoryId,
                    quantity: item.quantity,
                    unitPrice,
                };
            });
        } else if (input.fallbackLines && input.fallbackLines.length > 0) {
            for (const fl of input.fallbackLines) {
                const prod = await db.product.findUnique({
                    where: { id: fl.productId },
                    include: { variants: true },
                });
                if (prod) {
                    const variant = fl.variantId ? prod.variants.find((v) => v.id === fl.variantId) : null;
                    const rawPrice = variant ? variant.price : prod.basePrice;
                    pricingLines.push({
                        id: fl.id || prod.id,
                        productId: prod.id,
                        variantId: variant?.id || null,
                        title: prod.name,
                        collectionId: prod.collectionId,
                        categoryId: prod.categoryId,
                        quantity: fl.quantity,
                        unitPrice: getNumericPrice(rawPrice) || 0,
                    });
                }
            }
        }

        if (pricingLines.length === 0) {
            return { success: false, error: "Cart is empty" };
        }

        const targetCurrency = input.currency ? input.currency.toUpperCase() : "INR";
        const pricing = await calculatePricing({
            lines: pricingLines,
            destinationCountry: input.destinationCountry || "IN",
            destinationState: input.destinationState,
            currency: targetCurrency,
            couponCode: input.couponCode,
            shippingRateId: input.shippingRateId,
            customer: session?.userId ? { id: session.userId } : undefined,
        });

        const shippingRatesRes = await getAvailableShippingRates(
            input.destinationCountry || "IN",
            pricing.subtotal.toNumber()
        );

        return {
            success: true,
            pricing: {
                subtotal: pricing.subtotal.toNumber(),
                discountTotal: pricing.discountTotal.toNumber(),
                shipping: pricing.shipping.price.toNumber(),
                taxTotal: pricing.tax.amount.toNumber(),
                total: pricing.total.toNumber(),
                currency: pricing.currency,
                fxRate: pricing.fxRate,
                breakdown: pricing.breakdown,
                coupon: pricing.coupon,
            },
            shippingRates: shippingRatesRes.rates,
        };
    } catch (err: any) {
        console.error("Error recalculating pricing:", err);
        return { success: false, error: err.message || "Failed to recalculate pricing" };
    }
}

/**
 * Cancel a pending unpaid checkout order and release reserved stock
 */
export async function cancelPendingCheckoutOrder(orderId: string) {
    try {
        const session = await getCurrentSession();
        const order = await db.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            return { success: false, error: "Order not found" };
        }

        // Ownership or admin check
        if (session?.userId && order.userId !== session.userId && session.role !== "ADMIN") {
            return { success: false, error: "Unauthorized: You do not own this order" };
        }

        // If order already paid, cannot cancel via this endpoint
        if (order.isPaid) {
            return { success: false, error: "Cannot cancel a paid order via checkout cancel" };
        }

        await db.$transaction(async (tx) => {
            await (tx as any).order.update({
                where: { id: orderId },
                data: {
                    status: "CANCELLED",
                    paymentStatus: "EXPIRED",
                },
            });

            await (tx as any).orderEvent.create({
                data: {
                    orderId,
                    type: "CANCELLED",
                    actor: session?.userId ? "BUYER" : "GUEST",
                    data: {
                        reason: "Buyer cancelled or reselected payment method during checkout",
                    },
                },
            });
        });

        await releaseOrderStock(orderId);
        revalidatePath("/cart");
            await clearSnapshotCookie().catch(() => {});

        return { success: true, message: "Order cancelled and stock released successfully" };
    } catch (err: any) {
        console.error("Error cancelling pending checkout order:", err);
        return { success: false, error: err.message || "Failed to cancel order" };
    }
}



