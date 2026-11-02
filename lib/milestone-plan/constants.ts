/**
 * Knotiq Rugs — Milestone Payment Plan Constants & Configuration
 * 
 * Rules:
 * - 3-stage milestone: 50% deposit on order, 40% before dispatch, 10% after delivery.
 * - Standard-size catalog items only.
 * - Authenticated retail customers only (guest & trade excluded).
 */

export const MILESTONE_PLAN_TYPE = "MILESTONE_50_40_10" as const;

export const MILESTONE_STAGES = [
  {
    stage: 1,
    percent: 50,
    stageEnum: "STAGE_1_DEPOSIT" as const,
    dueTrigger: "ORDER_CONFIRMED" as const,
    title: "Order Confirmation Deposit",
    description: "Begins atelier yarn dyeing, loom warping, and hand-knotting.",
  },
  {
    stage: 2,
    percent: 40,
    stageEnum: "STAGE_2_PRE_DISPATCH" as const,
    dueTrigger: "BEFORE_DISPATCH" as const,
    title: "Pre-Dispatch Milestone",
    description: "Paid once hand-washing, shearing, and artisan inspection are complete.",
  },
  {
    stage: 3,
    percent: 10,
    stageEnum: "STAGE_3_DELIVERY" as const,
    dueTrigger: "AFTER_DELIVERY" as const,
    title: "Final Post-Delivery Balance",
    description: "Paid after your rug is safely received and inspected in your space.",
  },
] as const;

export const MILESTONE_PLAN_STATUS = {
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  DEFAULTED: "DEFAULTED",
  CANCELLED: "CANCELLED",
  REFUNDED: "REFUNDED",
} as const;

export const INSTALLMENT_STATUS = {
  SCHEDULED: "SCHEDULED",
  DUE: "DUE",
  PAYMENT_LINK_SENT: "PAYMENT_LINK_SENT",
  PAID: "PAID",
  FAILED: "FAILED",
  OVERDUE: "OVERDUE",
  WAIVED: "WAIVED",
  REFUNDED: "REFUNDED",
} as const;

// Default threshold settings (configurable in db.settings)
// All standard catalog sizes are valid regardless of minimum price (sample swatches excluded).
export const DEFAULT_MILESTONE_MIN_ORDER_USD = 0;
export const DEFAULT_MILESTONE_MAX_ORDER_USD = 15000;
export const MIN_ORDER_AMOUNT_USD = DEFAULT_MILESTONE_MIN_ORDER_USD;
export const MAX_ORDER_AMOUNT_USD = DEFAULT_MILESTONE_MAX_ORDER_USD;
export const DEFAULT_STAGE_3_DUE_DAYS_AFTER_DELIVERY = 7;
export const DEFAULT_PAYMENT_LINK_VALIDITY_DAYS = 14;
export const DEFAULT_GRACE_PERIOD_DAYS = 14;

export const DEFAULT_ELIGIBLE_COUNTRIES = [
  "US", "GB", "AE", "CA", "AU", "DE", "FR", "IT", "ES", "NL", "CH", "SE", "SG", "IN",
];

export const DISPATCH_BLOCKED_REASON =
  "Stage 2 milestone payment (40%) must be completed before order dispatch.";

export const MILESTONE_LEGAL_DISCLAIMER =
  "Pay in 3 stages: 50% on order confirmation, 40% before dispatch, and 10% after delivery. No extra fees or interest. Standard catalog sizes only.";
