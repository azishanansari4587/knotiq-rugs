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

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
let inMemoryCache: CacheEntry | null = null;

/**
 * Fetches real-time exchange rates against INR (base store currency).
 * Caches in-memory for 15 minutes to guarantee consistency and sub-millisecond response.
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
      next: { revalidate: 900 }, // 15 minutes Next.js ISR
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
