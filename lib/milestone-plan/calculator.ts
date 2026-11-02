import { getMinorUnitMultiplier, getCurrencyDecimalPlaces } from "@/lib/checkout/pricing-engine";
import { MILESTONE_STAGES } from "./constants";

export interface MilestoneCalculationInput {
  totalAmount: number; // e.g. 1500.00
  currency: string;    // e.g. "USD", "INR", "JPY"
}

export interface MilestoneStageBreakdown {
  stage: 1 | 2 | 3;
  percent: number;
  amountCents: number;
  amountDecimal: number;
  title: string;
  dueTrigger: "ORDER_CONFIRMED" | "BEFORE_DISPATCH" | "AFTER_DELIVERY";
}

export interface MilestoneCalculationResult {
  totalCents: number;
  totalDecimal: number;
  currency: string;
  stages: [MilestoneStageBreakdown, MilestoneStageBreakdown, MilestoneStageBreakdown];
}

/**
 * Deterministic Milestone Split Calculator
 * - Stage 1 (Deposit): floor(50%)
 * - Stage 2 (Pre-Dispatch): floor(40%)
 * - Stage 3 (Final Balance): Remainder = total - (stage1 + stage2)
 * 
 * Mathematically guarantees:
 * stage1 + stage2 + stage3 === totalCents (0.00 drift across any currency)
 */
export function calculateMilestoneStages(
  input: MilestoneCalculationInput
): MilestoneCalculationResult {
  const currency = input.currency.toUpperCase();
  const multiplier = getMinorUnitMultiplier(currency);
  const decimals = getCurrencyDecimalPlaces(currency);

  const totalCents = Math.round(input.totalAmount * multiplier);

  // 1. Stage 1: 50%
  const stage1Cents = Math.floor(totalCents * 0.50);

  // 2. Stage 2: 40%
  const stage2Cents = Math.floor(totalCents * 0.40);

  // 3. Stage 3: Remaining 10% (captures any rounding delta)
  const stage3Cents = totalCents - (stage1Cents + stage2Cents);

  const centsArray = [stage1Cents, stage2Cents, stage3Cents] as const;

  const stages = MILESTONE_STAGES.map((s, idx) => {
    const cents = centsArray[idx];
    const decimal = Number((cents / multiplier).toFixed(decimals));
    return {
      stage: s.stage as 1 | 2 | 3,
      percent: s.percent,
      amountCents: cents,
      amountDecimal: decimal,
      title: s.title,
      dueTrigger: s.dueTrigger,
    };
  }) as [MilestoneStageBreakdown, MilestoneStageBreakdown, MilestoneStageBreakdown];

  return {
    totalCents,
    totalDecimal: Number((totalCents / multiplier).toFixed(decimals)),
    currency,
    stages,
  };
}

