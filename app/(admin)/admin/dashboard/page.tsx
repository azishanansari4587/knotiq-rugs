import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Inbox,
  Clock,
  Calculator,
  ShoppingBag,
  IndianRupee,
  Package,
  Handshake,
  ArrowUpRight,
  TrendingUp,
  BarChart3,
  Sparkles,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth-session";
import { getDashboardData } from "@/actions/dashboard";
import { getDashboardAnalytics } from "@/actions/visitor-analytics";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { QuietKpiCard } from "@/components/admin/dashboard/QuietKpiCard";
import { DashboardDateRangePicker } from "@/components/admin/dashboard/DashboardDateRangePicker";
import { NeedsAttentionList } from "@/components/admin/dashboard/NeedsAttentionList";
import dynamicImport from "next/dynamic";

const DashboardCharts = dynamicImport(
  () => import("@/components/admin/dashboard/DashboardCharts").then((mod) => mod.DashboardCharts),
  {
    loading: () => (
      <div className="h-[360px] rounded-xl border border-stone-200 bg-stone-50/50 animate-pulse flex items-center justify-center text-sm text-stone-400">
        Loading charts...
      </div>
    ),
  }
);

const VisitorChart = dynamicImport(
  () => import("../analytics/VisitorChart"),
  {
    loading: () => (
      <div className="h-[300px] rounded-xl border border-stone-200 bg-stone-50/50 animate-pulse flex items-center justify-center text-sm text-stone-400">
        Loading visitor analytics...
      </div>
    ),
  }
);

