/**
 * Knotiq Rugs — Centralized Live Foreign Exchange (FX) Service
 *
 * Single source of truth for currency conversion across Cart, Checkout, and Gateway APIs.
 * Prevents discrepancies between client UI and server pricing calculations.
 */

export const DEFAULT_FALLBACK_RATES: Record<string, number> = {
  INR: 1.0,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0094,
  AED: 0.044,
  CAD: 0.016,
  AUD: 0.018,
  JPY: 1.85,
};

interface CacheEntry {
  rates: Record<string, number>;
  fetchedAt: number;
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
let inMemoryCache: CacheEntry | null = null;

/**
 * Fetches real-time exchange rates against INR (base store currency).
 * Caches in-memory for 24 hours to guarantee consistency and sub-millisecond response.
 */
export async function getLiveFxRates(): Promise<Record<string, number>> {
  if (process.env.NODE_ENV === "test") {
    return { ...DEFAULT_FALLBACK_RATES };
  }

  const now = Date.now();
  if (inMemoryCache && now - inMemoryCache.fetchedAt < CACHE_TTL_MS) {
    return inMemoryCache.rates;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch("https://open.er-api.com/v6/latest/INR", {
      next: { revalidate: 86400, tags: ["fx-rates"] }, // 24 hours Next.js ISR
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.rates && typeof data.rates === "object") {
        const liveRates: Record<string, number> = {
          INR: 1.0,
          USD: Number(data.rates.USD) || DEFAULT_FALLBACK_RATES.USD,
          EUR: Number(data.rates.EUR) || DEFAULT_FALLBACK_RATES.EUR,
          GBP: Number(data.rates.GBP) || DEFAULT_FALLBACK_RATES.GBP,
          AED: Number(data.rates.AED) || DEFAULT_FALLBACK_RATES.AED,
          CAD: Number(data.rates.CAD) || DEFAULT_FALLBACK_RATES.CAD,
          AUD: Number(data.rates.AUD) || DEFAULT_FALLBACK_RATES.AUD,
          JPY: Number(data.rates.JPY) || DEFAULT_FALLBACK_RATES.JPY,
        };

        inMemoryCache = {
          rates: liveRates,
          fetchedAt: now,
        };

        return liveRates;
      }
    }
  } catch (err) {
    // Network or abort error: fall back gracefully
    console.warn("[FX Service] Failed to fetch live exchange rates, using fallback:", err);
  }

  // Fall back to existing cached rates if available, else static defaults
  if (inMemoryCache) {
    return inMemoryCache.rates;
  }

  return { ...DEFAULT_FALLBACK_RATES };
}

/**
 * Returns the exact live FX rate for a given currency against base INR.
 */
export async function getLiveFxRate(currency: string): Promise<number> {
  const upper = (currency || "INR").toUpperCase();
  if (upper === "INR") return 1.0;
  const rates = await getLiveFxRates();
  return rates[upper] ?? DEFAULT_FALLBACK_RATES[upper] ?? 1.0;
}

/**
 * Converts a base INR amount to target currency.
 */
export function convertFromBase(
  amountInBaseInr: number,
  targetCurrency: string,
  rate: number
): number {
  const upper = (targetCurrency || "INR").toUpperCase();
  if (upper === "INR") return amountInBaseInr;
  const converted = amountInBaseInr * rate;
  return Math.round(converted * 100) / 100;
}

/**
 * Format currency amount with ISO-4217 standard formatting.
 */
export function formatMoney(amount: number, currency: string = "INR"): string {
  try {
    const upper = currency.toUpperCase();
    const isZeroDecimal = ["JPY", "KRW"].includes(upper);
    return new Intl.NumberFormat(upper === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: upper,
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

/**
 * Converts a fixed USD amount (e.g. $45 swatch, $2 preview) to target currency
 * using live/provided or fallback FX rates (relative to INR base).
 */
export function convertUsdToCurrency(
  amountUsd: number,
  targetCurrency: string = "USD",
  rates: Record<string, number> = DEFAULT_FALLBACK_RATES
): number {
  const upper = (targetCurrency || "USD").toUpperCase();
  if (upper === "USD") return amountUsd;

  const usdRate = rates.USD || DEFAULT_FALLBACK_RATES.USD || 0.012;
  const targetRate = rates[upper] ?? DEFAULT_FALLBACK_RATES[upper] ?? usdRate;

  // Convert USD -> INR -> Target
  const amountInInr = amountUsd / usdRate;
  const converted = amountInInr * targetRate;

  if (["JPY", "KRW"].includes(upper)) {
    return Math.round(converted);
  }
  return Math.round(converted * 100) / 100;
}

/**
 * Returns Stripe minor units (cents, fils, paise, etc.) for a currency amount.
 */
export function toStripeMinorUnits(amount: number, currency: string = "USD"): number {
  const upper = (currency || "USD").toUpperCase();
  if (["JPY", "KRW", "BIF", "CLP", "DJF", "GNF", "KMF", "MGA", "PYG", "RWF", "UGX", "VND", "VUV", "XAF", "XOF", "XPF"].includes(upper)) {
    return Math.round(amount);
  }
  return Math.round(amount * 100);
}

/**
 * Converts an order's total amount from its presentment currency into base INR (₹).
 * 
 * In Knotiq Rugs, fxRate represents: 1 INR = fxRate in target currency.
 * (e.g. 1 INR = 0.012 USD, 1 INR = 0.011 EUR, 1 INR = 0.044 AED).
 * Therefore: INR Amount = Target Amount / fxRate.
 * 
 * If fxRate was stored inverted (e.g. 1 USD = 83.5 INR, fxRate >= 10),
 * it safely calculates Target Amount * fxRate.
 */
export function convertOrderAmountToINR(
  order: {
    totalAmount: any;
    currency?: string | null;
    fxRate?: any;
  },
  liveRates: Record<string, number> = DEFAULT_FALLBACK_RATES
): number {
  const rawAmount = Number(order.totalAmount || 0);
  if (!rawAmount || isNaN(rawAmount)) return 0;

  const currency = (order.currency || "INR").trim().toUpperCase();
  if (currency === "INR") {
    return rawAmount;
  }

  // 1. Order's stored fxRate snapshot
  const orderFx =
    order.fxRate !== null && order.fxRate !== undefined ? Number(order.fxRate) : null;

  if (orderFx && !isNaN(orderFx) && orderFx > 0) {
    // If orderFx is stored as "1 INR = X currency" (e.g. 0.012 for USD, 0.044 for AED):
    if (orderFx <= 1 && currency !== "JPY") {
      return Math.round((rawAmount / orderFx) * 100) / 100;
    }
    // If JPY (where 1 INR ~ 1.85 JPY)
    if (currency === "JPY" && orderFx > 1 && orderFx < 10) {
      return Math.round((rawAmount / orderFx) * 100) / 100;
    }
    // If fxRate was stored inverted (e.g. 83.5 INR per USD):
    if (orderFx >= 10 && currency !== "JPY") {
      return Math.round(rawAmount * orderFx * 100) / 100;
    }
    return Math.round((rawAmount / orderFx) * 100) / 100;
  }

  // 2. Live / Fallback FX rates relative to base INR
  const rate = liveRates[currency] ?? DEFAULT_FALLBACK_RATES[currency];
  if (rate && rate > 0) {
    return Math.round((rawAmount / rate) * 100) / 100;
  }

  // 3. Fallback static multiplier if unknown
  const multiplierTable: Record<string, number> = {
    USD: 84.0,
    EUR: 91.5,
    GBP: 107.0,
    AED: 22.8,
    CAD: 62.0,
    AUD: 55.0,
    SGD: 63.0,
  };
  const multiplier = multiplierTable[currency] || 1.0;
  return Math.round(rawAmount * multiplier * 100) / 100;
}
