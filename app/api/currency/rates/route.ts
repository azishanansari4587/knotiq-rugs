import { NextResponse } from "next/server";
import { getFxRates } from "@/lib/currency/fx";

export const revalidate = 43200; // 12 hours

export async function GET() {
  return NextResponse.json({ rates: await getFxRates() });
}
