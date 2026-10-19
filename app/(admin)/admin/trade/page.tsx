import React from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-session";
import { getTradeApplications } from "@/actions/trade-admin";
import { TradeApplicationsAdminClient } from "@/components/admin/trade/TradeApplicationsAdminClient";
import { Building2, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "B2B Trade Applications Admin | Knotiq Rugs",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminTradePage() {
  await requireAdmin();
  const applications = await getTradeApplications();

  const pendingCount = applications.filter((a: any) => a.status === "PENDING").length;
  const approvedCount = applications.filter((a: any) => a.status === "APPROVED").length;

  return (
    <div className="flex-1 space-y-6 p-6 sm:p-8 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 mb-2">
            <Sparkles className="w-3 h-3" />
            <span>B2B Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
            Trade Program Applications
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
            Review wholesale and retail applicants, configure discount structures, and manage verified trade accounts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 text-xs">
            <span className="text-stone-500 block text-[10px] uppercase font-semibold">Pending Review</span>
            <span className="font-bold text-base text-amber-800 dark:text-amber-300">{pendingCount}</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 text-xs">
            <span className="text-stone-500 block text-[10px] uppercase font-semibold">Active Accounts</span>
            <span className="font-bold text-base text-emerald-800 dark:text-emerald-300">{approvedCount}</span>
          </div>
        </div>
      </div>

      <TradeApplicationsAdminClient initialApplications={applications} />
    </div>
  );
}
