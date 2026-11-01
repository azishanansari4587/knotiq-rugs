import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { calculateMilestoneStages } from "./calculator";
import {
  MILESTONE_PLAN_TYPE,
  MILESTONE_PLAN_STATUS,
  INSTALLMENT_STATUS,
  DISPATCH_BLOCKED_REASON,
  DEFAULT_PAYMENT_LINK_VALIDITY_DAYS,
  DEFAULT_STAGE_3_DUE_DAYS_AFTER_DELIVERY,
} from "./constants";
import {
  sendMilestonePlanConfirmedEmail,
  sendMilestoneStage2DueEmail,
  sendMilestoneStage3DueEmail,
} from "./emails";

/**
 * Creates the PaymentPlan and 3 PaymentInstallment records inside a Prisma transaction.
 */
export async function createPaymentPlanForOrder(
  tx: Prisma.TransactionClient,
  params: {
    orderId: string;
    userId: string;
    totalAmount: number;
    currency: string;
    clientIp?: string | null;
  }
) {
  const calculation = calculateMilestoneStages({
    totalAmount: params.totalAmount,
    currency: params.currency,
  });

  const stage1Token = crypto.randomBytes(32).toString("hex");

  const plan = await (tx as any).paymentPlan.create({
    data: {
      orderId: params.orderId,
      userId: params.userId,
      planType: MILESTONE_PLAN_TYPE,
      totalCents: calculation.totalCents,
      currency: calculation.currency,
      status: MILESTONE_PLAN_STATUS.ACTIVE,
      policySnapshot: {
        percentages: [50, 40, 10],
        termsVersion: "2026.1",
        consentedAt: new Date().toISOString(),
        clientIp: params.clientIp || "unknown",
      },
      installments: {
        create: calculation.stages.map((st) => ({
          stage: st.stage,
          stageEnum:
            st.stage === 1
              ? "STAGE_1_DEPOSIT"
              : st.stage === 2
              ? "STAGE_2_PRE_DISPATCH"
              : "STAGE_3_DELIVERY",
          percent: st.percent,
          amountCents: st.amountCents,
          amountDecimal: st.amountDecimal,
          currency: calculation.currency,
          status: st.stage === 1 ? INSTALLMENT_STATUS.DUE : INSTALLMENT_STATUS.SCHEDULED,
          dueTrigger: st.dueTrigger,
          paymentLinkToken: st.stage === 1 ? stage1Token : null,
          paymentLinkExpiry:
            st.stage === 1
              ? new Date(Date.now() + DEFAULT_PAYMENT_LINK_VALIDITY_DAYS * 24 * 60 * 60 * 1000)
              : null,
        })),
      },
      events: {
        create: {
          actor: "BUYER",
          type: "PLAN_CREATED",
          metadata: {
            totalCents: calculation.totalCents,
            currency: calculation.currency,
          },
        },
      },
    },
    include: {
      installments: true,
    },
  });

  // Update order with milestone flags and block dispatch pending Stage 2
  await (tx as any).order.update({
    where: { id: params.orderId },
    data: {
      paymentMode: "MILESTONE",
      amountPaidCents: 0,
      balanceCents: calculation.totalCents,
      dispatchBlockedReason: DISPATCH_BLOCKED_REASON,
    },
  });

  return plan;
}

/**
 * Idempotently marks an installment as paid and updates plan & order progression.
 */
