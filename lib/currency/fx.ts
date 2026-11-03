import { FALLBACK_RATES_FROM_INR, SUPPORTED_CURRENCIES } from "./config";

const REVALIDATE_SECONDS = 43200; // 12 hours

/**
 * Server-side FX rates (1 INR = X currency) for every supported currency.
 * Used by BOTH /api/currency/rates (what the browser displays) and the pricing
 * engine (what the customer is charged), so shown and charged prices agree.
 */
export async function getFxRates(): Promise<Record<string, number>> {
  const rates: Record<string, number> = { ...FALLBACK_RATES_FROM_INR };
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/INR", {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (res.ok) {
      const data = await res.json();
      for (const code of SUPPORTED_CURRENCIES) {
        const live = Number(data?.rates?.[code]);
        if (code !== "INR" && Number.isFinite(live) && live > 0) rates[code] = live;
      }
    }
  } catch {
    // network / provider error: keep fallback rates
  }
  rates.INR = 1;
  return rates;
}
