"use server";

import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import Stripe from "stripe";
import Razorpay from "razorpay";

/**
 * Verify Stripe payment intent status
 */
export async function verifyStripePayment(paymentIntentId: string) {
    try {
        console.log("🔍 Verifying Stripe payment intent:", paymentIntentId);

        // Get Stripe credentials
        const stripeConfig = await db.paymentMethod.findUnique({
            where: { provider: "stripe" },
        });

        if (!stripeConfig || !stripeConfig.isEnabled) {
            console.log("❌ Stripe not configured");
            return { success: false, error: "Stripe is not available" };
        }

        const credentials = stripeConfig.credentials as any;
        const secretKey = credentials?.secretKey;

        if (!secretKey) {
            console.log("❌ Stripe secret key not found");
            return { success: false, error: "Stripe configuration incomplete" };
        }

        // Initialize Stripe
        const stripe = new Stripe(secretKey, {
            apiVersion: "2026-01-28.clover",
        });

        // Retrieve payment intent
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        console.log("💳 Payment Intent Status:", paymentIntent.status);
        console.log("💰 Amount:", paymentIntent.amount, "Currency:", paymentIntent.currency);

        // Check if payment is successful
        const isSuccessful = paymentIntent.status === "succeeded";

        if (isSuccessful) {
            console.log("✅ Payment verified successfully!");

            // Get order ID from metadata
            const orderId = paymentIntent.metadata.orderId;

            if (orderId) {
                // Update order to paid
                await db.order.update({
                    where: { id: orderId },
                    data: {
                        isPaid: true,
                        paymentId: paymentIntent.id,
                        status: "PROCESSING",
                    },
                });
                console.log("✅ Order updated to PAID and PROCESSING");
            }

            return {
                success: true,
                isPaid: true,
                orderId,
                paymentIntent: {
                    id: paymentIntent.id,
                    status: paymentIntent.status,
                    amount: paymentIntent.amount,
                },
            };
        } else {
            console.log("⚠️ Payment not successful. Status:", paymentIntent.status);
            return {
                success: true,
                isPaid: false,
                status: paymentIntent.status,
            };
        }
    } catch (error) {
        console.error("❌ Error verifying Stripe payment:", error);
        return { success: false, error: "Failed to verify payment" };
    }
}


/**
 * Get enabled payment methods for checkout
 */
export async function getEnabledPaymentMethods() {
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

        return {
            success: true,
            data: methods,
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
 */
export async function createCheckoutOrder(data: {
    shippingAddress: {
        name: string;
        phone: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    paymentMethod: "stripe" | "razorpay" | "cod";
}) {
    try {
        const cookieStore = await cookies();
        const userId = cookieStore.get("userId")?.value;

        if (!userId) {
            return { success: false, error: "Please login first" };
        }

        // Get cart with items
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
            return { success: false, error: "Cart is empty" };
        }

        // Calculate total
        const subtotal = cart.items.reduce((sum, item) => {
            const price = item.variant
                ? Number(item.variant.price)
                : Number(item.product.basePrice);
            return sum + price * item.quantity;
        }, 0);

        // Complimentary insured worldwide shipping - zero hidden fees
        const shipping = 0;
        const total = subtotal + shipping;

        // Validate stock availability before creating order
        for (const item of cart.items) {
            // If no variant (simple product), assume stock is available (since Product has no stock field)
            const availableStock = item.variant?.stock ?? 999999;
            if (availableStock < item.quantity) {
                return {
                    success: false,
                    error: `Insufficient stock for ${item.product.name}. Only ${availableStock} available.`,
                };
            }
        }

        // Create order in database
        const order = await db.order.create({
            data: {
                userId,
                shippingAddress: JSON.stringify(data.shippingAddress),
                phone: data.shippingAddress.phone,
                totalAmount: total,
                status: "PENDING",
                isPaid: false,
                items: {
                    create: cart.items.map((item) => ({
                        productId: item.productId,
                        variantId: item.variantId,
                        name: item.product.name,
                        sku: item.variant?.sku || null,
                        size: item.variant?.size || null,
                        color: item.variant?.color || null,
                        price: item.variant ? item.variant.price : item.product.basePrice,
                        quantity: item.quantity,
                        image: item.product.images[0]?.url || null,
                    })),
                },
            },
            include: {
                items: true,
            },
        });

        // Reduce stock for each item
        for (const item of cart.items) {
            if (item.variantId) {
                // Reduce variant stock
                await db.productVariant.update({
                    where: { id: item.variantId },
                    data: {
                        stock: { decrement: item.quantity },
                    },
                });
            } else {
                // Reduce product stock
                // NOTE: Product does not have a stock field in schema. Skipping decrement.
                /*
                await db.product.update({
                    where: { id: item.productId },
                    data: {
                        stock: { decrement: item.quantity },
                    },
                });
                */
            }
        }


        // Handle payment based on method
        if (data.paymentMethod === "cod") {
            // COD - No payment processing needed
            // Clear cart immediately
            await db.cartItem.deleteMany({
                where: {
                    cart: {
                        userId,
                    },
                },
            });

            revalidatePath("/cart");

            return {
                success: true,
                orderId: order.id,
                orderNumber: order.orderNumber,
                paymentMethod: "cod",
                message: "Order placed successfully! Pay on delivery.",
            };
        } else if (data.paymentMethod === "stripe") {
            // Get Stripe credentials
            const stripeConfig = await db.paymentMethod.findUnique({
                where: { provider: "stripe" },
            });

            if (!stripeConfig || !stripeConfig.isEnabled) {
                return { success: false, error: "Stripe is not available" };
            }

            const credentials = stripeConfig.credentials as any;
            const stripe = new Stripe(credentials.secretKey, {
                apiVersion: "2026-01-28.clover",
            });

            // Create payment intent with description and shipping for India export compliance
            const orderDescription = `Order #${order.orderNumber} - ${cart.items.length} item(s): ${cart.items.map(item => item.product.name).join(', ').substring(0, 200)}`;

            const paymentIntent = await stripe.paymentIntents.create({
                amount: Math.round(total * 100), // Convert to paise
                currency: "inr",
                description: orderDescription, // Required for India export regulations
                shipping: {
                    name: data.shippingAddress.name,
                    phone: data.shippingAddress.phone,
                    address: {
                        line1: data.shippingAddress.street,
                        city: data.shippingAddress.city,
                        state: data.shippingAddress.state,
                        postal_code: data.shippingAddress.zipCode,
                        country: data.shippingAddress.country === "India" ? "IN" : data.shippingAddress.country,
                    },
                },
                metadata: {
                    orderId: order.id,
                    orderNumber: order.orderNumber.toString(),
                    userId: userId,
                },
                automatic_payment_methods: {
                    enabled: true,
                },
            });

            // Update order with payment intent ID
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
                publishableKey: credentials.publishableKey,
            };
        } else if (data.paymentMethod === "razorpay") {
            // Get Razorpay credentials
            const razorpayConfig = await db.paymentMethod.findUnique({
                where: { provider: "razorpay" },
            });

            if (!razorpayConfig || !razorpayConfig.isEnabled) {
                return { success: false, error: "Razorpay is not available" };
            }

            const credentials = razorpayConfig.credentials as any;
            const razorpay = new Razorpay({
                key_id: credentials.keyId,
                key_secret: credentials.keySecret,
            });

            // Create Razorpay order
            const razorpayOrder = await razorpay.orders.create({
                amount: Math.round(total * 100), // Convert to paise
                currency: "INR",
                receipt: order.orderNumber.toString(),
                notes: {
                    orderId: order.id,
                    userId: userId,
                },
            });

            // Update order with Razorpay order ID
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
                razorpayKeyId: credentials.keyId,
                amount: total,
            };
        }

        return { success: false, error: "Invalid payment method" };
    } catch (error) {
        console.error("Error creating checkout order:", error);
        return { success: false, error: "Failed to create order" };
    }
}