export const metadata: Metadata = {
  title: "Dashboard & Operations | Knotiq Rugs Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface DashboardPageProps {
  searchParams: Promise<{
    range?: string;
  }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  await requireAdmin();
  const resolvedParams = await searchParams;
  const currentRange = resolvedParams?.range || "30d";

  const [dashboardData, visitorData] = await Promise.all([
    getDashboardData(currentRange),
    getDashboardAnalytics().catch(() => ({
      todayVisitors: 0,
      totalVisitors: 0,
      dailyTrend: [],
    })),
  ]);

  const { kpis, needsAttention, charts, dateRange, recentOrders, lowStockProducts } = dashboardData;

  return (
    <div className="space-y-6">
      {/* 1. Page Header with Interactive Date-Range Picker */}
      <PageHeader
        title="Dashboard"
        description="Performance metrics, sales pipeline, and atelier operational health."
        badge={
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
            <Sparkles className="w-3 h-3" />
            Live Atelier
          </span>
        }
        primaryAction={
          <DashboardDateRangePicker
            currentPreset={currentRange}
            dateLabel={dateRange.label}
            prevDateLabel={dateRange.prevLabel}
          />
        }
      />

      {/* 2. QUIET KPI CARDS GRID (7 Required Metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Revenue (All converted to INR) */}
        <QuietKpiCard
          title="Revenue (INR)"
          value={kpis.revenue.value}
          delta={kpis.revenue.delta}
          subtext={kpis.revenue.subtext}
          sparklineData={kpis.revenue.sparkline}
          sparklineColor="#1B2A41"
          icon={<IndianRupee className="w-3.5 h-3.5" />}
          href="/admin/orders"
        />

        {/* KPI 2: Orders */}
        <QuietKpiCard
          title="Orders"
          value={kpis.orders.value}
          delta={kpis.orders.delta}
          sparklineData={kpis.orders.sparkline}
          sparklineColor="#B5573A"
          icon={<ShoppingBag className="w-3.5 h-3.5" />}
          href="/admin/orders"
        />

        {/* KPI 3: New Leads */}
        <QuietKpiCard
          title="New Leads"
          value={kpis.newLeads.value}
          delta={kpis.newLeads.delta}
          sparklineData={kpis.newLeads.sparkline}
          sparklineColor="#2F7D4F"
          icon={<Inbox className="w-3.5 h-3.5" />}
          href="/admin/leads"
        />

        {/* KPI 4: Awaiting First Reply (SLA) */}
        <QuietKpiCard
          title="Awaiting First Reply"
          value={kpis.awaitingReply.value}
          subtext={kpis.awaitingReply.subtext}
          badge={kpis.awaitingReply.badge}
          icon={<Clock className="w-3.5 h-3.5" />}
          href="/admin/leads?sla=BREACHED"
        />

        {/* KPI 5: Quotes Sent */}
        <QuietKpiCard
          title="Quotes Sent"
          value={kpis.quotesSent.value}
          delta={kpis.quotesSent.delta}
          sparklineData={kpis.quotesSent.sparkline}
          sparklineColor="#B7791F"
          icon={<Calculator className="w-3.5 h-3.5" />}
          href="/admin/leads?stage=QUOTED"
        />

        {/* KPI 6: Low-Stock Variants */}
        <QuietKpiCard
          title="Low-Stock Variants"
          value={kpis.lowStock.value}
          subtext={kpis.lowStock.subtext}
          badge={kpis.lowStock.badge}
          icon={<Package className="w-3.5 h-3.5" />}
          href="/admin/inventory"
        />

        {/* KPI 7: Trade Applications Pending */}
        <QuietKpiCard
          title="Trade Applications"
          value={kpis.tradePending.value}
          delta={kpis.tradePending.delta}
          subtext={kpis.tradePending.subtext}
          badge={kpis.tradePending.badge}
          icon={<Handshake className="w-3.5 h-3.5" />}
          href="/admin/trade"
          className="sm:col-span-2 lg:col-span-2"
        />
      </div>

      {/* 3. "NEEDS ATTENTION" LIST (Urgent Action Queue) */}
      <NeedsAttentionList
        overdueLeads={needsAttention.overdueLeads}
        missingImages={needsAttention.missingImages}
        missingSeo={needsAttention.missingSeo}
      />

      {/* 4. CHARTS: Recharts with Token Palette, Labelled Axes & Mobile Friendly */}
      <DashboardCharts
        timeSeriesData={charts.timeSeries}
        pipelineData={charts.pipeline}
        periodLabel={dateRange.label}
      />

      {/* 5. RECENT ACTIVITY & ORDERS TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Recent Orders (4 Cols) */}
        <div className="lg:col-span-4 bg-card border border-border rounded-[var(--radius-card,0.5rem)] shadow-none overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 pb-3 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground tracking-tight">
                Recent Orders
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Confirmed transactions in active fulfillment
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              <span>All orders</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto">
            {recentOrders.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                No orders recorded yet.
              </div>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 font-medium">Customer</th>
                    <th className="px-4 py-2 font-medium">Status</th>
                    <th className="px-4 py-2 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-foreground">{order.customer}</p>
                        <p className="text-[11px] text-muted-foreground truncate max-w-[160px]">
                          {order.email}
                        </p>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-medium num text-foreground">
                        {order.amount}
                        {order.originalAmount && (
                          <span className="block text-[10px] text-muted-foreground font-mono">
                            {order.originalAmount}
                          </span>
                        )}
                        <span className="block text-[10px] text-muted-foreground font-sans">
                          {order.date}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Low Stock Watchlist (3 Cols) */}
        <div className="lg:col-span-3 bg-card border border-border rounded-[var(--radius-card,0.5rem)] shadow-none overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 pb-3 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground tracking-tight">
                Critical Inventory
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                SKUs requiring atelier weaver re-stock
              </p>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-3 sm:p-4 space-y-2 flex-1 overflow-y-auto max-h-[320px] custom-scrollbar">
            {lowStockProducts.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                All variants healthy above threshold.
              </div>
            ) : (
              lowStockProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20 text-xs hover:bg-muted/40 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground truncate">
                      {item.productName}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-mono truncate">
                      {item.size} · {item.color} · {item.sku}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 ml-2 shrink-0">
                    <StatusBadge status={item.stock === 0 ? "OUT_OF_STOCK" : "LOW_STOCK"} />
                    <span className="font-mono text-muted-foreground font-semibold num">
                      {item.stock} left
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 6. VISITOR ANALYTICS SECTION */}
      {visitorData.dailyTrend && visitorData.dailyTrend.length > 0 && (
        <div className="bg-card border border-border rounded-[var(--radius-card,0.5rem)] shadow-none overflow-hidden">
          <div className="p-4 sm:p-5 pb-2 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-md bg-muted text-muted-foreground">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground tracking-tight">
                  Website Traffic
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 num">
                  {visitorData.todayVisitors} visitors today · {visitorData.totalVisitors.toLocaleString()} all-time
                </p>
              </div>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              <span>Full Analytics</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-2 sm:p-4">
            <VisitorChart data={visitorData.dailyTrend} height={220} />
          </div>
        </div>
      )}
    </div>
  );
}