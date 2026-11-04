"use server";

import crypto from "crypto";
import Stripe from "stripe";
import Razorpay from "razorpay";
import { db } from "@/lib/db";
import { getInstallmentByToken, markInstallmentPaid } from "@/lib/milestone-plan/service";
import { INSTALLMENT_STATUS } from "@/lib/milestone-plan/constants";
import { revalidatePath } from "next/cache";

/**
 * Fetch installment details and context by secure unguessable token
 */
export async function getMilestoneInstallmentDetails(token: string) {
  try {
    if (!token || typeof token !== "string" || token.length < 16) {
      return { success: false, error: "Invalid payment link." };
    }

    const installment = await getInstallmentByToken(token);

    if (!installment) {
      return { success: false, error: "Payment installment link not found." };
    }

    if (installment.isExpired) {
      return {
        success: false,
        isExpired: true,
        error: "This secure milestone link has expired. Please contact the atelier concierge for a refreshed link.",
      };
    }

    const plan = installment.plan;
    const order = plan?.order;

    if (!order) {
      return { success: false, error: "Associated order not found." };
    }

    // Map stages summary
    const allInstallments = await (db as any).paymentInstallment.findMany({
      where: { planId: plan.id },
      orderBy: { stage: "asc" },
    });

    const paidCents = allInstallments
      .filter((i: any) => i.status === "PAID")
      .reduce((sum: number, i: any) => sum + (i.amountCents || 0), 0);
    const balanceCents = Math.max(0, (plan.totalCents || 0) - paidCents);

    return {
      success: true,
      installment: {
        id: installment.id,
        stage: installment.stage,
        stageEnum: installment.stageEnum,
        percent: installment.percent,
        amountDecimal: Number(installment.amountDecimal),
        amountCents: installment.amountCents,
        currency: installment.currency,
        status: installment.status,
        dueTrigger: installment.dueTrigger,
        dueAt: installment.dueAt ? installment.dueAt.toISOString() : null,
        paidAt: installment.paidAt ? installment.paidAt.toISOString() : null,
      },
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        currency: order.currency,
        totalAmount: Number(order.totalAmount),
        amountPaidDecimal: paidCents / 100,
        balanceDecimal: balanceCents / 100,
        status: order.status,
        customerName: order.user ? `${order.user.firstName || ""} ${order.user.lastName || ""}`.trim() : "Valued Collector",
        customerEmail: order.user?.email || order.email,
        items: (order.items || []).map((it: any) => ({
          name: it.name,
          size: it.size,
          color: it.color,
          quantity: it.quantity,
          price: Number(it.price),
          image: it.image,
        })),
      },
      stagesSummary: allInstallments.map((inst: any) => ({
        stage: inst.stage,
        percent: inst.percent,
        amountDecimal: Number(inst.amountDecimal),
        status: inst.status,
        dueTrigger: inst.dueTrigger,
      })),
    };
  } catch (error: any) {
    console.error("Error fetching milestone installment details:", error);
    return { success: false, error: error.message || "Failed to load installment details." };
  }
}

/**
 * Initiate Stripe PaymentIntent or Razorpay Order for a specific DUE installment
 */
export async function initiateInstallmentPayment(input: {
  token: string;
  provider: "stripe" | "razorpay";
}) {
  try {
    const installment = await getInstallmentByToken(input.token);

    if (!installment) {
      return { success: false, error: "Installment not found." };
    }

    if (installment.isExpired) {
      return { success: false, error: "Payment link has expired." };
    }

    if (installment.status === INSTALLMENT_STATUS.PAID) {
      return { success: false, error: "This installment has already been settled." };
    }

    const plan = installment.plan;
    const order = plan?.order;

    if (!order) {
      return { success: false, error: "Order not found." };
    }

    if (input.provider === "stripe") {
      const stripeConfig = await db.paymentMethod.findUnique({
        where: { provider: "stripe" },
      });

      if (!stripeConfig || !stripeConfig.isEnabled) {
        return { success: false, error: "Stripe payment gateway is currently unavailable." };
      }

      const credentials = stripeConfig.credentials as { secretKey?: string; publishableKey?: string } | null;
      if (!credentials?.secretKey || !credentials?.publishableKey) {
        return { success: false, error: "Stripe configuration incomplete." };
      }

      const stripe = new Stripe(credentials.secretKey, {
        apiVersion: "2026-01-28.clover",
      });

      const isZeroDecimal = ["JPY", "KRW"].includes(installment.currency.toUpperCase());
      const amountToCharge = isZeroDecimal
        ? Math.round(Number(installment.amountDecimal))
        : installment.amountCents;

      const stageLabels: Record<number, string> = {
        1: "Stage 1 (50% Deposit)",
        2: "Stage 2 (40% Pre-Dispatch)",
        3: "Stage 3 (10% Post-Delivery)",
      };

      const description = `Knotiq Rugs - Order #${order.orderNumber} - ${stageLabels[installment.stage] || `Stage ${installment.stage}`}`;

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountToCharge,
        currency: installment.currency.toLowerCase(),
        description,
        receipt_email: order.user?.email || order.email || undefined,
        metadata: {
          orderId: order.id,
          orderNumber: order.orderNumber.toString(),
          stage: installment.stage.toString(),
          installmentId: installment.id,
          paymentPlanType: "MILESTONE_50_40_10",
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        success: true,
        provider: "stripe" as const,
        clientSecret: paymentIntent.client_secret,
        publishableKey: credentials.publishableKey,
        amount: Number(installment.amountDecimal),
        currency: installment.currency,
      };
    } else if (input.provider === "razorpay") {
      const razorpayConfig = await db.paymentMethod.findUnique({
        where: { provider: "razorpay" },
      });

      if (!razorpayConfig || !razorpayConfig.isEnabled) {
        return { success: false, error: "Razorpay is currently unavailable." };
      }

      const credentials = razorpayConfig.credentials as { keyId?: string; keySecret?: string } | null;
      if (!credentials?.keyId || !credentials?.keySecret) {
        return { success: false, error: "Razorpay credentials not configured." };
      }

      const razorpay = new Razorpay({
        key_id: credentials.keyId,
        key_secret: credentials.keySecret,
      });

      const rzpOrder = await razorpay.orders.create({
        amount: installment.amountCents,
        currency: installment.currency.toUpperCase(),
        receipt: `${order.orderNumber}-S${installment.stage}`,
        notes: {
          orderId: order.id,
          orderNumber: order.orderNumber.toString(),
          stage: installment.stage.toString(),
          installmentId: installment.id,
          paymentPlanType: "MILESTONE_50_40_10",
        },
      });

      return {
        success: true,
        provider: "razorpay" as const,
        razorpayOrderId: rzpOrder.id,
        razorpayKeyId: credentials.keyId,
        amount: Number(installment.amountDecimal),
        currency: installment.currency,
      };
    }

    return { success: false, error: "Invalid payment provider selected." };
  } catch (error: any) {
    console.error("Error initiating installment payment:", error);
    return { success: false, error: error.message || "Failed to initiate payment." };
  }
}

