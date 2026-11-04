import { NextResponse } from "next/server";
import { getLiveFxRates, DEFAULT_FALLBACK_RATES } from "@/lib/currency/fx";

export const revalidate = 900; // 15 minutes

export async function GET() {
  try {
    const rates = await getLiveFxRates();
    return NextResponse.json({ rates });
  } catch {
    return NextResponse.json({
      rates: DEFAULT_FALLBACK_RATES,
    });
  }
}
