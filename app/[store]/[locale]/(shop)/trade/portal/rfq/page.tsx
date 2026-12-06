import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { TradeRfqBasket } from "@/components/trade/TradeRfqBasket";

export const metadata: Metadata = {
  title: "RFQ Quote Basket",
};

export default async function TradeRfqPage() {
  const session = await requireTradeApproved("/trade/portal/rfq");
  const account = session.tradeAccount!;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-stone-200/80 dark:border-stone-800">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block mb-1">
          Wholesale Estimation
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Request for Quotation (RFQ) Basket
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
          Review selected collection items, configure custom requirements, and submit for factory estimation.
        </p>
      </div>

      <TradeRfqBasket
        currency={account.currency || "USD"}
        companyName={account.companyName}
        discountPercent={account.discountPercent}
      />
    </div>
  );
}
