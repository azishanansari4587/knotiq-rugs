import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { calculateCommission, calculateReversal, roundMoney } from "./commission";
import { evaluateReferralEligibility } from "./eligibility";
import { DEFAULT_APPROVAL_WINDOW_DAYS } from "./constants";
import {
  CommissionStatus,
  CommissionLedgerType,
  ReferralAttributionSource,
  ReferralNotificationChannel,
  ReferralNotificationStatus,
} from "./types";

/**
 * Derives financial balances from the append-only CommissionLedger for a referrer.
 */
export async function getReferrerBalance(referrerId: string) {
  const [ledgerEntries, pendingAttributions] = await Promise.all([
    db.commissionLedger.findMany({
      where: { referrerId },
      orderBy: { createdAt: "desc" },
    }),
    db.referralAttribution.findMany({
      where: { referrerId, status: CommissionStatus.PENDING },
      select: { commissionAmountInr: true },
    }),
  ]);

  let availableBalanceInr = 0;
  let paidBalanceInr = 0;
  let lifetimeEarnedInr = 0;

  for (const entry of ledgerEntries) {
    const amtInr = Number(entry.amountInr);
    if (entry.type === CommissionLedgerType.APPROVAL) {
      availableBalanceInr += amtInr;
      lifetimeEarnedInr += amtInr;
    } else if (entry.type === CommissionLedgerType.PAYOUT) {
      availableBalanceInr -= Math.abs(amtInr);
      paidBalanceInr += Math.abs(amtInr);
    } else if (entry.type === CommissionLedgerType.REVERSAL) {
      availableBalanceInr -= Math.abs(amtInr);
    } else if (entry.type === CommissionLedgerType.ADJUSTMENT) {
      availableBalanceInr += amtInr;
    }
  }

  const pendingBalanceInr = pendingAttributions.reduce(
    (sum, a) => sum + Number(a.commissionAmountInr),
    0
  );

  return {
    availableBalanceInr: roundMoney(availableBalanceInr),
    pendingBalanceInr: roundMoney(pendingBalanceInr),
    paidBalanceInr: roundMoney(paidBalanceInr),
    lifetimeEarnedInr: roundMoney(lifetimeEarnedInr),
    recentLedger: ledgerEntries.slice(0, 50),
  };
}

/**
 * Records attribution and initial PENDING commission accrual when an order is paid.
 * Designed to be idempotent and safe within a database transaction.
 */
