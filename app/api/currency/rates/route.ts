import { NextResponse } from "next/server";

export const revalidate = 43200; // 12 hours

const FALLBACK_RATES: Record<string, number> = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0094,
  AED: 0.044,
  CAD: 0.016,
  AUD: 0.018,
};

export async function GET() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/INR", {
      next: { revalidate: 43200 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.rates) {
        return NextResponse.json({
          rates: {
            INR: 1,
            USD: data.rates.USD || 0.012,
            EUR: data.rates.EUR || 0.011,
            GBP: data.rates.GBP || 0.0094,
            AED: data.rates.AED || 0.044,
            CAD: data.rates.CAD || 0.016,
            AUD: data.rates.AUD || 0.018,
          },
        });
      }
    }
  } catch {
    // Network / external API error: return fallback
  }

  return NextResponse.json({
    rates: FALLBACK_RATES,
  });
}
