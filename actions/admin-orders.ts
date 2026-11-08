"use server";

import Stripe from "stripe";
import Razorpay from "razorpay";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { releaseOrderStock } from "@/lib/checkout/stock";
import {
  verifyDispatchAllowed,
  triggerStage2ReadyForDispatch,
  triggerStage3PostDelivery,
  markInstallmentPaid,
} from "@/lib/milestone-plan/service";
import {
  sendOrderConfirmationEmail,
  sendPaymentReceivedEmail,
  sendWireInstructionsEmail,
  sendOrderShippedEmail,
  sendRefundIssuedEmail,
  sendOrderCancelledEmail,
} from "@/lib/checkout/order-emails";
import { recordAttributionOnOrderPaid, reverseCommission } from "@/lib/referral/service";

/**
 * 1. Fetch full admin order details with payments, refunds, and audit event timeline
 */
export async function getAdminOrderDetails(orderId: string) {
  try {
    await requireAdmin();

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                images: { select: { url: true }, take: 1 },
              },
            },
            variant: true,
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
        },
        refunds: {
          orderBy: { createdAt: "desc" },
        },
        events: {
          orderBy: { createdAt: "desc" },
        },
        paymentPlan: {
          include: {
            installments: { orderBy: { stage: "asc" } },
            events: { orderBy: { createdAt: "desc" } },
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    return {
      success: true,
      order: {
        ...order,
        subtotal: Number(order.subtotal),
        discountTotal: Number(order.discountTotal),
        shippingTotal: Number(order.shippingTotal),
        taxTotal: Number(order.taxTotal),
        totalAmount: Number(order.totalAmount),
        fxRate: order.fxRate ? Number(order.fxRate) : null,
        items: order.items.map((i) => ({
          ...i,
          price: Number(i.price),
        })),
        payments: order.payments.map((p) => ({
          ...p,
          amount: Number(p.amount),
        })),
        refunds: order.refunds.map((r) => ({
          ...r,
          amount: Number(r.amount),
        })),
      },
    };
  } catch (err: any) {
    console.error("Error fetching admin order details:", err);
    return { success: false, error: err.message || "Failed to load order" };
  }
}

/**
 * 2. Process Full or Partial Refund via Provider API + Restore Stock
 */
