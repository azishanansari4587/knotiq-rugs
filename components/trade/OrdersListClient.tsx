"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Package,
  Search,
  Filter,
  ArrowRight,
  Clock,
  CheckCircle2,
  Truck,
  AlertTriangle,
  Calendar,
  Layers,
  Sparkles,
  ShieldCheck,
  Plus,
} from "lucide-react";
import {
  PageHeader,
  StatusBadge,
  EmptyState,
  StickyMobileBar,
} from "@/components/trade/ui";

interface OrdersListClientProps {
  orders: Array<{
    id: string;
    orderNumber: string;
    buyerPoNumber: string | null;
    status: string;
    currency: string;
    totalAmount: number;
    paidAmount: number;
    incoterm: string;
    strikeOffRequired: boolean;
    strikeOffApproved: boolean;
    targetDispatch: string | null;
    itemsCount: number;
    createdAt: string;
    latestMilestone?: {
      stage: string;
      title: string;
      completedAt: string | null;
    } | null;
    latestShipment?: {
      carrier: string;
      trackingNumber: string;
      deliveredAt: string | null;
    } | null;
  }>;
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
  currency: string;
}

export function OrdersListClient({ orders, pagination, currency }: OrdersListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get("status") || "ALL");

  const handleFilter = (status: string) => {
    setSelectedStatus(status);
    const params = new URLSearchParams(searchParams.toString());
    if (status && status !== "ALL") params.set("status", status);
    else params.delete("status");
    params.set("page", "1");
    router.push(`/trade/portal/orders?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) params.set("search", searchTerm.trim());
    else params.delete("search");
    params.set("page", "1");
    router.push(`/trade/portal/orders?${params.toString()}`);
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl pb-16 lg:pb-0">
      {/* Page Header */}
      <PageHeader
        eyebrow="Manufacturing Tracking"
        title="Production Orders"
        description="Real-time atelier timeline tracking from yarn dyeing and loom drafting to finishing, export compliance, and dispatch."
        actions={
          <Link
            href="/trade/portal/quick-order"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 dark:bg-stone-100 dark:hover:bg-white dark:text-stone-900 text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
          >
            <span>New Quick Order</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {["ALL", "CONFIRMED", "IN_PRODUCTION", "QC_INSPECTION", "SHIPPED", "DELIVERED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedStatus === st
                  ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 font-semibold"
                  : "bg-stone-50 dark:bg-stone-800/60 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
              }`}
            >
              {st === "ALL" ? "All Orders" : st.replace("_", " ")}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search order #, PO #, item..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-amber-500"
          />
        </form>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="w-6 h-6" />}
          title="No orders found"
          description={
            selectedStatus !== "ALL"
              ? `No production orders matching status "${selectedStatus}".`
              : "No production orders have been confirmed yet. Accept an active quote or submit a quick order."
          }
          action={
            <Link
              href="/trade/portal/quotes"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors shadow-xs"
            >
              <span>Review Pending Quotes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                    {ord.orderNumber}
                  </span>
                  {ord.buyerPoNumber && (
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300">
                      PO: {ord.buyerPoNumber}
                    </span>
                  )}
                  <StatusBadge status={ord.status} />
                  <span className="text-[11px] font-semibold text-stone-400">
                    Terms: {ord.incoterm}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                  <span>{ord.itemsCount} line items</span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Ordered: {new Date(ord.createdAt).toLocaleDateString()}</span>
                  </span>
                  {ord.targetDispatch && (
                    <>
                      <span>&bull;</span>
                      <span>Target Dispatch: {new Date(ord.targetDispatch).toLocaleDateString()}</span>
                    </>
                  )}
                </div>

                {/* Strike-Off Status Warning if Pending */}
                {ord.strikeOffRequired && !ord.strikeOffApproved && ord.status !== "DELIVERED" && ord.status !== "CANCELLED" && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Strike-Off approval required before loom weaving starts</span>
                  </div>
                )}

                {/* Active Tracking Preview */}
                {ord.latestShipment && !ord.latestShipment.deliveredAt && (
                  <div className="flex items-center gap-1.5 text-xs text-indigo-700 dark:text-indigo-400 font-medium">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Dispatched via {ord.latestShipment.carrier} #{ord.latestShipment.trackingNumber}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0">
                <div className="text-left md:text-right">
                  <span className="font-serif text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 block">
                    {ord.currency} {ord.totalAmount.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-stone-400">
                    Paid: {ord.currency} {ord.paidAmount.toLocaleString()}
                  </span>
                </div>

                <Link
                  href={`/trade/portal/orders/${ord.id}`}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
                >
                  <span>Track Production</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <span className="text-xs text-stone-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount} orders)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(pagination.page - 1));
                    router.push(`/trade/portal/orders?${params.toString()}`);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(pagination.page + 1));
                    router.push(`/trade/portal/orders?${params.toString()}`);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sticky Mobile Action Bar */}
      <StickyMobileBar
        summary={
          <div>
            <span className="text-[10px] text-stone-500 uppercase font-bold tracking-wider block">
              Commercial Sourcing
            </span>
            <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
              Direct loom booking
            </span>
          </div>
        }
      >
        <Link
          href="/trade/portal/quick-order"
          className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 dark:bg-stone-100 dark:hover:bg-white dark:text-stone-900 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Quick Order</span>
        </Link>
      </StickyMobileBar>
    </div>
  );
}
