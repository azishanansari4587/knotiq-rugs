import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getBuyerDashboardData } from "@/actions/trade-portal";
import {
  Layers,
  Zap,
  FileText,
  Package,
  PackageCheck,
  FolderKanban,
  DownloadCloud,
  CreditCard,
  Building2,
  MessageSquare,
  ArrowRight,
  Sparkles,
  Clock,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  Truck,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { WhatsApp } from "@/components/ui/brand-icons";

export const metadata: Metadata = {
  title: "Trade Dashboard",
};

export default async function TradeDashboardPage() {
  const data = await getBuyerDashboardData();
  const { account, accountManager, onboardingChecklist, onboardingComplete } = data;

  const whatsappUrl = `https://wa.me/${accountManager.whatsapp}?text=${encodeURIComponent(
    `Hello ${accountManager.name}, trade inquiry from ${account.companyName} (Account #${account.id.substring(0, 8)})`
  )}`;

  return (
    <div className="space-y-8 max-w-6xl pb-12">
      {/* 1. Welcome & Onboarding Banner */}
      <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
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
              Direct factory procurement hub from Bhadohi ateliers. Access tiered trade rates, negotiate bespoke quotes, track production milestones, and request sample swatches.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/trade/portal/quick-order"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
            >
              <Zap className="w-4 h-4" />
              <span>Quick Order</span>
            </Link>
            <Link
              href="/trade/portal/catalog"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-xs"
            >
              <Layers className="w-4 h-4" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        </div>

        {/* Onboarding Checklist (Shown until complete) */}
        {!onboardingComplete && (
          <div className="mt-8 pt-6 border-t border-stone-100 dark:border-stone-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-600" />
                <span>Trade Account Setup Checklist</span>
              </h3>
              <span className="text-xs text-stone-400">
                {onboardingChecklist.filter((c) => c.completed).length} of {onboardingChecklist.length} steps completed
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {onboardingChecklist.map((step) => (
                <Link
                  key={step.id}
                  href={step.href}
                  className={`p-3.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                    step.completed
                      ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300"
                      : "bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-700 hover:border-amber-500 text-stone-700 dark:text-stone-300"
                  }`}
                >
                  <span className="font-medium truncate pr-2">{step.title}</span>
                  {step.completed ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <ArrowRight className="w-4 h-4 shrink-0 text-stone-400" />
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Commercial Overview KPI Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">
            Contract Trade Rate
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-emerald-600 dark:text-emerald-400">
              {account.discountPercent}%
            </span>
            <span className="text-xs text-stone-400">off Retail</span>
          </div>
          <span className="text-[11px] text-stone-400 mt-1 block">
            Automatic net pricing at checkout
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">
            Production Orders
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-stone-900 dark:text-stone-100">
              {data.recentOrders.length}
            </span>
            <span className="text-xs text-stone-400">active & past</span>
          </div>
          <Link
            href="/trade/portal/orders"
            className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline mt-1 block font-medium"
          >
            Track timeline & milestones &rarr;
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">
            Open Quotations
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-medium text-stone-900 dark:text-stone-100">
              {data.openQuotes.length}
            </span>
            <span className="text-xs text-stone-400">pending response</span>
          </div>
          <Link
            href="/trade/portal/quotes"
            className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline mt-1 block font-medium"
          >
            Review & convert to orders &rarr;
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">
            {account.creditLimit ? "Credit Available" : "Outstanding Balance"}
          </span>
          <div className="flex items-baseline gap-2">
            <span className={`font-serif text-3xl font-medium ${account.creditLimit ? "text-emerald-600 dark:text-emerald-400" : data.totalBalanceDue > 0 ? "text-amber-600" : "text-stone-900 dark:text-stone-100"}`}>
              {account.currency} {account.creditLimit ? account.availableCredit?.toLocaleString() : data.totalBalanceDue.toLocaleString()}
            </span>
          </div>
          <Link
            href="/trade/portal/invoices"
            className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline mt-1 block font-medium"
          >
            View invoices & bank details &rarr;
          </Link>
        </div>
      </div>

      {/* 3. Middle Section: Account Manager Card + Upcoming Shipments + Quotes Countdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Dedicated Account Manager Card */}
        <div className="lg:col-span-1 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3.5 mb-5 pb-5 border-b border-stone-100 dark:border-stone-800">
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center font-serif text-lg font-bold shrink-0">
                {accountManager.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
                  {accountManager.name}
                </h3>
                <span className="text-xs text-amber-600 dark:text-amber-400 font-medium block">
                  {accountManager.title}
                </span>
                <span className="text-[11px] text-stone-400 block mt-0.5">
                  {accountManager.timeZone}
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed mb-6">
              Your direct liaison coordinate loom reservations, custom CAD approvals, physical yarn strike-offs, and container export logistics.
            </p>

            <div className="space-y-3 text-xs text-stone-600 dark:text-stone-300">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-stone-400 shrink-0" />
                <a
                  href={`mailto:${accountManager.email}`}
                  className="hover:text-stone-900 dark:hover:text-stone-100 underline truncate"
                >
                  {accountManager.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-stone-400 shrink-0" />
                <span>{accountManager.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                <span>Office hours: 9 AM – 7 PM GST</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-stone-100 dark:border-stone-800 flex flex-col gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
            >
              <WhatsApp className="w-4 h-4" />
              <span>WhatsApp Direct Line</span>
            </a>
            <Link
              href="/trade/portal/messages"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Portal Messages</span>
            </Link>
          </div>
        </div>

        {/* Center/Right: Quotes Expiring Soon & Active Orders by Stage */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quotes Expiring Soon */}
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600" />
                <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
                  Pending Quotations
                </h3>
              </div>
              <Link
                href="/trade/portal/quotes"
                className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-medium"
              >
                View all ({data.openQuotes.length}) &rarr;
              </Link>
            </div>

            {data.openQuotes.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-dashed border-stone-200 dark:border-stone-700">
                <FileText className="w-8 h-8 text-stone-300 dark:text-stone-600 mx-auto mb-2" />
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  No active quotes pending response.
                </p>
                <Link
                  href="/trade/portal/quotes?action=new"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:underline"
                >
                  <span>Request Custom Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {data.openQuotes.map((quote: any) => {
                  const daysLeft = Math.ceil(
                    (new Date(quote.validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <div
                      key={quote.id}
                      className="p-4 rounded-2xl border border-stone-100 dark:border-stone-800 hover:border-amber-500/40 bg-stone-50/50 dark:bg-stone-800/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-stone-900 dark:text-stone-100">
                            {quote.quoteNumber}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                            {quote.itemsCount} line {quote.itemsCount === 1 ? "item" : "items"}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-stone-500 dark:text-stone-400">
                          <span>Lead time: {quote.leadTimeWeeks || "6-8 weeks"}</span>
                          <span>&bull;</span>
                          <span className={daysLeft <= 3 ? "text-rose-600 font-semibold" : ""}>
                            {daysLeft > 0 ? `Expires in ${daysLeft} days` : "Expired"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100 block">
                            {quote.currency} {quote.totalAmount.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-stone-400">Net Trade Total</span>
                        </div>
                        <Link
                          href={`/trade/portal/quotes/${quote.id}`}
                          className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-medium transition-colors"
                        >
                          Review & Action
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Orders by Stage Strip */}
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-600" />
                <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
                  Active Production Pipeline
                </h3>
              </div>
              <Link
                href="/trade/portal/orders"
                className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-medium"
              >
                All Orders &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { stage: "CONFIRMED", label: "Confirmed", count: data.ordersByStage.CONFIRMED },
                { stage: "IN_PRODUCTION", label: "Weaving", count: data.ordersByStage.IN_PRODUCTION },
                { stage: "QC_INSPECTION", label: "QC Inspection", count: data.ordersByStage.QC_INSPECTION },
                { stage: "READY_TO_SHIP", label: "Ready to Ship", count: data.ordersByStage.READY_TO_SHIP },
                { stage: "SHIPPED", label: "Dispatched", count: data.ordersByStage.SHIPPED },
                { stage: "DELIVERED", label: "Delivered", count: data.ordersByStage.DELIVERED },
              ].map((st) => (
                <Link
                  key={st.stage}
                  href={`/trade/portal/orders?status=${st.stage}`}
                  className="p-3 rounded-xl border border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/30 hover:border-amber-500 transition-colors text-center"
                >
                  <span className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100 block">
                    {st.count}
                  </span>
                  <span className="text-[11px] text-stone-500 dark:text-stone-400 font-medium truncate block mt-0.5">
                    {st.label}
                  </span>
                </Link>
              ))}
            </div>

            {/* Upcoming Shipments Preview */}
            {data.upcomingShipments.length > 0 && (
              <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2.5">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  <span>In-Transit Shipments ({data.upcomingShipments.length})</span>
                </div>
                <div className="space-y-2">
                  {data.upcomingShipments.map((item: any) => (
                    <div
                      key={item.orderId}
                      className="flex items-center justify-between text-xs p-3 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40"
                    >
                      <div>
                        <span className="font-medium text-stone-900 dark:text-stone-100">
                          {item.orderNumber}
                        </span>
                        <span className="text-stone-500 dark:text-stone-400 ml-2">
                          {item.shipment.carrier} #{item.shipment.trackingNumber}
                        </span>
                      </div>
                      <Link
                        href={`/trade/portal/orders/${item.orderId}`}
                        className="text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                      >
                        Track shipment &rarr;
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Nine Portal Modules Quick Launch Pad */}
      <div className="pt-2">
        <h2 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-4">
          Buyer Portal Modules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/trade/portal/quick-order"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mb-3">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Quick Order</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Bulk SKU paste, CSV import with instant validation, reorder templates.
            </p>
          </Link>

          <Link
            href="/trade/portal/catalog"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Catalogue & Pricing</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Real trade prices in {account.currency}, tear sheet downloads, volume breaks.
            </p>
          </Link>

          <Link
            href="/trade/portal/quotes"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Quotes & RFQs</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Version history, accept/decline, convert quote directly into an order with PO.
            </p>
          </Link>

          <Link
            href="/trade/portal/orders"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <Package className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Orders & Milestones</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Live loom photos/videos, strike-off sign-off, export documents & tracking.
            </p>
          </Link>

          <Link
            href="/trade/portal/samples"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <PackageCheck className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Samples & Memo Loans</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Yarn swatches, 72-hour rug holds, return tracking & extension requests.
            </p>
          </Link>

          <Link
            href="/trade/portal/projects"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <FolderKanban className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Projects & Client Links</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Room shortlists, notes, and shareable client-safe presentations (no prices).
            </p>
          </Link>

          <Link
            href="/trade/portal/invoices"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <CreditCard className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Invoices & Payments</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Proforma/commercial invoices, bank wire instructions, upload payment proof.
            </p>
          </Link>

          <Link
            href="/trade/portal/account"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <Building2 className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Account & Team</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Multiple shipping addresses, invite buyers/finance, role-based controls.
            </p>
          </Link>

          <Link
            href="/trade/portal/messages"
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-xs transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center mb-3">
              <MessageSquare className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100 flex items-center justify-between">
              <span>Messages & Concierge</span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Direct chat threads per quote and order with your assigned trade manager.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
