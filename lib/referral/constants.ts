/**
 * REFERRAL & INFLUENCER PROGRAM CONSTANTS
 *
 * NOTE: Owner-confirmed default business parameters; can be overridden in
 * database settings or per-referrer codes as needed.
 */

// Buyer discount percentage applied at cart
// CONFIRMED: Default buyer extra discount is 10%
export const DEFAULT_BUYER_DISCOUNT_PCT = 10.0;

// Referrer commission percentage paid out
// CONFIRMED: Default influencer / referrer commission is 15%
export const DEFAULT_REFERRER_COMMISSION_PCT = 15.0;

// Maximum combined discount + commission margin ceiling guard
// CONFIRMED: Warn admin if combined discount (e.g. 10% + 15% = 25%) exceeds 30%
export const MAX_COMBINED_DISCOUNT_CEILING_PCT = 30.0;

// Attribution cookie window in days
// CONFIRMED: Cookie lifetime for referral links is 30 days
export const DEFAULT_COOKIE_ATTRIBUTION_WINDOW_DAYS = 30;

// Commission approval hold period (after order delivery)
// CONFIRMED: Return window hold is 14 days post-delivery before commission moves PENDING -> APPROVED
export const DEFAULT_APPROVAL_WINDOW_DAYS = 14;

// Minimum payout threshold in INR base
// CONFIRMED: Minimum threshold for payout processing is ₹1,000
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
  excludeCustomRugs: true, // CONFIRMED: Custom/bespoke rugs excluded from promo discounts by default
  firstOrderOnly: false,
  perBuyerUsageLimit: 1, // CONFIRMED: One redemption per customer per referrer code
  allowedCurrencies: [...SUPPORTED_REFERRAL_CURRENCIES],
  allowStacking: true, // CONFIRMED: Stacks with store promotions for extra buyer discount
};

