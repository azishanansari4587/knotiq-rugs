import {
  DEFAULT_BUYER_DISCOUNT_PCT,
  DEFAULT_REFERRER_COMMISSION_PCT,
  MAX_COMBINED_DISCOUNT_CEILING_PCT,
} from "./constants";
import { convertOrderAmountToINR } from "../currency/fx";

export interface CommissionCalculationInput {
  eligibleSubtotal: number;
  buyerDiscountPct?: number;
  commissionPct?: number;
  maxDiscountCap?: number | null;
  currency?: string;
  fxRate?: number | null;
}

export interface CommissionCalculationOutput {
  buyerDiscountPct: number;
  commissionPct: number;
  discountAmount: number;
  commissionBase: number;
  commissionAmount: number;
  commissionBaseInr: number;
  commissionAmountInr: number;
  combinedPct: number;
  isMarginExceeded: boolean;
}

/**
 * Rounds a monetary amount to 2 decimal places (paise/cents).
 */
export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Pure calculation of buyer discount, net commission base, and referrer commission.
 *
 * Rules:
 * 1. Buyer discount = eligibleSubtotal * (buyerDiscountPct / 100), capped by maxDiscountCap if defined.
 * 2. Commission Base = Net merchandise value AFTER buyer discount, excluding shipping, taxes and duties.
 * 3. Referrer Commission = commissionBase * (commissionPct / 100).
 * 4. Normalizes to base INR using order FX rate.
 */
export function calculateCommission(
  input: CommissionCalculationInput
): CommissionCalculationOutput {
  const buyerDiscountPct = input.buyerDiscountPct ?? DEFAULT_BUYER_DISCOUNT_PCT;
  const commissionPct = input.commissionPct ?? DEFAULT_REFERRER_COMMISSION_PCT;
  const subtotal = Math.max(0, input.eligibleSubtotal);

  // 1. Calculate buyer discount
  let rawDiscount = (subtotal * buyerDiscountPct) / 100;
  if (input.maxDiscountCap && input.maxDiscountCap > 0) {
    rawDiscount = Math.min(rawDiscount, input.maxDiscountCap);
  }
  const discountAmount = roundMoney(rawDiscount);

  // 2. Calculate net merchandise commission base
  const commissionBase = roundMoney(Math.max(0, subtotal - discountAmount));

  // 3. Calculate referrer commission
  const rawCommission = (commissionBase * commissionPct) / 100;
  const commissionAmount = roundMoney(rawCommission);

  // 4. Combined discount percentage margin guard
  const combinedPct = roundMoney(buyerDiscountPct + commissionPct);
  const isMarginExceeded = combinedPct > MAX_COMBINED_DISCOUNT_CEILING_PCT;

  // 5. Convert to INR base
  const currency = input.currency || "INR";
  const fxRate = input.fxRate ?? 1.0;

  const commissionBaseInr = roundMoney(
    convertOrderAmountToINR({
      totalAmount: commissionBase,
      currency,
      fxRate,
    })
  );

  const commissionAmountInr = roundMoney(
    convertOrderAmountToINR({
      totalAmount: commissionAmount,
      currency,
      fxRate,
    })
  );

  return {
    buyerDiscountPct,
    commissionPct,
    discountAmount,
    commissionBase,
    commissionAmount,
    commissionBaseInr,
    commissionAmountInr,
    combinedPct,
    isMarginExceeded,
  };
}

/**
 * Calculates reversal amount for order refund or cancellation.
 * If partial refund, reverses proportionally to the refunded ratio of total merchandise.
 */
export function calculateReversal(params: {
  originalCommission: number;
  originalCommissionInr: number;
  refundAmount: number;
  orderTotalAmount: number;
}): { reversalAmount: number; reversalAmountInr: number; isFullReversal: boolean } {
  const { originalCommission, originalCommissionInr, refundAmount, orderTotalAmount } = params;

  if (refundAmount >= orderTotalAmount || refundAmount <= 0) {
    return {
      reversalAmount: originalCommission,
      reversalAmountInr: originalCommissionInr,
      isFullReversal: true,
    };
  }

  const ratio = Math.min(1.0, Math.max(0.0, refundAmount / orderTotalAmount));
  const reversalAmount = roundMoney(originalCommission * ratio);
  const reversalAmountInr = roundMoney(originalCommissionInr * ratio);

  return {
    reversalAmount,
    reversalAmountInr,
    isFullReversal: reversalAmount >= originalCommission,
  };
}
