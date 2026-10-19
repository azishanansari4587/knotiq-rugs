import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Clock, Building2 } from "lucide-react";
import { TradeApplicationForm } from "@/components/trade/TradeApplicationForm";
import { tradeConfig } from "@/lib/tradeConfig";

export const metadata: Metadata = {
  title: "Apply for Trade Program | Knotiq Rugs B2B",
  description:
    "Apply for the Knotiq Rugs B2B Trade Program for wholesalers, distributors, retail stockists, and interior design firms. Factory-direct pricing and custom weaving.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/trade/apply",
  },
  openGraph: {
    title: "Apply for Knotiq Rugs Trade Program",
    description:
      "Join our B2B Trade Program for direct Bhadohi atelier manufacturing, bespoke sizing, and dedicated account support.",
    url: "https://www.knotiqrugs.com/trade/apply",
  },
};

export default function TradeApplyPage() {
  return (
    <div className="w-full bg-[#fbfbf9] text-stone-900 dark:bg-[#0f1115] dark:text-stone-100 min-h-screen pt-28 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb / Back Link */}
        <div className="mb-8">
          <Link
            href="/trade"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Trade Overview</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 mb-3">
            B2B Trade Application
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 dark:text-stone-100 leading-tight">
            Apply for Trade Access
          </h1>
          <p className="text-stone-600 dark:text-stone-300 mt-3 text-sm sm:text-base leading-relaxed font-light">
            Direct atelier manufacturing in Bhadohi for certified wholesale buyers, retailers,
            and hospitality groups. Applications are reviewed within {tradeConfig.responseTimeText}.
          </p>

          {/* Quick Assurance Badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs text-stone-500 dark:text-stone-400">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>{tradeConfig.responseTimeText} Review</span>
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Strict Trade Confidentiality</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-700" />
              <span>Atelier Direct</span>
            </span>
          </div>
        </div>

        {/* Wizard Form wrapped in Suspense for useSearchParams */}
        <Suspense
          fallback={
            <div className="p-12 text-center text-sm text-stone-400 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800">
              Loading Trade Application Wizard...
            </div>
          }
        >
          <TradeApplicationForm />
        </Suspense>
      </div>
    </div>
  );
}