export async function refundOrderAction(input: {
  orderId: string;
  amount: number;
  reason: string;
  restoreStock: boolean;
}) {
  try {
    const adminSession = await requireAdmin();

    const order = await db.order.findUnique({
      where: { id: input.orderId },
      include: {
        payments: { where: { status: "PAID" }, take: 1 },
        refunds: true,
      },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    if (input.amount <= 0) {
      return { success: false, error: "Refund amount must be greater than zero." };
    }

    const currentTotalRefunded = order.refunds.reduce((acc, r) => acc + Number(r.amount), 0);
    const orderTotal = Number(order.totalAmount);
    const maxRefundable = Math.max(0, orderTotal - currentTotalRefunded);

    if (input.amount > maxRefundable) {
      return {
        success: false,
        error: `Maximum refundable amount is ${order.currency} ${maxRefundable.toFixed(2)}.`,
      };
    }

    let providerRefundId: string | null = null;
    const provider = order.paymentProvider?.toLowerCase();

    // 1. Process Stripe Refund
    if (provider === "stripe" && order.paymentId) {
      try {
        const stripeMethod = await db.paymentMethod.findUnique({ where: { provider: "stripe" } });
        const creds = stripeMethod?.credentials as any;
        const secretKey =
          creds?.secretKey ||
          (stripeMethod?.isTestMode ? process.env.STRIPE_TEST_SECRET_KEY : process.env.STRIPE_LIVE_SECRET_KEY) ||
          process.env.STRIPE_SECRET_KEY;

        if (secretKey) {
          const stripe = new Stripe(secretKey, { apiVersion: "2025-02-24.acacia" as any });
          const isZeroDecimal = ["JPY", "KRW"].includes((order.currency || "INR").toUpperCase());
          const stripeAmount = isZeroDecimal ? Math.round(input.amount) : Math.round(input.amount * 100);

          const refund = await stripe.refunds.create({
            payment_intent: order.paymentId,
            amount: stripeAmount,
            reason: "requested_by_customer",
          });
          providerRefundId = refund.id;
        }
      } catch (stErr: any) {
        console.error("Stripe refund API error:", stErr);
        return { success: false, error: `Stripe refund failed: ${stErr.message}` };
      }
    }

    // 2. Process Razorpay Refund
    if (provider === "razorpay" && order.paymentId) {
      try {
        const rzpMethod = await db.paymentMethod.findUnique({ where: { provider: "razorpay" } });
        const creds = rzpMethod?.credentials as any;
        const keyId =
          creds?.keyId ||
          (rzpMethod?.isTestMode ? process.env.RAZORPAY_TEST_KEY_ID : process.env.RAZORPAY_LIVE_KEY_ID) ||
          process.env.RAZORPAY_KEY_ID;
        const keySecret =
          creds?.keySecret ||
          (rzpMethod?.isTestMode ? process.env.RAZORPAY_TEST_KEY_SECRET : process.env.RAZORPAY_LIVE_KEY_SECRET) ||
          process.env.RAZORPAY_KEY_SECRET;

        if (keyId && keySecret) {
          const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
          const rzpAmount = Math.round(input.amount * 100);
          const refundRes: any = await (razorpay.payments as any).refund(order.paymentId, {
            amount: rzpAmount,
            notes: { reason: input.reason },
          });
          providerRefundId = refundRes.id;
        }
      } catch (rzpErr: any) {
        console.error("Razorpay refund API error:", rzpErr);
        return { success: false, error: `Razorpay refund failed: ${rzpErr.message}` };
      }
    }

    // 3. Atomically record refund in database
    const newTotalRefunded = currentTotalRefunded + input.amount;
    const isFullRefund = newTotalRefunded >= orderTotal;

    await db.$transaction(async (tx) => {
      // Create OrderRefund row
      await tx.orderRefund.create({
        data: {
          orderId: order.id,
          amount: input.amount,
          currency: order.currency,
          reason: input.reason,
          providerRefundId: providerRefundId || `MANUAL-${Date.now()}`,
          createdBy: adminSession.userId,
        },
      });

      // Update Order payment status & main status
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
          status: isFullRefund ? "CANCELLED" : order.status,
        },
      });

      // Restore inventory stock if chosen
      if (input.restoreStock) {
        await releaseOrderStock(order.id, tx);
      }

      // Record Audit Event
      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          type: "REFUNDED",
          actor: "ADMIN",
          data: {
            amount: input.amount,
            currency: order.currency,
            isFullRefund,
            reason: input.reason,
            providerRefundId,
            stockRestored: input.restoreStock,
          },
        },
      });
    });

    // Send customer notification email asynchronously
    sendRefundIssuedEmail(order.id, {
      amount: input.amount,
      currency: order.currency,
      reason: input.reason,
    }).catch(console.error);

    // Reverse associated referral commission proportionally
    reverseCommission({
      orderId: order.id,
      refundAmount: input.amount,
      reason: `Admin refund: ${input.reason || "Manual refund issued"}`,
      actor: adminSession.userId,
    }).catch((err) => console.error("[Referral Reversal Error]:", err));

    revalidatePath(`/admin/orders/${order.id}`);
    revalidatePath(`/orders/${order.id}`);

    return {
      success: true,
      message: `Successfully refunded ${order.currency} ${input.amount.toFixed(2)}${input.restoreStock ? " and restored inventory." : "."}`,
    };
  } catch (err: any) {
    console.error("Error in refundOrderAction:", err);
    return { success: false, error: err.message || "Failed to process refund" };
  }
}