export async function markInstallmentPaid(params: {
  installmentId?: string;
  orderId?: string;
  stage?: number;
  paymentId: string;
  provider: "stripe" | "razorpay";
}) {
  return await db.$transaction(async (tx) => {
    let installment: any;

    if (params.installmentId) {
      installment = await (tx as any).paymentInstallment.findUnique({
        where: { id: params.installmentId },
        include: { plan: { include: { order: true, installments: true } } },
      });
    } else if (params.orderId && params.stage) {
      installment = await (tx as any).paymentInstallment.findFirst({
        where: {
          plan: { orderId: params.orderId },
          stage: params.stage,
        },
        include: { plan: { include: { order: true, installments: true } } },
      });
    }

    if (!installment) {
      throw new Error("Installment not found for payment settlement.");
    }

    // Idempotency: Already paid
    if (installment.status === INSTALLMENT_STATUS.PAID) {
      return { success: true, idempotent: true, installment };
    }

    const updatedInstallment = await (tx as any).paymentInstallment.update({
      where: { id: installment.id },
      data: {
        status: INSTALLMENT_STATUS.PAID,
        paidAt: new Date(),
        paymentIntentId: params.paymentId,
        provider: params.provider,
      },
    });

    const plan = installment.plan;
    const currentPaidCents = (plan.order?.amountPaidCents || 0) + installment.amountCents;
    const remainingBalanceCents = Math.max(0, plan.totalCents - currentPaidCents);

    // Stage 1 Paid: Order confirmed and manufacturing starts
    if (installment.stage === 1) {
      await (tx as any).order.update({
        where: { id: plan.orderId },
        data: {
          isPaid: false, // full payment is false
          paymentStatus: "PARTIALLY_PAID",
          status: "PROCESSING",
          amountPaidCents: currentPaidCents,
          balanceCents: remainingBalanceCents,
        },
      });

      await (tx as any).paymentPlanEvent.create({
        data: {
          planId: plan.id,
          actor: "WEBHOOK",
          type: "STAGE_1_PAID",
          metadata: {
            amountCents: installment.amountCents,
            paymentId: params.paymentId,
          },
        },
      });

      sendMilestonePlanConfirmedEmail(plan.orderId).catch(console.error);
    }

    // Stage 2 Paid: 90% collected -> Dispatch lock is lifted!
    if (installment.stage === 2) {
      await (tx as any).order.update({
        where: { id: plan.orderId },
        data: {
          amountPaidCents: currentPaidCents,
          balanceCents: remainingBalanceCents,
          dispatchBlockedReason: null, // UNLOCKED FOR SHIPPING
        },
      });

      await (tx as any).paymentPlanEvent.create({
        data: {
          planId: plan.id,
          actor: "WEBHOOK",
          type: "STAGE_2_PAID_DISPATCH_UNLOCKED",
          metadata: {
            amountCents: installment.amountCents,
            paymentId: params.paymentId,
          },
        },
      });
    }

    // Stage 3 Paid: 100% collected -> Plan complete!
    if (installment.stage === 3) {
      await (tx as any).paymentPlan.update({
        where: { id: plan.id },
        data: {
          status: MILESTONE_PLAN_STATUS.COMPLETED,
        },
      });

      await (tx as any).order.update({
        where: { id: plan.orderId },
        data: {
          isPaid: true,
          paymentStatus: "PAID",
          amountPaidCents: currentPaidCents,
          balanceCents: 0,
        },
      });

      await (tx as any).paymentPlanEvent.create({
        data: {
          planId: plan.id,
          actor: "WEBHOOK",
          type: "PLAN_COMPLETED",
          metadata: {
            amountCents: installment.amountCents,
            paymentId: params.paymentId,
          },
        },
      });
    }

    return { success: true, installment: updatedInstallment };
  });
}

/**
 * Triggers Stage 2 when atelier confirms rug is ready for dispatch.
 * Generates an unguessable payment link and sends notifications.
 */
export async function triggerStage2ReadyForDispatch(orderId: string, actorId?: string) {
  const plan = await (db as any).paymentPlan.findUnique({
    where: { orderId },
    include: { installments: true },
  });

  if (!plan) throw new Error("Milestone plan not found for this order.");

  const stage2 = plan.installments.find((i: any) => i.stage === 2);
  if (!stage2) throw new Error("Stage 2 installment not found.");

  if (stage2.status === INSTALLMENT_STATUS.PAID) {
    return { success: true, alreadyPaid: true, stage2 };
  }

  const token = stage2.paymentLinkToken || crypto.randomBytes(32).toString("hex");
  const expiry = new Date(Date.now() + DEFAULT_PAYMENT_LINK_VALIDITY_DAYS * 24 * 60 * 60 * 1000);

  const updated = await (db as any).paymentInstallment.update({
    where: { id: stage2.id },
    data: {
      status: INSTALLMENT_STATUS.DUE,
      dueAt: new Date(),
      paymentLinkToken: token,
      paymentLinkExpiry: expiry,
    },
  });

  await (db as any).paymentPlanEvent.create({
    data: {
      planId: plan.id,
      actor: "ADMIN",
      actorId,
      type: "STAGE_2_TRIGGERED_READY_FOR_DISPATCH",
      metadata: {
        paymentLinkToken: token,
        dueAt: new Date().toISOString(),
      },
    },
  });

  sendMilestoneStage2DueEmail(orderId, token).catch(console.error);

  return { success: true, stage2: updated, token };
}

