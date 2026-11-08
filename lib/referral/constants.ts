/**
 * REFERRAL & INFLUENCER PROGRAM CONSTANTS
 *
 * NOTE: Unconfirmed business parameters are clearly flagged with TODO_CONFIRM
 * and can be overridden in database settings or per-referrer codes.
 */

// Buyer discount percentage applied at cart
// TODO_CONFIRM: Default buyer extra discount is 10%
export const DEFAULT_BUYER_DISCOUNT_PCT = 10.0;

// Referrer commission percentage paid out
// TODO_CONFIRM: Default influencer / referrer commission is 15%
export const DEFAULT_REFERRER_COMMISSION_PCT = 15.0;

// Maximum combined discount + commission margin ceiling guard
// TODO_CONFIRM: Warn admin if combined discount (e.g. 10% + 15% = 25%) exceeds 30%
export const MAX_COMBINED_DISCOUNT_CEILING_PCT = 30.0;

// Attribution cookie window in days
// TODO_CONFIRM: Cookie lifetime for referral links is 30 days
export const DEFAULT_COOKIE_ATTRIBUTION_WINDOW_DAYS = 30;

// Commission approval hold period (after order delivery)
// TODO_CONFIRM: Return window hold is 14 days post-delivery before commission moves PENDING -> APPROVED
export const DEFAULT_APPROVAL_WINDOW_DAYS = 14;

// Minimum payout threshold in INR base
// TODO_CONFIRM: Minimum threshold for payout processing is ₹1,000
export const DEFAULT_MIN_PAYOUT_INR = 1000.0;

// Cookie key for referral code storage
export const REFERRAL_COOKIE_NAME = "knotiq_ref_code";

// Supported currencies for multi-currency conversion
export const SUPPORTED_REFERRAL_CURRENCIES = [
  "INR",
  "AED",
  "GBP",
  "USD",
  "CAD",
  "AUD",
  "EUR",
] as const;

// Default rules for newly created referral codes
export const DEFAULT_REFERRAL_RULES = {
  excludeCustomRugs: true, // TODO_CONFIRM: Custom/bespoke rugs excluded from promo discounts by default
  firstOrderOnly: false,
  perBuyerUsageLimit: 1, // TODO_CONFIRM: One redemption per customer per referrer code
  allowedCurrencies: [...SUPPORTED_REFERRAL_CURRENCIES],
  allowStacking: true, // TODO_CONFIRM: Stacks with store promotions for extra buyer discount
};