/**
 * 3. Mark Offline / Bank Wire Order As Paid
 */
export async function markWireOrderPaidAction(input: {
  orderId: string;
  referenceNumber: string;
  amountPaid?: number;
  notes?: string;
}) {
  try {
    const adminSession = await requireAdmin();

    const order = await db.order.findUnique({
      where: { id: input.orderId },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    const amount = input.amountPaid ?? Number(order.totalAmount);

    await db.$transaction(async (tx) => {
      // Update order status
      await tx.order.update({
        where: { id: order.id },
        data: {
          isPaid: true,
          paymentStatus: "PAID",
          status: "PROCESSING",
          fulfillmentStatus: "PROCESSING",
          paymentId: input.referenceNumber.trim(),
        },
      });

      // Create OrderPayment row
      await tx.orderPayment.create({
        data: {
          orderId: order.id,
          provider: "wire",
          providerPaymentId: input.referenceNumber.trim(),
          amount: amount,
          currency: order.currency,
          status: "PAID",
          rawEventId: input.notes || "Manual Admin Wire Verification",
        },
      });

      // Record Audit Event
      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          type: "WIRE_PAYMENT_VERIFIED",
          actor: "ADMIN",
          data: {
            referenceNumber: input.referenceNumber.trim(),
            amount,
            notes: input.notes,
            verifiedBy: adminSession.userId,
          },
        },
      });
    });

    // Send Payment Received confirmation email
    sendPaymentReceivedEmail(order.id).catch(console.error);

    // Accrue referral commission if order used a referral promo code
    if (order.couponCode) {
      recordAttributionOnOrderPaid({
        orderId: order.id,
        referralCode: order.couponCode,
      }).catch((err) => console.error("[Referral Attribution Error]:", err));
    }

    revalidatePath(`/admin/orders/${order.id}`);
    revalidatePath(`/orders/${order.id}`);

    return { success: true, message: "Order marked as paid and customer notified." };
  } catch (err: any) {
    console.error("Error marking wire as paid:", err);
    return { success: false, error: err.message || "Failed to verify wire payment" };
  }
}

/**
 * 4. Update Shipping Tracking Information & Notify Customer
 */
export async function updateOrderTrackingAndFulfillAction(input: {
  orderId: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  notifyCustomer: boolean;
}) {
  try {
    await requireAdmin();

    const order = await db.order.findUnique({
      where: { id: input.orderId },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    // Enforce Milestone Dispatch Guard: Order cannot be shipped if Stage 2 is unpaid
    const dispatchCheck = await verifyDispatchAllowed(order.id);
    if (!dispatchCheck.allowed) {
      return {
        success: false,
        error: dispatchCheck.reason || "Dispatch is blocked. Milestone Stage 2 (40% Pre-Dispatch) has not been paid.",
      };
    }

    const estDate = input.estimatedDelivery ? new Date(input.estimatedDelivery) : undefined;

    await db.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          trackingNumber: input.trackingNumber.trim(),
          estimatedDelivery: estDate,
          status: "SHIPPED",
          fulfillmentStatus: "SHIPPED",
        },
      });

      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          type: "TRACKING_UPDATED",
          actor: "ADMIN",
          data: {
            carrier: input.carrier,
            trackingNumber: input.trackingNumber.trim(),
            trackingUrl: input.trackingUrl,
            estimatedDelivery: input.estimatedDelivery,
            customerNotified: input.notifyCustomer,
          },
        },
      });
    });

    if (input.notifyCustomer) {
      sendOrderShippedEmail(order.id, {
        carrier: input.carrier,
        trackingNumber: input.trackingNumber.trim(),
        trackingUrl: input.trackingUrl,
      }).catch(console.error);
    }

    revalidatePath(`/admin/orders/${order.id}`);
    revalidatePath(`/orders/${order.id}`);

    return { success: true, message: "Tracking updated and order marked as shipped." };
  } catch (err: any) {
    console.error("Error updating tracking:", err);
    return { success: false, error: err.message || "Failed to update tracking" };
  }
}