/**
 * Triggers Stage 3 when courier confirms delivery.
 * Sets due date = delivery + 7 days.
 */
export async function triggerStage3PostDelivery(orderId: string, actorId?: string) {
  const plan = await (db as any).paymentPlan.findUnique({
    where: { orderId },
    include: { installments: true },
  });

  if (!plan) throw new Error("Milestone plan not found for this order.");

  const stage3 = plan.installments.find((i: any) => i.stage === 3);
  if (!stage3) throw new Error("Stage 3 installment not found.");

  if (stage3.status === INSTALLMENT_STATUS.PAID) {
    return { success: true, alreadyPaid: true, stage3 };
  }

  const token = stage3.paymentLinkToken || crypto.randomBytes(32).toString("hex");
  const dueAt = new Date(Date.now() + DEFAULT_STAGE_3_DUE_DAYS_AFTER_DELIVERY * 24 * 60 * 60 * 1000);
  const expiry = new Date(Date.now() + (DEFAULT_STAGE_3_DUE_DAYS_AFTER_DELIVERY + 7) * 24 * 60 * 60 * 1000);

  const updated = await (db as any).paymentInstallment.update({
    where: { id: stage3.id },
    data: {
      status: INSTALLMENT_STATUS.DUE,
      dueAt,
      paymentLinkToken: token,
      paymentLinkExpiry: expiry,
    },
  });

  await (db as any).paymentPlanEvent.create({
    data: {
      planId: plan.id,
      actor: "ADMIN",
      actorId,
      type: "STAGE_3_TRIGGERED_POST_DELIVERY",
      metadata: {
        dueAt: dueAt.toISOString(),
        paymentLinkToken: token,
      },
    },
  });

  sendMilestoneStage3DueEmail(orderId, token).catch(console.error);

  return { success: true, stage3: updated, token };
}

/**
 * Server-side Dispatch Guard:
 * Blocks order from being marked SHIPPED if milestone Stage 2 is unpaid.
 */
export async function verifyDispatchAllowed(orderId: string): Promise<{
  allowed: boolean;
  reason?: string;
}> {
  const order = await (db as any).order.findUnique({
    where: { id: orderId },
    include: {
      paymentPlan: {
        include: {
          installments: true,
        },
      },
    },
  });

  if (!order) {
    return { allowed: false, reason: "Order not found." };
  }

  if (order.paymentMode !== "MILESTONE" || !order.paymentPlan) {
    // Normal full-payment order: proceed with standard checks
    return { allowed: true };
  }

  const stage2 = order.paymentPlan.installments.find((i: any) => i.stage === 2);
  if (!stage2 || stage2.status !== INSTALLMENT_STATUS.PAID) {
    return {
      allowed: false,
      reason: DISPATCH_BLOCKED_REASON,
    };
  }

  return { allowed: true };
}

/**
 * Fetches installment details by secure token.
 */
export async function getInstallmentByToken(token: string) {
  if (!token || typeof token !== "string") return null;

  const installment = await (db as any).paymentInstallment.findUnique({
    where: { paymentLinkToken: token },
    include: {
      plan: {
        include: {
          order: {
            include: {
              items: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
        },
      },
    },
  });

  if (!installment) return null;

  // Check token expiry
  if (installment.paymentLinkExpiry && new Date() > new Date(installment.paymentLinkExpiry)) {
    return { ...installment, isExpired: true };
  }

  return { ...installment, isExpired: false };
}

