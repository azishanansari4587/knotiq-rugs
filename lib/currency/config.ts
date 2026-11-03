/**
 * Single source of truth for storefront currencies.
 * Base store currency is INR; rates are "1 INR = X currency".
 * Order = order shown in the top-bar currency dropdown.
 */
export const SUPPORTED_CURRENCIES = ["INR", "AED", "GBP", "USD", "CAD", "AUD", "EUR"] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const FALLBACK_RATES_FROM_INR: Record<SupportedCurrency, number> = {
  INR: 1,
  AED: 0.044,
  GBP: 0.0094,
  USD: 0.012,
  CAD: 0.016,
  AUD: 0.018,
  EUR: 0.011,
};

export function isSupportedCurrency(code: string | null | undefined): code is SupportedCurrency {
  return !!code && (SUPPORTED_CURRENCIES as readonly string[]).includes(code.toUpperCase());
}

/**
 * Razorpay account here settles in INR only: charging a non-INR total through it
 * would bill the numeric amount in rupees (e.g. USD 100 -> INR 100). Block it.
 */
export function isProviderAllowedForCurrency(provider: string, currency: string): boolean {
  if (provider === "razorpay") return currency.toUpperCase() === "INR";
  return true;
}
