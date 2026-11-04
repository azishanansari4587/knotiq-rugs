import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/lib/db";
import { releaseOrderStock } from "@/lib/checkout/stock";
import { sendPaymentReceivedEmail } from "@/lib/checkout/order-emails";
import { markRoomPreviewPaid } from "@/lib/room-preview/service";
import { markInstallmentPaid } from "@/lib/milestone-plan/service";
import { decryptString } from "@/lib/security/crypto-vault";

export const runtime = "nodejs";

/**
 * Stripe Webhook Handler
 * - Verifies Stripe signature on raw request body
 * - Enforces idempotency via WebhookEvent table
 * - Handles payment_intent.succeeded, payment_intent.payment_failed, charge.refunded
 * - Atomically marks order paid, records OrderPayment & OrderEvent, clears cart
 * - Releases reserved stock on failed payments
 */
export async function POST(req: NextRequest) {
    try {
        const rawBody = await req.text();
        const signature = req.headers.get("stripe-signature");

        if (!signature) {
            return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
        }

        // Fetch Stripe configuration & webhook secret
        const stripeConfig = await db.paymentMethod.findUnique({
            where: { provider: "stripe" },
        });

        const credentials = stripeConfig?.credentials as { secretKey?: string; webhookSecret?: string } | null;
        const secretKey = credentials?.secretKey
            ? decryptString(credentials.secretKey)
            : process.env.STRIPE_SECRET_KEY;
        const webhookSecret = credentials?.webhookSecret
            ? decryptString(credentials.webhookSecret)
            : process.env.STRIPE_WEBHOOK_SECRET;

        if (!secretKey) {
            console.error("[Stripe Webhook] Stripe secretKey is missing from configuration");
            return NextResponse.json({ error: "Stripe configuration missing" }, { status: 500 });
        }

        if (!webhookSecret) {
            console.error("[Stripe Webhook] STRIPE_WEBHOOK_SECRET is missing");
            return NextResponse.json({ error: "Stripe webhook secret not configured" }, { status: 500 });
        }

        const stripe = new Stripe(secretKey, {
            apiVersion: "2026-01-28.clover",
        });

        // 1. Cryptographic signature verification
        let event: Stripe.Event;
        try {
            event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
        } catch (err: any) {
            console.error(`[Stripe Webhook] Signature verification failed: ${err.message}`);
            return NextResponse.json({ error: `Signature verification failed: ${err.message}` }, { status: 400 });
        }

        // 2. Idempotency Check via WebhookEvent table
        const existingEvent = await (db as any).webhookEvent.findUnique({
            where: { id: event.id },
        });

        if (existingEvent) {
            // Already processed this event ID safely
            return NextResponse.json({ received: true, idempotent: true }, { status: 200 });
        }

        // Record incoming webhook event
        await (db as any).webhookEvent.create({
            data: {
                id: event.id,
                provider: "stripe",
                type: event.type,
                receivedAt: new Date(),
            },
        });

        // 3. Process event types
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object as Stripe.Checkout.Session;
                const roomPreviewId = (session.metadata?.roomPreviewId as string) || null;
                const roomPreviewPublicId = (session.metadata?.publicId as string) || null;
                if (session.metadata?.type === "room_preview" || roomPreviewId || roomPreviewPublicId) {
                    await markRoomPreviewPaid({
                        id: roomPreviewId || undefined,
                        publicId: roomPreviewPublicId || undefined,
                        paymentId: (session.payment_intent as string) || session.id,
                        paymentProvider: "stripe",
                    });
                }
                return NextResponse.json({ received: true, type: event.type }, { status: 200 });
            }
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                // Check if this payment is for a Room Preview ($2) order
                const roomPreviewId = (paymentIntent.metadata?.roomPreviewId as string) || null;
                const roomPreviewPublicId = (paymentIntent.metadata?.publicId as string) || null;
                if (paymentIntent.metadata?.type === 'room_preview' || roomPreviewId || roomPreviewPublicId) {
                    await markRoomPreviewPaid({
                        id: roomPreviewId || undefined,
                        publicId: roomPreviewPublicId || undefined,
                        paymentId: paymentIntent.id,
                        paymentProvider: 'stripe',
                    });
                    break;
                }

                // Check if this payment is for an 18" x 18" Sample Swatch ($45) order
                const swatchInquiryId = (paymentIntent.metadata?.inquiryId as string) || null;
                if (paymentIntent.metadata?.type === 'swatch_order' && swatchInquiryId) {
                    try {
                        const inq = await db.contactInquiry.findUnique({ where: { id: swatchInquiryId } });
                        const isAlreadyPaid = inq && (inq.inquiryType === "SWATCH_ORDER_PAID" || inq.message.includes("PAYMENT CONFIRMED"));
                        if (inq && !isAlreadyPaid) {
                            await db.contactInquiry.update({
                                where: { id: swatchInquiryId },
                                data: {
                                    inquiryType: "SWATCH_ORDER_PAID",
                                    status: "UNREAD",
                                    message: `${inq.message}\n\nPAYMENT CONFIRMED:\nPayment Provider: Stripe Webhook\nPayment Intent ID: ${paymentIntent.id}\nAmount Paid: $45.00 USD\nPaid At: ${new Date().toISOString()}`.trim(),
                                },
                            });
                        }
                    } catch (swatchErr) {
                        console.error("[Stripe Webhook] Error updating swatch payment:", swatchErr);
                    }
                    break;
                }

                const orderId = (paymentIntent.metadata?.orderId as string) || null;
                const isMilestone = paymentIntent.metadata?.paymentPlanType === "MILESTONE_50_40_10" || Boolean(paymentIntent.metadata?.stage);
                const stageNum = paymentIntent.metadata?.stage ? parseInt(paymentIntent.metadata.stage, 10) : 1;
                const installmentId = (paymentIntent.metadata?.installmentId as string) || undefined;

                if (!orderId) {
                    if (isMilestone && installmentId) {
                        await markInstallmentPaid({
                            installmentId,
                            stage: stageNum,
                            paymentId: paymentIntent.id,
                            provider: "stripe",
                        });
                    }
                    console.warn(`[Stripe Webhook] payment_intent.succeeded missing metadata.orderId (pi: ${paymentIntent.id})`);
                    break;
                }

                if (isMilestone) {
                    await markInstallmentPaid({
                        installmentId,
                        orderId: orderId || undefined,
                        stage: stageNum,
                        paymentId: paymentIntent.id,
                        provider: "stripe",
                    });

                    if (orderId) {
                        await (db as any).orderPayment.create({
                            data: {
                                orderId,
                                provider: "stripe",
                                providerPaymentId: paymentIntent.id,
                                amount: paymentIntent.amount / 100,
                                currency: paymentIntent.currency.toUpperCase(),
                                status: "PAID",
                                rawEventId: event.id,
                            },
                        });

                        await (db as any).orderEvent.create({
                            data: {
                                orderId,
                                type: "MILESTONE_INSTALLMENT_PAID",
                                actor: "WEBHOOK",
                                data: {
                                    stage: stageNum,
                                    provider: "stripe",
                                    paymentIntentId: paymentIntent.id,
                                    amount: paymentIntent.amount / 100,
                                    currency: paymentIntent.currency.toUpperCase(),
                                    eventId: event.id,
                                },
                            },
                        });

                        if (stageNum === 1) {
                            const milestoneOrder = await db.order.findUnique({ where: { id: orderId } });
                            if (milestoneOrder?.userId) {
                                await (db as any).cartItem.deleteMany({
                                    where: { cart: { userId: milestoneOrder.userId } },
                                });
                            }
                        }
                    }
                    break;
                }

                const order = await db.order.findUnique({
                    where: { id: orderId },
                    include: { user: true },
                });

                if (!order) {
                    console.error(`[Stripe Webhook] Order ${orderId} not found for payment_intent ${paymentIntent.id}`);
                    break;
                }

                // Currency & Amount parity verification
                const isZeroDecimal = ["JPY", "KRW"].includes((order.currency || "INR").toUpperCase());
                const expectedCents = isZeroDecimal ? Math.round(Number(order.totalAmount)) : Math.round(Number(order.totalAmount) * 100);

                if (
                    paymentIntent.currency.toUpperCase() !== (order.currency || "INR").toUpperCase() ||
                    paymentIntent.amount < expectedCents
                ) {
                    console.error(
                        `[Stripe Webhook] Amount/currency mismatch on order ${orderId}: expected ${expectedCents} ${(order.currency || "INR")}, received ${paymentIntent.amount} ${paymentIntent.currency}`
                    );
                    await (db as any).orderEvent.create({
                        data: {
                            orderId,
                            type: "PAYMENT_MISMATCH_SUSPECTED",
                            actor: "WEBHOOK",
                            data: {
                                expectedAmountCents: expectedCents,
                                receivedAmount: paymentIntent.amount,
                                expectedCurrency: order.currency,
                                receivedCurrency: paymentIntent.currency,
                                paymentIntentId: paymentIntent.id,
                                eventId: event.id,
                            },
                        },
                    });
                    break;
                }

                // If not already marked paid, update order and audit trail
                if (!order.isPaid) {
                    await db.$transaction(async (tx) => {
                        // Mark Order Paid
                        await (tx as any).order.update({
                            where: { id: orderId },
                            data: {
                                isPaid: true,
                                paymentStatus: "PAID",
                                status: "PROCESSING",
                                paymentId: paymentIntent.id,
                            },
                        });

                        // Record OrderPayment
                        await (tx as any).orderPayment.create({
                            data: {
                                orderId,
                                provider: "stripe",
                                providerPaymentId: paymentIntent.id,
                                amount: paymentIntent.amount / 100,
                                currency: paymentIntent.currency.toUpperCase(),
                                status: "PAID",
                                rawEventId: event.id,
                            },
                        });

                        // Log OrderEvent
                        await (tx as any).orderEvent.create({
                            data: {
                                orderId,
                                type: "PAYMENT_CAPTURED",
                                actor: "WEBHOOK",
                                data: {
                                    provider: "stripe",
                                    paymentIntentId: paymentIntent.id,
                                    amount: paymentIntent.amount / 100,
                                    currency: paymentIntent.currency.toUpperCase(),
                                    eventId: event.id,
                                },
                            },
                        });

                        // Clear customer's cart
                        if (order.userId) {
                            await (tx as any).cartItem.deleteMany({
                                where: {
                                    cart: {
                                        userId: order.userId,
                                    },
                                },
                            });
                        }
                    });

                    sendPaymentReceivedEmail(orderId).catch(console.error);
                }
                break;
            }

            case "payment_intent.payment_failed": {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = (paymentIntent.metadata?.orderId as string) || null;

                if (orderId) {
                    const order = await db.order.findUnique({ where: { id: orderId } });
                    if (order && !order.isPaid) {
                        await db.$transaction(async (tx) => {
                            await (tx as any).order.update({
                                where: { id: orderId },
                                data: {
                                    paymentStatus: "FAILED",
                                },
                            });

                            await (tx as any).orderPayment.create({
                                data: {
                                    orderId,
                                    provider: "stripe",
                                    providerPaymentId: paymentIntent.id,
                                    amount: paymentIntent.amount / 100,
                                    currency: paymentIntent.currency.toUpperCase(),
                                    status: "FAILED",
                                    rawEventId: event.id,
                                },
                            });

                            await (tx as any).orderEvent.create({
                                data: {
                                    orderId,
                                    type: "PAYMENT_FAILED",
                                    actor: "WEBHOOK",
                                    data: {
                                        errorMessage: paymentIntent.last_payment_error?.message || "Payment authorization failed",
                                        eventId: event.id,
                                    },
                                },
                            });
                        });

                        // Release stock on payment failure
                        await releaseOrderStock(orderId);
                    }
                }
                break;
            }

            case "charge.refunded": {
                const charge = event.data.object as Stripe.Charge;
                const paymentIntentId = typeof charge.payment_intent === "string" ? charge.payment_intent : null;

                if (paymentIntentId) {
                    const order = await db.order.findFirst({
                        where: { paymentId: paymentIntentId },
                    });

                    if (order) {
                        const isFullRefund = charge.refunded;
                        const refundedAmount = charge.amount_refunded / 100;

                        await db.$transaction(async (tx) => {
                            await (tx as any).order.update({
                                where: { id: order.id },
                                data: {
                                    paymentStatus: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
                                    status: isFullRefund ? "CANCELLED" : order.status,
                                },
                            });

                            await (tx as any).orderRefund.create({
                                data: {
                                    orderId: order.id,
                                    paymentId: paymentIntentId,
                                    amount: refundedAmount,
                                    currency: charge.currency.toUpperCase(),
                                    reason: "Stripe Charge Refunded Webhook",
                                    providerRefundId: charge.id,
                                    createdBy: "STRIPE_WEBHOOK",
                                },
                            });

                            await (tx as any).orderEvent.create({
                                data: {
                                    orderId: order.id,
                                    type: "REFUNDED",
                                    actor: "WEBHOOK",
                                    data: {
                                        refundedAmount,
                                        isFullRefund,
                                        chargeId: charge.id,
                                        eventId: event.id,
                                    },
                                },
                            });
                        });
                    }
                }
                break;
            }

            case "payment_intent.processing": {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = (paymentIntent.metadata?.orderId as string) || null;
                if (orderId) {
                    await (db as any).orderEvent.create({
                        data: {
                            orderId,
                            type: "PAYMENT_PROCESSING",
                            actor: "WEBHOOK",
                            data: {
                                paymentIntentId: paymentIntent.id,
                                eventId: event.id,
                                message: "Payment authorization is currently processing asynchronously.",
                            },
                        },
                    });
                }
                break;
            }

            case "payment_intent.canceled": {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = (paymentIntent.metadata?.orderId as string) || null;
                if (orderId) {
                    const order = await db.order.findUnique({ where: { id: orderId } });
                    if (order && !order.isPaid) {
                        await db.$transaction(async (tx) => {
                            await (tx as any).order.update({
                                where: { id: orderId },
                                data: {
                                    paymentStatus: "EXPIRED",
                                    status: "CANCELLED",
                                },
                            });

                            await (tx as any).orderEvent.create({
                                data: {
                                    orderId,
                                    type: "PAYMENT_CANCELED",
                                    actor: "WEBHOOK",
                                    data: {
                                        paymentIntentId: paymentIntent.id,
                                        cancellationReason: paymentIntent.cancellation_reason,
                                        eventId: event.id,
                                    },
                                },
                            });
                        });
                        await releaseOrderStock(orderId);
                    }
                }
                break;
            }

            case "charge.dispute.created": {
                const dispute = event.data.object as Stripe.Dispute;
                const paymentIntentId = typeof dispute.payment_intent === "string" ? dispute.payment_intent : null;
                if (paymentIntentId) {
                    const order = await db.order.findFirst({ where: { paymentId: paymentIntentId } });
                    if (order) {
                        await (db as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: "DISPUTE_OPENED",
                                actor: "WEBHOOK",
                                data: {
                                    disputeId: dispute.id,
                                    amount: dispute.amount / 100,
                                    currency: dispute.currency.toUpperCase(),
                                    reason: dispute.reason,
                                    status: dispute.status,
                                    evidenceDueBy: dispute.evidence_details?.due_by,
                                    eventId: event.id,
                                },
                            },
                        });
                    }
                }
                break;
            }

            case "charge.dispute.closed": {
                const dispute = event.data.object as Stripe.Dispute;
                const paymentIntentId = typeof dispute.payment_intent === "string" ? dispute.payment_intent : null;
                if (paymentIntentId) {
                    const order = await db.order.findFirst({ where: { paymentId: paymentIntentId } });
                    if (order) {
                        const won = dispute.status === "won";
                        await (db as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: won ? "DISPUTE_WON" : "DISPUTE_LOST",
                                actor: "WEBHOOK",
                                data: {
                                    disputeId: dispute.id,
                                    status: dispute.status,
                                    amount: dispute.amount / 100,
                                    currency: dispute.currency.toUpperCase(),
                                    eventId: event.id,
                                },
                            },
                        });
                    }
                }
                break;
            }

            case "refund.failed":
            case "refund.updated": {
                const refund = event.data.object as Stripe.Refund;
                const paymentIntentId = typeof refund.payment_intent === "string" ? refund.payment_intent : null;
                if (paymentIntentId) {
                    const order = await db.order.findFirst({ where: { paymentId: paymentIntentId } });
                    if (order) {
                        await (db as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: event.type === "refund.failed" ? "REFUND_FAILED" : "REFUND_UPDATED",
                                actor: "WEBHOOK",
                                data: {
                                    refundId: refund.id,
                                    status: refund.status,
                                    failureReason: refund.failure_reason,
                                    eventId: event.id,
                                },
                            },
                        });
                    }
                }
                break;
            }

            default:
                // Other Stripe events acknowledged without modification
                break;
        }

        // Mark webhook event processed
        await (db as any).webhookEvent.update({
            where: { id: event.id },
            data: { processedAt: new Date() },
        });

        return NextResponse.json({ received: true }, { status: 200 });
    } catch (error: any) {
        console.error("[Stripe Webhook] Uncaught processing error:", error);
        return NextResponse.json({ error: error.message || "Internal webhook error" }, { status: 500 });
    }
}