export async function recordAttributionOnOrderPaid(params: {
  orderId: string;
  referralCode: string;
  source?: ReferralAttributionSource;
  clickId?: string | null;
}) {
  const { orderId, referralCode, source = ReferralAttributionSource.MANUAL, clickId } = params;
  const cleanCode = referralCode.trim().toUpperCase();

  // 1. Fetch order with items
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      referralAttribution: true,
    },
  });

  if (!order) {
    throw new Error(`Order ${orderId} not found`);
  }

  // Idempotency: if already attributed, do not duplicate
  if (order.referralAttribution) {
    return order.referralAttribution;
  }

  // 2. Find matching referral code
  const referralCodeRecord = await db.referralCode.findFirst({
    where: { code: cleanCode },
    include: { referrer: true, coupon: true },
  });

  if (!referralCodeRecord) {
    // If not a referral promo code, skip gracefully
    return null;
  }

  const { referrer } = referralCodeRecord;

  // 3. Evaluate eligible lines and commission
  const lineItems = order.items.map((item) => ({
    productId: item.productId || undefined,
    variantId: item.variantId,
    name: item.name,
    price: Number(item.price),
    quantity: item.quantity,
  }));

  const orderCurrency = order.currency || "INR";
  const orderFx = order.fxRate ? Number(order.fxRate) : 1.0;

  const commissionData = calculateCommission({
    eligibleSubtotal: Number(order.subtotal),
    buyerDiscountPct: Number(referralCodeRecord.buyerDiscountPct),
    commissionPct: Number(referralCodeRecord.commissionPct),
    currency: orderCurrency,
    fxRate: orderFx,
  });

  // Calculate hold window (14 days from now)
  const approvalDueDate = new Date();
  approvalDueDate.setDate(approvalDueDate.getDate() + DEFAULT_APPROVAL_WINDOW_DAYS);

  // 4. Execute atomic transaction
  return await db.$transaction(async (tx) => {
    // Re-check order within transaction lock
    const existingAttr = await tx.referralAttribution.findUnique({
      where: { orderId },
    });
    if (existingAttr) return existingAttr;

    // Get current balance snapshot
    const lastEntry = await tx.commissionLedger.findFirst({
      where: { referrerId: referrer.id },
      orderBy: { createdAt: "desc" },
      select: { runningBalanceInr: true },
    });
    const currentRunningBalanceInr = lastEntry ? Number(lastEntry.runningBalanceInr) : 0;

    // Create attribution record
    const attribution = await tx.referralAttribution.create({
      data: {
        orderId,
        referralCodeId: referralCodeRecord.id,
        referrerId: referrer.id,
        buyerEmail: order.email,
        buyerUserId: order.userId,
        source,
        clickId: clickId || null,
        discountAmount: new Prisma.Decimal(commissionData.discountAmount),
        commissionBase: new Prisma.Decimal(commissionData.commissionBase),
        commissionAmount: new Prisma.Decimal(commissionData.commissionAmount),
        commissionBaseInr: new Prisma.Decimal(commissionData.commissionBaseInr),
        commissionAmountInr: new Prisma.Decimal(commissionData.commissionAmountInr),
        currency: orderCurrency,
        fxRate: new Prisma.Decimal(orderFx),
        status: CommissionStatus.PENDING,
        approvalDueDate,
      },
    });

    // Create ACCRUAL entry in ledger
    await tx.commissionLedger.create({
      data: {
        referrerId: referrer.id,
        attributionId: attribution.id,
        orderId,
        type: CommissionLedgerType.ACCRUAL,
        amount: new Prisma.Decimal(commissionData.commissionAmount),
        amountInr: new Prisma.Decimal(commissionData.commissionAmountInr),
        currency: orderCurrency,
        runningBalanceInr: new Prisma.Decimal(currentRunningBalanceInr), // Running balance reflects available balance; accrual is pending
        reason: `Commission accrued for Order #${order.orderNumber} (Pending return window)`,
        createdBy: "SYSTEM",
      },
    });

    // Increment code usage
    await tx.referralCode.update({
      where: { id: referralCodeRecord.id },
      data: { usageCount: { increment: 1 } },
    });

    // If clickId is present, mark ReferralClick converted
    if (clickId) {
      await tx.referralClick.updateMany({
        where: { id: clickId },
        data: { converted: true, convertedOrderId: orderId },
      });
    }

    // Queue Notifications with guaranteed unique dedupeKey
    const emailDedupeKey = `${orderId}_${referrer.id}_ORDER_PAID_COMMISSION_EMAIL`;
    const whatsappDedupeKey = `${orderId}_${referrer.id}_ORDER_PAID_COMMISSION_WHATSAPP`;

    await tx.referralNotification.upsert({
      where: { dedupeKey: emailDedupeKey },
      create: {
        referrerId: referrer.id,
        orderId,
        channel: ReferralNotificationChannel.EMAIL,
        event: "ORDER_PAID_COMMISSION",
        dedupeKey: emailDedupeKey,
        recipient: referrer.email,
        status: ReferralNotificationStatus.QUEUED,
        payload: {
          orderNumber: order.orderNumber,
          commissionAmount: commissionData.commissionAmount,
          currency: orderCurrency,
          commissionAmountInr: commissionData.commissionAmountInr,
        },
      },
      update: {},
    });

    if (referrer.whatsappOptIn && referrer.phone) {
      await tx.referralNotification.upsert({
        where: { dedupeKey: whatsappDedupeKey },
        create: {
          referrerId: referrer.id,
          orderId,
          channel: ReferralNotificationChannel.WHATSAPP,
          event: "ORDER_PAID_COMMISSION",
          dedupeKey: whatsappDedupeKey,
          recipient: referrer.phone,
          status: ReferralNotificationStatus.QUEUED,
          payload: {
            orderNumber: order.orderNumber,
            commissionAmount: commissionData.commissionAmount,
            currency: orderCurrency,
            commissionAmountInr: commissionData.commissionAmountInr,
          },
        },
        update: {},
      });
    }

    return attribution;
  });
}

/**
 * Approves a pending commission after the 14-day hold period has elapsed or via manual admin action.
 */
export async function approveCommission(attributionId: string, approvedBy: string = "SYSTEM") {
  const attribution = await db.referralAttribution.findUnique({
    where: { id: attributionId },
    include: { order: true, referrer: true },
  });

  if (!attribution) {
    throw new Error(`Attribution ${attributionId} not found`);
  }

  if (attribution.status !== CommissionStatus.PENDING) {
    throw new Error(`Attribution is in status ${attribution.status}, cannot approve`);
  }

  return await db.$transaction(async (tx) => {
    // 1. Update attribution status
    const updated = await tx.referralAttribution.update({
      where: { id: attributionId },
      data: {
        status: CommissionStatus.APPROVED,
        approvedAt: new Date(),
      },
    });

    // 2. Fetch last balance snapshot
    const lastEntry = await tx.commissionLedger.findFirst({
      where: { referrerId: attribution.referrerId },
      orderBy: { createdAt: "desc" },
      select: { runningBalanceInr: true },
    });

    const previousBalance = lastEntry ? Number(lastEntry.runningBalanceInr) : 0;
    const newBalance = roundMoney(previousBalance + Number(attribution.commissionAmountInr));

    // 3. Create APPROVAL entry in ledger
    await tx.commissionLedger.create({
      data: {
        referrerId: attribution.referrerId,
        attributionId: attribution.id,
        orderId: attribution.orderId,
        type: CommissionLedgerType.APPROVAL,
        amount: attribution.commissionAmount,
        amountInr: attribution.commissionAmountInr,
        currency: attribution.currency,
        runningBalanceInr: new Prisma.Decimal(newBalance),
        reason: `Commission approved for Order #${attribution.order.orderNumber} by ${approvedBy}`,
        createdBy: approvedBy,
      },
    });

    return updated;
  });
}

