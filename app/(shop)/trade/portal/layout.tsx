import React from "react";
import type { Metadata } from "next";
import { getTradeSession } from "@/lib/trade-auth";
import { TradePortalNav } from "@/components/trade/TradePortalNav";

export const metadata: Metadata = {
  title: {
    template: "%s | Knotiq Trade Portal",
    default: "B2B Trade Portal | Knotiq Rugs",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function TradePortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getTradeSession();

  // If user is not yet approved, let child page handle (e.g. /trade/portal/pending)
  if (!session.isTradeApproved || !session.tradeAccount) {
    return <div className="w-full min-h-screen bg-[#fbfbf9] dark:bg-[#0f1115]">{children}</div>;
  }

  const account = session.tradeAccount;

  return (
    <div className="w-full bg-[#fbfbf9] text-stone-900 dark:bg-[#0f1115] dark:text-stone-100 min-h-screen pt-20">
      <div className="flex flex-col lg:flex-row max-w-7xl mx-auto min-h-[calc(100vh-80px)]">
        {/* Navigation Sidebar */}
        <TradePortalNav
          companyName={account.companyName}
          track={account.track}
          discountPercent={account.discountPercent}
          currency={account.currency}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
