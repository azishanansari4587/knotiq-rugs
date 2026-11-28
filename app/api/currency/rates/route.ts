import { NextResponse } from "next/server";
import { getLiveFxRates, DEFAULT_FALLBACK_RATES } from "@/lib/currency/fx";

export const revalidate = 86400; // 24 hours ISR; rates revalidated via cron/tag

export async function GET() {
  try {
    const rates = await getLiveFxRates();
    return NextResponse.json(
      { rates },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        rates: DEFAULT_FALLBACK_RATES,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }
}
