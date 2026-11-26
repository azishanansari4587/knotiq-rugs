import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import {
  getAdminAnalyticsOverview,
  getAdminFunnelMetrics,
  getAdminProductPerformance,
  getAdminSizeGuideInsights,
  getAdminLeadAttribution,
} from "@/actions/first-party-analytics";
import AnalyticsAdminClient from "@/components/admin/analytics/AnalyticsAdminClient";

export const metadata = {
  title: "Website & Journey Analytics | Knotiq Rugs Admin",
  description: "First-party consent-based visitor tracking, funnel attribution, and catalog performance.",
};

export default async function AnalyticsPage() {
  const [overview, funnel, products, sizeGuide, leads] = await Promise.all([
    getAdminAnalyticsOverview({ dateRange: "7d" }),
    getAdminFunnelMetrics({ dateRange: "7d" }),
    getAdminProductPerformance(),
    getAdminSizeGuideInsights(),
    getAdminLeadAttribution(),
  ]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-accent-terracotta font-medium block mb-1">
            First-Party Intelligence
          </span>
          <h1 className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
            Website &amp; Journey Analytics
          </h1>
          <p className="text-stone-500 mt-1 text-sm font-light">
            Consent-based visitor tracking, conversion funnels, catalog velocity, and room sizing demand signals.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="https://analytics.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-stone-600 hover:text-stone-900 hover:border-stone-300 transition-colors shadow-xs"
          >
            <span>Open GA4</span>
            <ExternalLink className="w-3 h-3 text-stone-400" />
          </Link>
          <Link
            href="https://clarity.microsoft.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-stone-600 hover:text-stone-900 hover:border-stone-300 transition-colors shadow-xs"
          >
            <span>Open Clarity</span>
            <ExternalLink className="w-3 h-3 text-stone-400" />
          </Link>
        </div>
      </div>

      {/* Main Interactive Analytics Client */}
      <AnalyticsAdminClient
        initialOverview={overview}
        initialFunnel={funnel}
        initialProducts={products}
        initialSizeGuide={sizeGuide}
        initialLeads={leads}
      />
    </div>
  );
}