/**
 * Client-side callback verification for Razorpay installment payments
 */
export async function verifyMilestoneRazorpayPayment(input: {
  token: string;
  paymentId: string;
  razorpayOrderId: string;
  signature: string;
}) {
  try {
    const installment = await getInstallmentByToken(input.token);
    if (!installment) {
      return { success: false, error: "Installment not found." };
    }

    const razorpayConfig = await db.paymentMethod.findUnique({
      where: { provider: "razorpay" },
    });

    const credentials = razorpayConfig?.credentials as { keyId?: string; keySecret?: string } | null;
    if (!credentials?.keySecret) {
      return { success: false, error: "Razorpay configuration missing." };
    }

    // Verify HMAC signature
    const generatedSignature = crypto
      .createHmac("sha256", credentials.keySecret)
      .update(`${input.razorpayOrderId}|${input.paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(generatedSignature, "utf8");
    const receivedBuf = Buffer.from(input.signature, "utf8");

    const isValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isValid) {
      return { success: false, error: "Invalid payment signature." };
    }

    // Mark installment paid idempotently
    await markInstallmentPaid({
      installmentId: installment.id,
      paymentId: input.paymentId,
      provider: "razorpay",
    });

    revalidatePath(`/checkout/milestone/${input.token}`);
    if (installment.plan?.orderId) {
      revalidatePath(`/orders/${installment.plan.orderId}`);
      revalidatePath(`/admin/orders/${installment.plan.orderId}`);
    }

    return { success: true, message: `Stage ${installment.stage} settled successfully.` };
  } catch (error: any) {
    console.error("Error verifying Razorpay milestone payment:", error);
    return { success: false, error: error.message || "Payment verification failed." };
  }
}

/**
 * Client-side callback verification for Stripe PaymentIntent installment payments
 */
export async function verifyMilestoneStripePayment(input: {
  token: string;
  paymentIntentId: string;
}) {
  try {
    const installment = await getInstallmentByToken(input.token);
    if (!installment) {
      return { success: false, error: "Installment not found." };
    }

    const stripeConfig = await db.paymentMethod.findUnique({
      where: { provider: "stripe" },
    });

    const credentials = stripeConfig?.credentials as { secretKey?: string } | null;
    if (!credentials?.secretKey) {
      return { success: false, error: "Stripe configuration missing." };
    }

    const stripe = new Stripe(credentials.secretKey, {
      apiVersion: "2026-01-28.clover",
    });

    const pi = await stripe.paymentIntents.retrieve(input.paymentIntentId);

    if (pi.status !== "succeeded") {
      return { success: false, error: `Payment intent status is ${pi.status}.` };
    }

    // Verify amount matches installment amount
    if (pi.amount !== installment.amountCents) {
      return { success: false, error: "Payment amount does not match installment obligation." };
    }

    // Mark installment paid idempotently
    await markInstallmentPaid({
      installmentId: installment.id,
      paymentId: pi.id,
      provider: "stripe",
    });

    revalidatePath(`/checkout/milestone/${input.token}`);
    if (installment.plan?.orderId) {
      revalidatePath(`/orders/${installment.plan.orderId}`);
      revalidatePath(`/admin/orders/${installment.plan.orderId}`);
    }

    return { success: true, message: `Stage ${installment.stage} settled successfully.` };
  } catch (error: any) {
    console.error("Error verifying Stripe milestone payment:", error);
    return { success: false, error: error.message || "Payment verification failed." };
  }
}