/**
 * 5. Cancel Order with Inventory Release
 */
export async function cancelOrderAction(input: {
  orderId: string;
  reason: string;
  restoreStock: boolean;
}) {
  try {
    const adminSession = await requireAdmin();

    const order = await db.order.findUnique({
      where: { id: input.orderId },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    if (order.status === "CANCELLED") {
      return { success: false, error: "Order is already cancelled." };
    }

    await db.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          fulfillmentStatus: "CANCELLED",
        },
      });

      if (input.restoreStock) {
        await releaseOrderStock(order.id, tx);
      }

      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          type: "ORDER_CANCELLED",
          actor: "ADMIN",
          data: {
            reason: input.reason,
            stockRestored: input.restoreStock,
            cancelledBy: adminSession.userId,
          },
        },
      });
    });

    sendOrderCancelledEmail(order.id, input.reason).catch(console.error);

    // Reverse associated referral commission
    reverseCommission({
      orderId: order.id,
      reason: input.reason || "Order cancelled by administrator",
      actor: adminSession.userId,
    }).catch((err) => console.error("[Referral Reversal Error]:", err));

    revalidatePath(`/admin/orders/${order.id}`);
    revalidatePath(`/orders/${order.id}`);

    return {
      success: true,
      message: `Order #${order.orderNumber} cancelled${input.restoreStock ? " and stock restored." : "."}`,
    };
  } catch (err: any) {
    console.error("Error cancelling order:", err);
    return { success: false, error: err.message || "Failed to cancel order" };
  }
}

/**
 * 6. Resend Customer Notification Email On Demand
 */
export async function resendCustomerEmailAction(input: {
  orderId: string;
  type: "confirmation" | "wire" | "payment" | "shipped" | "cancelled";
}) {
  try {
    await requireAdmin();

    const order = await db.order.findUnique({ where: { id: input.orderId } });
    if (!order) return { success: false, error: "Order not found" };

    let res: any;
    if (input.type === "confirmation") {
      res = await sendOrderConfirmationEmail(order.id);
    } else if (input.type === "wire") {
      res = await sendWireInstructionsEmail(order.id);
    } else if (input.type === "payment") {
      res = await sendPaymentReceivedEmail(order.id);
    } else if (input.type === "shipped") {
      res = await sendOrderShippedEmail(order.id, {
        carrier: "Express Courier",
        trackingNumber: order.trackingNumber || "PENDING",
      });
    } else if (input.type === "cancelled") {
      res = await sendOrderCancelledEmail(order.id, "Administrative request");
    }

    if (res?.success) {
      return { success: true, message: `Dispatched ${input.type} email to customer.` };
    } else {
      return { success: false, error: res?.error || "Failed to dispatch email." };
    }
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}


/**
 * 7. Admin Action: Trigger Milestone Stage 2 (Ready for Dispatch)
 */
export async function triggerMilestoneStage2Action(orderId: string) {
  try {
    const adminSession = await requireAdmin();
    const result = await triggerStage2ReadyForDispatch(orderId, adminSession.userId);
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/orders/${orderId}`);
    return {
      success: true,
      message: "Stage 2 triggered successfully! Payment link generated and customer notified.",
      token: (result as any).token,
    };
  } catch (err: any) {
    console.error("Error triggering Stage 2:", err);
    return { success: false, error: err.message || "Failed to trigger Stage 2." };
  }
}

/**
 * 8. Admin Action: Trigger Milestone Stage 3 (Delivery Confirmed)
 */
export async function triggerMilestoneStage3Action(orderId: string) {
  try {
    const adminSession = await requireAdmin();
    const result = await triggerStage3PostDelivery(orderId, adminSession.userId);
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/orders/${orderId}`);
    return {
      success: true,
      message: "Stage 3 triggered successfully! 7-day post-delivery link generated and emailed.",
      token: (result as any).token,
    };
  } catch (err: any) {
    console.error("Error triggering Stage 3:", err);
    return { success: false, error: err.message || "Failed to trigger Stage 3." };
  }
}

