"use client";

import { useState, useTransition } from "react";
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  RotateCcw,
  Globe,
  Tag,
  AlertTriangle,
  Radio,
  Download,
  Calendar,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  PaymentReportsData,
  ReportDateRange,
  getPaymentReports,
  exportPaymentReportsCsv,
} from "@/actions/admin-reports";

interface AdminReportsClientProps {
  initialData: PaymentReportsData;
}

export default function AdminReportsClient({ initialData }: AdminReportsClientProps) {
  const [data, setData] = useState<PaymentReportsData>(initialData);
  const [range, setRange] = useState<ReportDateRange>(initialData.range);
  const [activeTab, setActiveTab] = useState<
    "currency" | "provider" | "country" | "coupons" | "failures" | "webhooks"
  >("currency");
  const [isPending, startTransition] = useTransition();
  const [isExporting, setIsExporting] = useState(false);

  const handleRangeChange = (newRange: ReportDateRange) => {
    setRange(newRange);
    startTransition(async () => {
      const res = await getPaymentReports(newRange);
      if (res.success && res.data) {
        setData(res.data);
      }
    });
  };

  const handleExportCsv = async () => {
    try {
      setIsExporting(true);
      const res = await exportPaymentReportsCsv(range);
      if (res.success && res.csv) {
        const blob = new Blob([res.csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", res.filename || "payment-reports.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error("Export error:", err);
      alert("Failed to export report CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const formatInr = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatCurrency = (amount: number, curr: string) => {
    try {
      return new Intl.NumberFormat(curr === "INR" ? "en-IN" : "en-US", {
        style: "currency",
        currency: curr.toUpperCase(),
        maximumFractionDigits: ["JPY", "KRW"].includes(curr.toUpperCase()) ? 0 : 2,
      }).format(amount);
    } catch {
      return `${curr} ${amount.toFixed(2)}`;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Range Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="font-serif text-3xl font-light tracking-tight text-stone-900">
            Payment & Financial Reports
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Real-time multi-currency settlement, payment gateway conversions, refund metrics, and webhook audit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Range Pills */}
          <div className="flex items-center bg-stone-100 p-1 rounded-lg border border-stone-200 text-xs font-medium text-stone-600">
            {(
              [
                { label: "7 Days", val: "7d" },
                { label: "30 Days", val: "30d" },
                { label: "90 Days", val: "90d" },
                { label: "All Time", val: "all" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.val}
                onClick={() => handleRangeChange(opt.val)}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  range === opt.val
                    ? "bg-white text-stone-900 shadow-sm font-semibold"
                    : "hover:text-stone-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Export Button */}
          <button
            onClick={handleExportCsv}
            disabled={isExporting || isPending}
            className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            {isExporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {/* Primary KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Gross Revenue */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Gross Volume</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-serif font-medium text-stone-900">
            {formatInr(data.summary.totalGrossVolumeInr)}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            Across {data.summary.paidOrders} paid orders
          </div>
        </div>

        {/* Net Revenue */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Net Settlement</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-serif font-medium text-stone-900">
            {formatInr(data.summary.totalNetVolumeInr)}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            After deducted refunds
          </div>
        </div>

        {/* Average Order Value */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Overall AOV</span>
            <CreditCard className="w-4 h-4 text-stone-600" />
          </div>
          <div className="text-2xl font-serif font-medium text-stone-900">
            {formatInr(data.summary.overallAovInr)}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            Per fulfilled basket
          </div>
        </div>

        {/* Refund Rate */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Refund Rate</span>
            <RotateCcw className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-serif font-medium text-stone-900">
            {data.summary.refundRatePercent}%
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            {formatInr(data.summary.totalRefundedVolumeInr)} ({data.summary.refundedOrdersCount} orders)
          </div>
        </div>

        {/* Failed Orders */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Unpaid / Failed</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-serif font-medium text-stone-900">
            {data.summary.failedOrders}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            Pending, wire wait, or failed
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-stone-200">
        <nav className="flex space-x-8 text-sm font-medium">
          {[
            { id: "currency", label: "Currency Breakdown", icon: DollarSign },
            { id: "provider", label: "Payment Gateways", icon: CreditCard },
            { id: "country", label: "Geographic Destinations", icon: Globe },
            { id: "coupons", label: "Coupon Performance", icon: Tag },
            { id: "failures", label: "Failure Analysis", icon: AlertTriangle },
            { id: "webhooks", label: "Webhook Logs", icon: Radio },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors ${
                  isActive
                    ? "border-stone-900 text-stone-900"
                    : "border-transparent text-stone-500 hover:text-stone-700 hover:border-stone-300"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab 1: Currency Breakdown */}
      {activeTab === "currency" && (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-stone-900">
                Revenue by Native Currency
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Multi-currency basket totals converted to patron native denominations.
              </p>
            </div>
            <span className="text-xs text-stone-400">
              {data.revenueByCurrency.length} active currencies
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Currency</th>
                  <th className="px-6 py-3 font-semibold">Orders Count</th>
                  <th className="px-6 py-3 font-semibold">Gross Volume</th>
                  <th className="px-6 py-3 font-semibold">Refunded</th>
                  <th className="px-6 py-3 font-semibold">Net Volume</th>
                  <th className="px-6 py-3 font-semibold">AOV</th>
                  <th className="px-6 py-3 font-semibold">Global Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.revenueByCurrency.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-stone-400">
                      No order transactions found for this date range.
                    </td>
                  </tr>
                ) : (
                  data.revenueByCurrency.map((c) => (
                    <tr key={c.currency} className="hover:bg-stone-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-stone-900 flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-xs font-mono">
                          {c.currency}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-stone-600">{c.orderCount}</td>
                      <td className="px-6 py-4 font-medium text-stone-900">
                        {formatCurrency(c.grossVolume, c.currency)}
                      </td>
                      <td className="px-6 py-4 text-rose-600">
                        {c.refundedVolume > 0 ? `-${formatCurrency(c.refundedVolume, c.currency)}` : "—"}
                      </td>
                      <td className="px-6 py-4 font-semibold text-stone-900">
                        {formatCurrency(c.netVolume, c.currency)}
                      </td>
                      <td className="px-6 py-4 text-stone-600">
                        {formatCurrency(c.aov, c.currency)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-stone-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-stone-900 h-full rounded-full"
                              style={{ width: `${Math.min(100, c.sharePercent)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-stone-600">
                            {c.sharePercent}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Payment Gateways */}
      {activeTab === "provider" && (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-stone-100">
            <h2 className="font-serif text-lg font-medium text-stone-900">
              Payment Gateway Distribution
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Settlement volume, refund counts, and failure rates per active provider.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Payment Method</th>
                  <th className="px-6 py-3 font-semibold">Paid Orders</th>
                  <th className="px-6 py-3 font-semibold">Volume (INR Equiv)</th>
                  <th className="px-6 py-3 font-semibold">Volume Share</th>
                  <th className="px-6 py-3 font-semibold">Refunds Processed</th>
                  <th className="px-6 py-3 font-semibold">Failed Attempts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.revenueByProvider.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-stone-400">
                      No payment gateway activity logged.
                    </td>
                  </tr>
                ) : (
                  data.revenueByProvider.map((p) => (
                    <tr key={p.provider} className="hover:bg-stone-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-stone-900">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold ${
                            p.provider === "STRIPE"
                              ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                              : p.provider === "RAZORPAY"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : p.provider === "BANK_WIRE"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-stone-100 text-stone-700 border border-stone-200"
                          }`}
                        >
                          {p.provider}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-stone-600">{p.orderCount}</td>
                      <td className="px-6 py-4 font-semibold text-stone-900">
                        {formatInr(p.volumeInr)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-stone-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-indigo-600 h-full rounded-full"
                              style={{ width: `${Math.min(100, p.sharePercent)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-stone-600">
                            {p.sharePercent}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-stone-600">{p.refundCount}</td>
                      <td className="px-6 py-4 text-rose-600 font-medium">
                        {p.failedAttemptsCount > 0 ? p.failedAttemptsCount : "0"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Geographic Destinations */}
      {activeTab === "country" && (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-stone-100">
            <h2 className="font-serif text-lg font-medium text-stone-900">
              Orders by Geographic Destination
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Fulfillment destinations, Incoterm allocations, and international volume distribution.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Country</th>
                  <th className="px-6 py-3 font-semibold">ISO Code</th>
                  <th className="px-6 py-3 font-semibold">Paid Orders</th>
                  <th className="px-6 py-3 font-semibold">Volume (INR Equiv)</th>
                  <th className="px-6 py-3 font-semibold">Destination Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.revenueByCountry.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-stone-400">
                      No country order destinations found.
                    </td>
                  </tr>
                ) : (
                  data.revenueByCountry.map((co) => (
                    <tr key={co.country} className="hover:bg-stone-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-stone-900">{co.countryName}</td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs px-2 py-0.5 bg-stone-100 border border-stone-200 rounded">
                          {co.country}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-stone-600">{co.orderCount}</td>
                      <td className="px-6 py-4 font-semibold text-stone-900">
                        {formatInr(co.volumeInr)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-stone-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${Math.min(100, co.sharePercent)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-stone-600">
                            {co.sharePercent}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Coupon Performance */}
      {activeTab === "coupons" && (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-stone-100">
            <h2 className="font-serif text-lg font-medium text-stone-900">
              Coupon & Promotional Performance
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Track coupon utilization, total discount given, and total cart revenue influenced.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Coupon Code</th>
                  <th className="px-6 py-3 font-semibold">Type</th>
                  <th className="px-6 py-3 font-semibold">Redemptions</th>
                  <th className="px-6 py-3 font-semibold">Total Discount Given</th>
                  <th className="px-6 py-3 font-semibold">Revenue Influenced (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.couponPerformance.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-stone-400">
                      No coupon redemptions recorded in this range.
                    </td>
                  </tr>
                ) : (
                  data.couponPerformance.map((cp) => (
                    <tr key={cp.code} className="hover:bg-stone-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-stone-900">{cp.code}</td>
                      <td className="px-6 py-4 text-xs uppercase tracking-wider text-stone-600">
                        {cp.type}
                      </td>
                      <td className="px-6 py-4 text-stone-700 font-medium">
                        {cp.redemptionsCount}
                      </td>
                      <td className="px-6 py-4 text-rose-600 font-medium">
                        {formatInr(cp.totalDiscountGiven)}
                      </td>
                      <td className="px-6 py-4 font-semibold text-emerald-700">
                        {formatInr(cp.revenueInfluencedInr)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Failure Analysis */}
      {activeTab === "failures" && (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-stone-100">
            <h2 className="font-serif text-lg font-medium text-stone-900">
              Payment Failure Analysis
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Breakdown of gateway decline codes and friction points during customer checkout.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Decline / Failure Reason</th>
                  <th className="px-6 py-3 font-semibold">Gateway Provider</th>
                  <th className="px-6 py-3 font-semibold">Occurrences</th>
                  <th className="px-6 py-3 font-semibold">Last Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.failedPaymentReasons.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-emerald-600 font-medium">
                      ✓ No payment failure logs detected in this period!
                    </td>
                  </tr>
                ) : (
                  data.failedPaymentReasons.map((f, i) => (
                    <tr key={i} className="hover:bg-stone-50/50 transition-colors">
                      <td className="px-6 py-4 text-rose-700 font-medium flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                        <span>{f.reason}</span>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs uppercase text-stone-600">
                        {f.provider}
                      </td>
                      <td className="px-6 py-4 font-bold text-stone-900">{f.count}</td>
                      <td className="px-6 py-4 text-xs text-stone-500">
                        {new Date(f.lastOccurredAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 6: Webhook Activity & Health */}
      {activeTab === "webhooks" && (
        <div className="space-y-6">
          {/* Health Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-xs text-stone-500 uppercase font-medium">
                Total Webhooks Received
              </span>
              <div className="text-xl font-bold text-stone-900 mt-1">
                {data.webhookActivity.totalEvents}
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-xs text-stone-500 uppercase font-medium">
                Successfully Processed
              </span>
              <div className="text-xl font-bold text-emerald-600 mt-1">
                {data.webhookActivity.processedEvents}
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-stone-200">
              <span className="text-xs text-stone-500 uppercase font-medium">
                Duplicates Defended (Idempotent)
              </span>
              <div className="text-xl font-bold text-indigo-600 mt-1">
                {data.webhookActivity.duplicateEventsPrevented}
              </div>
            </div>
          </div>

          {/* Webhook Log Table */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-medium text-stone-900">
                  Recent Webhook Ingestion Log
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Verified Stripe & Razorpay webhook dispatch history and processing status.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] tracking-wider border-b border-stone-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Event ID</th>
                    <th className="px-6 py-3 font-semibold">Gateway</th>
                    <th className="px-6 py-3 font-semibold">Event Type</th>
                    <th className="px-6 py-3 font-semibold">Received At</th>
                    <th className="px-6 py-3 font-semibold">Processing State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.webhookActivity.recentEvents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-stone-400">
                        No recent webhook events logged.
                      </td>
                    </tr>
                  ) : (
                    data.webhookActivity.recentEvents.map((w) => (
                      <tr key={w.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="px-6 py-3.5 font-mono text-xs text-stone-900 truncate max-w-[200px]">
                          {w.id}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              w.provider === "stripe"
                                ? "bg-indigo-50 text-indigo-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {w.provider}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-xs text-stone-700">{w.type}</td>
                        <td className="px-6 py-3.5 text-xs text-stone-500">
                          {new Date(w.receivedAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5">
                          {w.processedAt ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Processed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-amber-700 text-xs font-medium">
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Pending / Ignored
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
