"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { requestCustomQuote } from "@/actions/trade-portal";
import {
  FileText,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  Download,
  Calendar,
  Layers,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";
import {
  PageHeader,
  StatusBadge,
  EmptyState,
  StickyMobileBar,
} from "@/components/trade/ui";

interface QuotesListClientProps {
  quotes: Array<{
    id: string;
    quoteNumber: string;
    status: string;
    version: number;
    currency: string;
    subtotalAmount: number;
    shippingAmount: number;
    totalAmount: number;
    incoterm: string;
    validUntil: string;
    leadTimeWeeks: string | null;
    itemsCount: number;
    createdAt: string;
    order?: { id: string; orderNumber: string; status: string } | null;
    pdfUrl?: string | null;
  }>;
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
  currency: string;
  country: string;
}

export function QuotesListClient({
  quotes,
  pagination,
  currency,
  country,
}: QuotesListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get("status") || "ALL");
  const [isBespokeModalOpen, setIsBespokeModalOpen] = useState(false);

  // Bespoke Quote Form State
  const [isSubmittingBespoke, startSubmittingBespoke] = useTransition();
  const [bespokeData, setBespokeData] = useState({
    productName: "",
    craft: "Hand-Knotted",
    material: "100% New Zealand Wool & Botanical Silk",
    size: "8x10 ft (244x305 cm)",
    shape: "Rectangle",
    color: "",
    pantoneCode: "",
    quantity: 1,
    targetDeliveryWeeks: "Standard (6-8 weeks)",
    destinationCountry: country,
    notes: "",
  });
  const [bespokeMessage, setBespokeMessage] = useState<string | null>(null);

  const handleFilter = (status: string) => {
    setSelectedStatus(status);
    const params = new URLSearchParams(searchParams.toString());
    if (status && status !== "ALL") params.set("status", status);
    else params.delete("status");
    params.set("page", "1");
    router.push(`/trade/portal/quotes?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) params.set("search", searchTerm.trim());
    else params.delete("search");
    params.set("page", "1");
    router.push(`/trade/portal/quotes?${params.toString()}`);
  };

  const handleBespokeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bespokeData.productName.trim() || !bespokeData.size.trim()) return;

    startSubmittingBespoke(async () => {
      try {
        const res = await requestCustomQuote(bespokeData);
        setBespokeMessage(`Bespoke request #${res.rfqNumber} submitted successfully!`);
        setTimeout(() => {
          setIsBespokeModalOpen(false);
          setBespokeMessage(null);
          router.refresh();
        }, 1800);
      } catch (err: any) {
        setBespokeMessage(err.message || "Failed to submit custom quote.");
      }
    });
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl pb-16 lg:pb-0">
      {/* Page Header */}
      <PageHeader
        eyebrow="Commercial Negotiations"
        title="Proforma Quotes & RFQs"
        description="Review formal proforma estimates, negotiate line items or lead times, and convert agreed quotes into binding orders."
        actions={
          <button
            type="button"
            onClick={() => setIsBespokeModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Request Custom Quote</span>
          </button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Filters */}
        <div className="flex flex-wrap gap-2">
          {["ALL", "SENT", "ACCEPTED", "REVISION_REQUESTED", "DECLINED", "EXPIRED"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => handleFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedStatus === status
                  ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 font-semibold"
                  : "bg-stone-50 dark:bg-stone-800/60 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
              }`}
            >
              {status === "ALL" ? "All Quotes" : status.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search quote # or product..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-amber-500"
          />
        </form>
      </div>

      {/* Quotes List Table / Cards */}
      {quotes.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No quotations found"
          description={
            selectedStatus !== "ALL"
              ? `No quotes found matching status "${selectedStatus}". Try viewing all quotes.`
              : "You haven't requested any quotations yet. Browse our catalogue or submit a custom bespoke brief."
          }
          action={
            <button
              type="button"
              onClick={() => setIsBespokeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors shadow-xs"
            >
              <span>Request Bespoke Quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {quotes.map((q) => {
            const daysLeft = Math.ceil(
              (new Date(q.validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );
            return (
              <div
                key={q.id}
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                      {q.quoteNumber}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                      v{q.version}
                    </span>
                    <StatusBadge status={q.status} />
                    <span className="text-[11px] font-semibold text-stone-400">
                      Incoterm: {q.incoterm}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                    <span>{q.itemsCount} line items</span>
                    <span>&bull;</span>
                    <span>Lead time: {q.leadTimeWeeks || "6-8 weeks"}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Issued: {new Date(q.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span>&bull;</span>
                    <span className={daysLeft <= 3 && q.status === "SENT" ? "text-rose-600 font-semibold" : ""}>
                      {q.status === "SENT"
                        ? daysLeft > 0
                          ? `Valid for ${daysLeft} more days`
                          : "Expired"
                        : `Valid until ${new Date(q.validUntil).toLocaleDateString()}`}
                    </span>
                  </div>

                  {q.order && (
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5 pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Converted to Production Order #{q.order.orderNumber}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0">
                  <div className="text-left md:text-right">
                    <span className="font-serif text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 block">
                      {q.currency} {q.totalAmount.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-stone-400">
                      Includes trade discount &bull; Net CIF/FOB
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/trade/portal/quotes/${q.id}`}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
                    >
                      <span>Review Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <span className="text-xs text-stone-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount} quotes)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(pagination.page - 1));
                    router.push(`/trade/portal/quotes?${params.toString()}`);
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
                    router.push(`/trade/portal/quotes?${params.toString()}`);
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

      {/* Modal: Request Custom Bespoke Quote */}
      {isBespokeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
              <div>
                <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
                  Request Custom Bespoke Quotation
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  Direct submission to the Bhadohi atelier drafting team.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBespokeModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bespokeMessage ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium text-center">
                {bespokeMessage}
              </div>
            ) : (
              <form onSubmit={handleBespokeSubmit} className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Project / Rug Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={bespokeData.productName}
                    onChange={(e) => setBespokeData({ ...bespokeData, productName: e.target.value })}
                    placeholder="e.g. Palm Jumeirah Villa - Master Salon Bespoke Rug"
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Craft / Weaving Construction
                    </label>
                    <select
                      value={bespokeData.craft}
                      onChange={(e) => setBespokeData({ ...bespokeData, craft: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                    >
                      <option value="Hand-Knotted">Hand-Knotted (Traditional Tibetan/Persian Loom)</option>
                      <option value="Hand-Tufted">Hand-Tufted (Custom dense wool/silk)</option>
                      <option value="Hand-Loom Flatweave">Hand-Loom Flatweave / Dhurrie</option>
                      <option value="Cut & Loop Botanical Silk">Cut & Loop Botanical Silk</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Material Specification
                    </label>
                    <input
                      type="text"
                      value={bespokeData.material}
                      onChange={(e) => setBespokeData({ ...bespokeData, material: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Dimensions / Size *
                    </label>
                    <input
                      type="text"
                      required
                      value={bespokeData.size}
                      onChange={(e) => setBespokeData({ ...bespokeData, size: e.target.value })}
                      placeholder="e.g. 300x400 cm"
                      className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Shape
                    </label>
                    <select
                      value={bespokeData.shape}
                      onChange={(e) => setBespokeData({ ...bespokeData, shape: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                    >
                      <option value="Rectangle">Rectangle</option>
                      <option value="Round">Round</option>
                      <option value="Runner">Runner</option>
                      <option value="Oval">Oval</option>
                      <option value="Organic Freeform">Organic Freeform</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Quantity (pieces)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={bespokeData.quantity}
                      onChange={(e) => setBespokeData({ ...bespokeData, quantity: parseInt(e.target.value, 10) || 1 })}
                      className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Pantone TCX / TPX Palette Reference
                    </label>
                    <input
                      type="text"
                      value={bespokeData.pantoneCode}
                      onChange={(e) => setBespokeData({ ...bespokeData, pantoneCode: e.target.value })}
                      placeholder="e.g. 19-4052 TCX Classic Blue, 11-0601 TCX"
                      className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Destination Country / Delivery Schedule
                    </label>
                    <input
                      type="text"
                      value={bespokeData.destinationCountry}
                      onChange={(e) => setBespokeData({ ...bespokeData, destinationCountry: e.target.value })}
                      placeholder="e.g. UAE (Dubai)"
                      className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Design Notes & CAD Reference Links
                  </label>
                  <textarea
                    rows={3}
                    value={bespokeData.notes}
                    onChange={(e) => setBespokeData({ ...bespokeData, notes: e.target.value })}
                    placeholder="Provide design links (Google Drive, WeTransfer, Dropbox) or specific finishing instructions..."
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
                  />
                </div>

                <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsBespokeModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingBespoke}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
                  >
                    {isSubmittingBespoke && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Submit Bespoke Request</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Sticky Mobile Action Bar */}
      <StickyMobileBar
        summary={
          <div>
            <span className="text-[10px] text-stone-500 uppercase font-bold tracking-wider block">
              Custom Production
            </span>
            <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
              Need bespoke sizing?
            </span>
          </div>
        }
      >
        <button
          type="button"
          onClick={() => setIsBespokeModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Quote</span>
        </button>
      </StickyMobileBar>
    </div>
  );
}
