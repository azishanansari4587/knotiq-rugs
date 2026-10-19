import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireTradeApproved } from "@/lib/trade-auth";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/siteConfig";
import { tradeConfig } from "@/lib/tradeConfig";
import {
  Layers,
  FileSpreadsheet,
  PackageCheck,
  DownloadCloud,
  ArrowRight,
  Sparkles,
  Building2,
  Clock,
  Phone,
  Mail,
  CheckCircle2,
} from "lucide-react";
import { IconBrandWhatsapp as WhatsApp } from "@tabler/icons-react";

export const metadata: Metadata = {
  title: "Trade Dashboard",
};

export default async function TradeDashboardPage() {
  const session = await requireTradeApproved("/trade/portal/dashboard");
  const account = session.tradeAccount!;

  // Fetch RFQs count & recent RFQs
  const rfqs = await (db as any).rFQ.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { items: true },
  }).catch(() => []);

  // Fetch Sample Requests count
  const sampleRequests = await (db as any).sampleRequest.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  }).catch(() => []);

  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    `Hello Knotiq Concierge, trade inquiry from ${account.companyName} (Account #${account.id.substring(0, 8)})`
  )}`;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{account.track} Trade Partner</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
              Welcome back, {account.companyName}
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-xl">
              Access your factory-direct wholesale pricing, create digital Requests for Quotation (RFQs),
              order physical yarn swatches, and track production.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/trade/portal/catalog"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-sm"
            >
              <Layers className="w-4 h-4" />
              <span>Browse Trade Catalog</span>
            </Link>
            <Link
              href="/trade/portal/rfq"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Create RFQ</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-xs font-medium text-stone-500 uppercase tracking-wider block mb-1">
            Active Discount Rate
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-emerald-600 dark:text-emerald-400">
              {account.discountPercent}%
            </span>
            <span className="text-xs text-stone-400">off MSRP</span>
          </div>
          <span className="text-[11px] text-stone-400 mt-1 block">
            Multi-loom wholesale tier
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-xs font-medium text-stone-500 uppercase tracking-wider block mb-1">
            Submitted RFQs
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-stone-900 dark:text-stone-100">
              {rfqs.length}
            </span>
            <span className="text-xs text-stone-400">quotations</span>
          </div>
          <Link
            href="/trade/portal/history"
            className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline mt-1 block"
          >
            View quote history &rarr;
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-xs font-medium text-stone-500 uppercase tracking-wider block mb-1">
            Sample Swatch Requests
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-stone-900 dark:text-stone-100">
              {sampleRequests.length}
            </span>
            <span className="text-xs text-stone-400">kits dispatched</span>
          </div>
          <Link
            href="/trade/portal/samples"
            className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline mt-1 block"
          >
            Request new swatches &rarr;
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-xs font-medium text-stone-500 uppercase tracking-wider block mb-1">
            Trade Currency
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-stone-900 dark:text-stone-100">
              {account.currency}
            </span>
            <span className="text-xs text-stone-400">Invoicing</span>
          </div>
          <span className="text-[11px] text-stone-400 mt-1 block">
            {account.country}
          </span>
        </div>
      </div>

      {/* Two Column Grid: Account Manager Card & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Assigned Manager & Concierge Card */}
        <div className="lg:col-span-1 p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100">
                  Dedicated Account Team
                </h3>
                <span className="text-xs text-stone-400">Bhadohi Atelier &bull; Dubai Lounge</span>
              </div>
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed mb-6">
              Your account is coordinated directly with our master weaving floor in Bhadohi, India,
              with concierge communication available via our Dubai trade office.
            </p>

            <div className="space-y-3 text-xs text-stone-600 dark:text-stone-300">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-stone-400 shrink-0" />
                <a
                  href={`mailto:${tradeConfig.notifyEmail}`}
                  className="hover:text-stone-900 dark:hover:text-stone-100 underline truncate"
                >
                  {tradeConfig.notifyEmail}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-stone-400 shrink-0" />
                <span>{siteConfig.contact.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                <span>Response time: {tradeConfig.responseTimeText}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-stone-100 dark:border-stone-800">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-emerald-700 transition-colors"
            >
              <WhatsApp className="w-4 h-4" />
              <span>Connect on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Right Column: Portal Navigation Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/trade/portal/catalog"
            className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 flex items-center justify-center mb-4 group-hover:bg-stone-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-stone-900 transition-colors">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-1 flex items-center justify-between">
              <span>Trade Catalog</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Browse master rugs with your active {account.discountPercent}% trade rate applied and add items to your RFQ basket.
            </p>
          </Link>

          <Link
            href="/trade/portal/rfq"
            className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 flex items-center justify-center mb-4 group-hover:bg-stone-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-stone-900 transition-colors">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-1 flex items-center justify-between">
              <span>RFQ Quote Builder</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Compile project specifications, container requirements, and custom dimensions for formal pro-forma estimates.
            </p>
          </Link>

          <Link
            href="/trade/portal/samples"
            className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 flex items-center justify-center mb-4 group-hover:bg-stone-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-stone-900 transition-colors">
              <PackageCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-1 flex items-center justify-between">
              <span>Material Swatches</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Order physical 18x18 in artisan wool, silk, and bamboo viscose swatch kits for client presentations.
            </p>
          </Link>

          <Link
            href="/trade/portal/downloads"
            className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 flex items-center justify-center mb-4 group-hover:bg-stone-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-stone-900 transition-colors">
              <DownloadCloud className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-1 flex items-center justify-between">
              <span>Tear Sheets &amp; Docs</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Download high-resolution trade catalogs, craft specification sheets, and export compliance documents.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
