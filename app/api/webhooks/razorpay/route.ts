import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { releaseOrderStock } from "@/lib/checkout/stock";
import { sendPaymentReceivedEmail } from "@/lib/checkout/order-emails";
import { markRoomPreviewPaid } from "@/lib/room-preview/service";
import { markInstallmentPaid } from "@/lib/milestone-plan/service";
import { decryptString } from "@/lib/security/crypto-vault";

export const runtime = "nodejs";

/**
 * Razorpay Webhook Handler
 * - Verifies HMAC SHA256 signature on raw request body using timingSafeEqual
 * - Enforces idempotency via WebhookEvent table
 * - Handles payment.captured, order.paid, payment.failed, refund.processed
 * - Atomically marks order paid, records OrderPayment & OrderEvent, clears cart
 * - Releases reserved stock on failed payments
 */
export async function POST(req: NextRequest) {
    try {
        const rawBody = await req.text();
        const signature = req.headers.get("x-razorpay-signature");

        if (!signature) {
            return NextResponse.json({ error: "Missing x-razorpay-signature header" }, { status: 400 });
        }

        // Fetch Razorpay configuration & webhook secret
        const razorpayConfig = await db.paymentMethod.findUnique({
            where: { provider: "razorpay" },
        });

        const credentials = razorpayConfig?.credentials as { keySecret?: string; webhookSecret?: string } | null;
        const rawSecret = credentials?.webhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || credentials?.keySecret;
        const webhookSecret = rawSecret ? decryptString(rawSecret) : null;

        if (!webhookSecret) {
            console.error("[Razorpay Webhook] RAZORPAY_WEBHOOK_SECRET is not configured");
            return NextResponse.json({ error: "Razorpay webhook secret not configured" }, { status: 500 });
        }

        // 1. Timing-safe HMAC verification
        const expectedSignature = crypto
            .createHmac("sha256", webhookSecret)
            .update(rawBody)
            .digest("hex");

        const expectedBuf = Buffer.from(expectedSignature, "utf8");
        const receivedBuf = Buffer.from(signature, "utf8");

        const isValid =
            expectedBuf.length === receivedBuf.length &&
            crypto.timingSafeEqual(expectedBuf, receivedBuf);

        if (!isValid) {
            console.error("[Razorpay Webhook] Invalid webhook signature");
            return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
        }

        const payload = JSON.parse(rawBody);
        const eventType = payload.event as string;
        // Deterministic event ID across retries (x-razorpay-event-id header, payload.event_id, or SHA-256 payload hash)
        const headerEventId = req.headers.get("x-razorpay-event-id");
        const eventId =
            headerEventId ||
            (payload.event_id as string) ||
            (payload.account_id && payload.event && payload.created_at
                ? `${payload.account_id}_${payload.event}_${payload.created_at}`
                : `rzp_${eventType}_${crypto.createHash("sha256").update(rawBody).digest("hex").slice(0, 32)}`);

        // 2. Idempotency Check
        const existingEvent = await (db as any).webhookEvent.findUnique({
            where: { id: eventId },
        });

        if (existingEvent) {
            return NextResponse.json({ status: "ok", idempotent: true }, { status: 200 });
        }

        // Record incoming webhook event
        await (db as any).webhookEvent.create({
            data: {
                id: eventId,
                provider: "razorpay",
                type: eventType,
                receivedAt: new Date(),
            },
        });

        // 3. Process events
        switch (eventType) {
            case "payment.captured":
            case "order.paid": {
                const payment = payload.payload?.payment?.entity;
                const razorpayOrderId = payment?.order_id || payload.payload?.order?.entity?.id;
                const orderIdFromNotes = payment?.notes?.orderId || payload.payload?.order?.entity?.notes?.orderId;

                // Check if payment is for a Room Preview ($2) order
                const notes = payment?.notes || payload.payload?.order?.entity?.notes || {};
                const roomPreviewId = notes.roomPreviewId || null;
                const roomPreviewPublicId = notes.publicId || null;

                if (notes.type === 'room_preview' || roomPreviewId || roomPreviewPublicId) {
                    await markRoomPreviewPaid({
                        id: roomPreviewId || undefined,
                        publicId: roomPreviewPublicId || undefined,
                        paymentId: payment?.id || eventId,
                        paymentProvider: 'razorpay',
                        paymentOrderId: razorpayOrderId,
                    });
                    break;
                }

                // Find matching internal order
                let order = null;
                if (orderIdFromNotes) {
                    order = await db.order.findUnique({ where: { id: orderIdFromNotes } });
                } else if (razorpayOrderId) {
                    order = await db.order.findFirst({ where: { paymentId: razorpayOrderId } });
                }

                if (!order) {
                    console.warn(`[Razorpay Webhook] Order not found for payment ${payment?.id} or rzp_order ${razorpayOrderId}`);
                    break;
                }

                const isMilestone = notes.paymentPlanType === "MILESTONE_50_40_10" || Boolean(notes.stage) || (order as any).paymentMode === "MILESTONE";
                const stageNum = notes.stage ? parseInt(notes.stage, 10) : 1;
                const installmentId = (notes.installmentId as string) || undefined;

                if (isMilestone) {
                    const paidAmount = payment?.amount ? payment.amount / 100 : Number(order.totalAmount);
                    const paidCurrency = payment?.currency ? payment.currency.toUpperCase() : "INR";

                    await markInstallmentPaid({
                        installmentId,
                        orderId: order.id,
                        stage: stageNum,
                        paymentId: payment?.id || razorpayOrderId,
                        provider: "razorpay",
                    });

                    await (db as any).orderPayment.create({
                        data: {
                            orderId: order.id,
                            provider: "razorpay",
                            providerPaymentId: payment?.id || razorpayOrderId,
                            amount: paidAmount,
                            currency: paidCurrency,
                            status: "PAID",
                            rawEventId: eventId,
                        },
                    });

                    await (db as any).orderEvent.create({
                        data: {
                            orderId: order.id,
                            type: "MILESTONE_INSTALLMENT_PAID",
                            actor: "WEBHOOK",
                            data: {
                                stage: stageNum,
                                provider: "razorpay",
                                paymentId: payment?.id,
                                razorpayOrderId,
                                amount: paidAmount,
                                currency: paidCurrency,
                                eventId,
                            },
                        },
                    });

                    if (stageNum === 1 && order.userId) {
                        await (db as any).cartItem.deleteMany({
                            where: { cart: { userId: order.userId } },
                        });
                    }
                    break;
                }

                if (!order.isPaid) {
                    const expectedPaise = Math.round(Number(order.totalAmount) * 100);
                    const receivedPaise = payment?.amount ? Number(payment.amount) : expectedPaise;
                    const paidCurrency = payment?.currency ? payment.currency.toUpperCase() : "INR";
                    const paidAmount = receivedPaise / 100;

                    if (paidCurrency !== "INR" || receivedPaise < expectedPaise) {
                        console.error(
                            `[Razorpay Webhook] Amount or currency mismatch on order ${order.id}: expected ${expectedPaise} INR, received ${receivedPaise} ${paidCurrency}`
                        );
                        await (db as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: "PAYMENT_MISMATCH_SUSPECTED",
                                actor: "WEBHOOK",
                                data: {
                                    expectedPaise,
                                    receivedPaise,
                                    paidCurrency,
                                    paymentId: payment?.id,
                                    eventId,
                                },
                            },
                        });
                        break;
                    }

                    await db.$transaction(async (tx) => {
                        await (tx as any).order.update({
                            where: { id: order.id },
                            data: {
                                isPaid: true,
                                paymentStatus: "PAID",
                                status: "PROCESSING",
                                paymentId: payment?.id || razorpayOrderId,
                            },
                        });

                        await (tx as any).orderPayment.create({
                            data: {
                                orderId: order.id,
                                provider: "razorpay",
                                providerPaymentId: payment?.id || razorpayOrderId,
                                amount: paidAmount,
                                currency: paidCurrency,
                                status: "PAID",
                                rawEventId: eventId,
                            },
                        });

                        await (tx as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: "PAYMENT_CAPTURED",
                                actor: "WEBHOOK",
                                data: {
                                    provider: "razorpay",
                                    paymentId: payment?.id,
                                    razorpayOrderId,
                                    amount: paidAmount,
                                    currency: paidCurrency,
                                    eventId,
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

                    sendPaymentReceivedEmail(order.id).catch(console.error);
                }
                break;
            }

            case "payment.failed": {
                const payment = payload.payload?.payment?.entity;
                const razorpayOrderId = payment?.order_id;
                const orderIdFromNotes = payment?.notes?.orderId;

                let order = null;
                if (orderIdFromNotes) {
                    order = await db.order.findUnique({ where: { id: orderIdFromNotes } });
                } else if (razorpayOrderId) {
                    order = await db.order.findFirst({ where: { paymentId: razorpayOrderId } });
                }

                if (order && !order.isPaid) {
                    await db.$transaction(async (tx) => {
                        await (tx as any).order.update({
                            where: { id: order.id },
                            data: {
                                paymentStatus: "FAILED",
                            },
                        });

                        await (tx as any).orderPayment.create({
                            data: {
                                orderId: order.id,
                                provider: "razorpay",
                                providerPaymentId: payment?.id || null,
                                amount: (payment?.amount || 0) / 100,
                                currency: payment?.currency?.toUpperCase() || "INR",
                                status: "FAILED",
                                rawEventId: eventId,
                            },
                        });

                        await (tx as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: "PAYMENT_FAILED",
                                actor: "WEBHOOK",
                                data: {
                                    errorDescription: payment?.error_description || "Razorpay payment authorization failed",
                                    eventId,
                                },
                            },
                        });
                    });

                    // Release reserved inventory
                    await releaseOrderStock(order.id);
                }
                break;
            }

            case "refund.processed": {
                const refund = payload.payload?.refund?.entity;
                const paymentId = refund?.payment_id;

                if (paymentId) {
                    const order = await db.order.findFirst({
                        where: { paymentId },
                    });

                    if (order) {
                        const refundAmount = (refund.amount || 0) / 100;

                        await db.$transaction(async (tx) => {
                            await (tx as any).order.update({
                                where: { id: order.id },
                                data: {
                                    paymentStatus: "REFUNDED",
                                    status: "CANCELLED",
                                },
                            });

                            await (tx as any).orderRefund.create({
                                data: {
                                    orderId: order.id,
                                    paymentId,
                                    amount: refundAmount,
                                    currency: refund.currency?.toUpperCase() || "INR",
                                    reason: refund.notes?.reason || "Razorpay Webhook Refund",
                                    providerRefundId: refund.id,
                                    createdBy: "RAZORPAY_WEBHOOK",
                                },
                            });

                            await (tx as any).orderEvent.create({
                                data: {
                                    orderId: order.id,
                                    type: "REFUNDED",
                                    actor: "WEBHOOK",
                                    data: {
                                        refundId: refund.id,
                                        amount: refundAmount,
                                        eventId,
                                    },
                                },
                            });
                        });
                    }
                }
                break;
            }

            case "payment.authorized": {
                const payment = payload.payload?.payment?.entity;
                const razorpayOrderId = payment?.order_id;
                const orderIdFromNotes = payment?.notes?.orderId;
                const order = await db.order.findFirst({
                    where: {
                        OR: [
                            { paymentId: razorpayOrderId },
                            ...(orderIdFromNotes ? [{ id: orderIdFromNotes }] : []),
                        ],
                    },
                });

                if (order && !order.isPaid) {
                    await (db as any).orderEvent.create({
                        data: {
                            orderId: order.id,
                            type: "PAYMENT_AUTHORIZED",
                            actor: "WEBHOOK",
                            data: {
                                paymentId: payment?.id,
                                amount: (payment?.amount || 0) / 100,
                                currency: payment?.currency?.toUpperCase() || "INR",
                                eventId,
                            },
                        },
                    });
                }
                break;
            }

            case "refund.failed": {
                const refund = payload.payload?.refund?.entity;
                const paymentId = refund?.payment_id;
                if (paymentId) {
                    const order = await db.order.findFirst({ where: { paymentId } });
                    if (order) {
                        await (db as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: "REFUND_FAILED",
                                actor: "WEBHOOK",
                                data: {
                                    refundId: refund?.id,
                                    paymentId,
                                    amount: (refund?.amount || 0) / 100,
                                    eventId,
                                },
                            },
                        });
                    }
                }
                break;
            }

            case "payment.dispute.created": {
                const dispute = payload.payload?.dispute?.entity;
                const paymentId = dispute?.payment_id;
                if (paymentId) {
                    const order = await db.order.findFirst({ where: { paymentId } });
                    if (order) {
                        await (db as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: "DISPUTE_OPENED",
                                actor: "WEBHOOK",
                                data: {
                                    disputeId: dispute?.id,
                                    amount: (dispute?.amount || 0) / 100,
                                    currency: dispute?.currency?.toUpperCase() || "INR",
                                    reasonCode: dispute?.reason_code,
                                    status: dispute?.status,
                                    eventId,
                                },
                            },
                        });
                    }
                }
                break;
            }

            case "payment.dispute.won":
            case "payment.dispute.lost": {
                const dispute = payload.payload?.dispute?.entity;
                const paymentId = dispute?.payment_id;
                if (paymentId) {
                    const order = await db.order.findFirst({ where: { paymentId } });
                    if (order) {
                        const won = eventType === "payment.dispute.won";
                        await (db as any).orderEvent.create({
                            data: {
                                orderId: order.id,
                                type: won ? "DISPUTE_WON" : "DISPUTE_LOST",
                                actor: "WEBHOOK",
                                data: {
                                    disputeId: dispute?.id,
                                    status: dispute?.status,
                                    amount: (dispute?.amount || 0) / 100,
                                    eventId,
                                },
                            },
                        });
                    }
                }
                break;
            }

            default:
                break;
        }

        // Mark event processed
        await (db as any).webhookEvent.update({
            where: { id: eventId },
            data: { processedAt: new Date() },
        });

        return NextResponse.json({ status: "ok" }, { status: 200 });
    } catch (error: any) {
        console.error("[Razorpay Webhook] Processing error:", error);
        return NextResponse.json({ error: error.message || "Internal webhook error" }, { status: 500 });
    }
}