/**
 * Reverses a commission due to order cancellation, refund, or return.
 */
export async function reverseCommission(params: {
  orderId: string;
  refundAmount?: number;
  reason?: string;
  actor?: string;
}) {
  const { orderId, refundAmount, reason = "Order refunded", actor = "SYSTEM" } = params;

  const attribution = await db.referralAttribution.findUnique({
    where: { orderId },
    include: { order: true },
  });

  if (!attribution || attribution.status === CommissionStatus.REVERSED) {
    return null;
  }

  const orderTotal = Number(attribution.order.totalAmount);
  const reversalCalc = calculateReversal({
    originalCommission: Number(attribution.commissionAmount),
    originalCommissionInr: Number(attribution.commissionAmountInr),
    refundAmount: refundAmount ?? orderTotal,
    orderTotalAmount: orderTotal,
  });

  return await db.$transaction(async (tx) => {
    // Update attribution status
    await tx.referralAttribution.update({
      where: { id: attribution.id },
      data: {
        status: reversalCalc.isFullReversal ? CommissionStatus.REVERSED : attribution.status,
        reversedAt: new Date(),
        reversalReason: reason,
      },
    });

    // Fetch last balance snapshot
    const lastEntry = await tx.commissionLedger.findFirst({
      where: { referrerId: attribution.referrerId },
      orderBy: { createdAt: "desc" },
      select: { runningBalanceInr: true },
    });

    const previousBalance = lastEntry ? Number(lastEntry.runningBalanceInr) : 0;
    // Reverse from balance if previously approved
    const isApproved = attribution.status === CommissionStatus.APPROVED;
    const newBalance = isApproved
      ? roundMoney(Math.max(0, previousBalance - reversalCalc.reversalAmountInr))
      : previousBalance;

    // Create REVERSAL entry in ledger
    await tx.commissionLedger.create({
      data: {
        referrerId: attribution.referrerId,
        attributionId: attribution.id,
        orderId: attribution.orderId,
        type: CommissionLedgerType.REVERSAL,
        amount: new Prisma.Decimal(-reversalCalc.reversalAmount),
        amountInr: new Prisma.Decimal(-reversalCalc.reversalAmountInr),
        currency: attribution.currency,
        runningBalanceInr: new Prisma.Decimal(newBalance),
        reason: `Commission reversal for Order #${attribution.order.orderNumber}: ${reason}`,
        createdBy: actor,
      },
    });

    return attribution;
  });
}

/**
 * Records a completed payout to a referrer and writes the negative PAYOUT ledger entry.
 */
export async function recordPayout(params: {
  referrerId: string;
  amount: number;
  currency?: string;
  method: string;
  reference: string;
  note?: string | null;
  paidBy: string;
}) {
  const { referrerId, amount, currency = "INR", method, reference, note, paidBy } = params;

  const referrer = await db.referrer.findUnique({
    where: { id: referrerId },
  });

  if (!referrer) {
    throw new Error(`Referrer ${referrerId} not found`);
  }

  // Calculate INR equivalent (payouts are normalized in INR)
  const amountInr = roundMoney(amount);

  return await db.$transaction(async (tx) => {
    // 1. Create Payout row
    const payout = await tx.payout.create({
      data: {
        referrerId,
        amount: new Prisma.Decimal(amount),
        amountInr: new Prisma.Decimal(amountInr),
        currency,
        method,
        reference,
        status: "PAID",
        note,
        paidBy,
      },
    });

    // 2. Fetch last balance snapshot
    const lastEntry = await tx.commissionLedger.findFirst({
      where: { referrerId },
      orderBy: { createdAt: "desc" },
      select: { runningBalanceInr: true },
    });

    const previousBalance = lastEntry ? Number(lastEntry.runningBalanceInr) : 0;
    const newBalance = roundMoney(previousBalance - amountInr);

    // 3. Create negative PAYOUT entry in ledger
    await tx.commissionLedger.create({
      data: {
        referrerId,
        payoutId: payout.id,
        type: CommissionLedgerType.PAYOUT,
        amount: new Prisma.Decimal(-amount),
        amountInr: new Prisma.Decimal(-amountInr),
        currency,
        runningBalanceInr: new Prisma.Decimal(newBalance),
        reason: `Payout #${payout.payoutNumber} processed via ${method} (Ref: ${reference})`,
        createdBy: paidBy,
      },
    });

    // 4. Mark associated approved attributions as PAID up to the payout amount
    const approvedAttributions = await tx.referralAttribution.findMany({
      where: { referrerId, status: CommissionStatus.APPROVED },
      orderBy: { approvedAt: "asc" },
    });

    let remainingToMark = amountInr;
    for (const attr of approvedAttributions) {
      if (remainingToMark <= 0) break;
      const attrAmt = Number(attr.commissionAmountInr);
      if (remainingToMark >= attrAmt) {
        await tx.referralAttribution.update({
          where: { id: attr.id },
          data: { status: CommissionStatus.PAID, paidAt: new Date() },
        });
        remainingToMark -= attrAmt;
      }
    }

    return payout;
  });
}
