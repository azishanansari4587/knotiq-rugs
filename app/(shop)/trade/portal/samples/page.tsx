import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { TradeSampleRequestForm } from "@/components/trade/TradeSampleRequestForm";

export const metadata: Metadata = {
  title: "Material Swatch Requests",
};

export default async function TradeSamplesPage() {
  const session = await requireTradeApproved("/trade/portal/samples");
  const account = session.tradeAccount!;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-4 border-b border-stone-200/80 dark:border-stone-800">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block mb-1">
          Tactile Material Verification
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Order Physical Material Swatches
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
          Select corner swatches, yarn tuft kits, and weaving samples for direct tactile client presentation.
        </p>
      </div>

      <TradeSampleRequestForm companyName={account.companyName} />
    </div>
  );
}