/**
 * 9. Admin Action: Get Brand-Tailored WhatsApp Concierge Text for Milestone Links
 */
export async function getMilestoneWhatsAppTextAction(orderId: string, stage: number) {
  try {
    await requireAdmin();
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        paymentPlan: {
          include: {
            installments: true,
          },
        },
      },
    });

    if (!order || !order.paymentPlan) {
      return { success: false, error: "Milestone plan not found for this order." };
    }

    const installment = order.paymentPlan.installments.find((i: any) => i.stage === stage);
    if (!installment || !installment.paymentLinkToken) {
      return { success: false, error: `Stage ${stage} payment link token is not yet generated.` };
    }

    const customerName = order.user?.firstName || "Valued Collector";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://knotiqrugs.com";
    const paymentUrl = `${appUrl}/checkout/milestone/${installment.paymentLinkToken}`;
    const amountFormatted = `${order.currency} ${Number(installment.amountDecimal).toLocaleString("en-IN")}`;

    let messageText = "";
    if (stage === 2) {
      messageText = `Namaste ${customerName},\n\nGreetings from Knotiq Rugs Atelier. Your bespoke rug for Order #${order.orderNumber} has successfully passed our master weaver quality inspection and is now crated for dispatch.\n\nAs per our 3-stage milestone agreement, please settle Stage 2 (40% Pre-Dispatch: ${amountFormatted}) using your secure link below:\n${paymentUrl}\n\nOnce settled, insured air dispatch will be initiated immediately with live courier tracking.\n\nWarm regards,\nKnotiq Rugs Concierge`;
    } else {
      messageText = `Namaste ${customerName},\n\nGreetings from Knotiq Rugs Atelier. We trust your rug for Order #${order.orderNumber} has arrived safely and is illuminating your living space.\n\nAs per our milestone agreement, your final 10% completion installment (${amountFormatted}) is due within 7 days:\n${paymentUrl}\n\nThank you for championing authentic Bhadohi craft.\n\nWarm regards,\nKnotiq Rugs Concierge`;
    }

    return {
      success: true,
      whatsappText: messageText,
      paymentUrl,
      phone: order.phone || order.user?.phone || "",
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to generate WhatsApp copy." };
  }
}

/**
 * 10. Admin Action: Mark Milestone Installment Paid Manually (Offline Wire / Cheque)
 */
export async function markMilestoneInstallmentPaidAction(input: {
  installmentId: string;
  referenceNumber: string;
  notes?: string;
}) {
  try {
    const adminSession = await requireAdmin();

    const installment = await (db as any).paymentInstallment.findUnique({
      where: { id: input.installmentId },
      include: { plan: true },
    });

    if (!installment) {
      return { success: false, error: "Installment not found." };
    }

    await markInstallmentPaid({
      installmentId: input.installmentId,
      paymentId: input.referenceNumber.trim(),
      provider: "wire" as any,
    });

    await (db as any).paymentPlanEvent.create({
      data: {
        planId: installment.planId,
        actor: "ADMIN",
        actorId: adminSession.userId,
        type: `STAGE_${installment.stage}_MANUAL_PAID`,
        metadata: {
          referenceNumber: input.referenceNumber.trim(),
          notes: input.notes,
        },
      },
    });

    revalidatePath(`/admin/orders/${installment.plan.orderId}`);
    revalidatePath(`/orders/${installment.plan.orderId}`);

    return { success: true, message: `Stage ${installment.stage} marked as paid successfully.` };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to mark installment paid." };
  }
}