/**
 * Verify payment and update order status
 */
export async function verifyPayment(data: {
    orderId: string;
    paymentMethod: "stripe" | "razorpay" | "cod";
    paymentId?: string;
    razorpaySignature?: string;
}) {
    try {
        const order = await db.order.findUnique({
            where: { id: data.orderId },
        });

        if (!order) {
            return { success: false, error: "Order not found" };
        }

        if (data.paymentMethod === "stripe") {
            // Get Stripe credentials
            const stripeConfig = await db.paymentMethod.findUnique({
                where: { provider: "stripe" },
            });

            const credentials = stripeConfig?.credentials as any;
            const stripe = new Stripe(credentials.secretKey, {
                apiVersion: "2026-01-28.clover",
            });

            // Verify payment intent
            const paymentIntent = await stripe.paymentIntents.retrieve(
                order.paymentId!
            );

            if (paymentIntent.status === "succeeded") {
                // Update order
                await db.order.update({
                    where: { id: data.orderId },
                    data: {
                        isPaid: true,
                        status: "PROCESSING",
                    },
                });

                // Clear cart
                await db.cartItem.deleteMany({
                    where: {
                        cart: {
                            userId: order.userId,
                        },
                    },
                });

                revalidatePath("/cart");
                revalidatePath("/profile");

                return { success: true, message: "Payment verified successfully" };
            }
        } else if (data.paymentMethod === "razorpay") {
            // Get Razorpay credentials
            const razorpayConfig = await db.paymentMethod.findUnique({
                where: { provider: "razorpay" },
            });

            const credentials = razorpayConfig?.credentials as any;
            const crypto = require("crypto");

            // Verify signature
            const generatedSignature = crypto
                .createHmac("sha256", credentials.keySecret)
                .update(`${order.paymentId}|${data.paymentId}`)
                .digest("hex");

            if (generatedSignature === data.razorpaySignature) {
                // Update order
                await db.order.update({
                    where: { id: data.orderId },
                    data: {
                        isPaid: true,
                        status: "PROCESSING",
                        paymentId: data.paymentId, // Update with actual payment ID
                    },
                });

                // Clear cart
                await db.cartItem.deleteMany({
                    where: {
                        cart: {
                            userId: order.userId,
                        },
                    },
                });

                revalidatePath("/cart");
                revalidatePath("/profile");

                return { success: true, message: "Payment verified successfully" };
            }
        }

        return { success: false, error: "Payment verification failed" };
    } catch (error) {
        console.error("Error verifying payment:", error);
        return { success: false, error: "Failed to verify payment" };
    }
}

/**
 * Get order details
 */
export async function getOrderById(orderId: string) {
    try {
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

        return order;
    } catch (error) {
        console.error("Error fetching order:", error);
        return null;
    }
}
