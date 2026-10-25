"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Trash2,
  FileSpreadsheet,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Plus,
  Minus,
  Sparkles,
} from "lucide-react";
import { submitRFQ } from "@/actions/rfq";
import { toast } from "sonner";
import { EmptyState, StickyMobileBar } from "@/components/trade/ui";

interface RFQBasketItem {
  productId?: string;
  productName: string;
  productSlug?: string;
  productImage?: string;
  craft?: string;
  size: string;
  quantity: number;
  unitPrice?: number;
  notes?: string;
}

interface TradeRfqBasketProps {
  currency: string;
  companyName: string;
  discountPercent: number;
}

export function TradeRfqBasket({ currency, companyName, discountPercent }: TradeRfqBasketProps) {
  const [items, setItems] = useState<RFQBasketItem[]>([]);
  const [projectNotes, setProjectNotes] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingCountry, setShippingCountry] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRfq, setSubmittedRfq] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load basket from sessionStorage on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("knotiq_trade_rfq_basket");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (e) {
      console.warn("Could not load RFQ basket:", e);
    }
  }, []);

  const updateQuantity = (index: number, newQty: number) => {
    if (newQty < 1) return;
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], quantity: newQty };
      try {
        sessionStorage.setItem("knotiq_trade_rfq_basket", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const removeItem = (index: number) => {
    setItems((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      try {
        sessionStorage.setItem("knotiq_trade_rfq_basket", JSON.stringify(updated));
      } catch {}
      return updated;
    });
    toast.info("Item removed from RFQ basket.");
  };

  const clearBasket = () => {
    setItems([]);
    try {
      sessionStorage.removeItem("knotiq_trade_rfq_basket");
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMsg("Your RFQ basket is empty. Please add items from the Trade Catalog.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const result = await submitRFQ({
        items: items.map((i) => ({
          ...i,
          productId: i.productId || "custom-item",
        })),
        notes: projectNotes,
        shippingAddress: {
          city: shippingCity,
          country: shippingCountry,
        },
      });

      if (result.success && result.rfqNumber) {
        setSubmittedRfq(result.rfqNumber);
        clearBasket();
        toast.success(`RFQ #${result.rfqNumber} successfully created!`);
      } else {
        setErrorMsg(result.message || "Failed to submit quote request. Please try again.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "An unexpected error occurred. Please contact concierge.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Total estimate calculation
  const totalEstimated = items.reduce(
    (acc, item) => acc + (item.unitPrice || 0) * item.quantity,
    0
  );

  // Success Confirmation Screen
  if (submittedRfq) {
    return (
      <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center max-w-2xl mx-auto shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center mb-6">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 mb-3">
          RFQ Successfully Generated
        </span>

        <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium mb-3">
          Request for Quotation Submitted
        </h2>

        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-md mx-auto mb-6">
          Your formal RFQ has been logged and transmitted to our Bhadohi loom planning office.
          A formal pro-forma quote with scheduled loom milestones will be issued within 24 hours.
        </p>

        <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-xs sm:text-sm space-y-2 mb-8 max-w-sm mx-auto text-left">
          <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
            <span className="text-stone-500">RFQ Number:</span>
            <span className="font-mono font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              #{submittedRfq}
            </span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
            <span className="text-stone-500">Account:</span>
            <span className="font-medium text-stone-900 dark:text-stone-100 truncate">
              {companyName}
            </span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-stone-500">Status:</span>
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              SUBMITTED (In Review)
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/trade/portal/history"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
          >
            View RFQ History
          </Link>
          <Link
            href="/trade/portal/catalog"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            Add More Items
          </Link>
        </div>
      </div>
    );
  }

  // Empty State
  if (items.length === 0) {
    return (
      <EmptyState
        title="Your RFQ Basket is Empty"
        description={`Browse our exclusive trade catalog to add rugs with your ${discountPercent}% partner rate, or request custom palace sizes.`}
        icon={<FileSpreadsheet className="w-6 h-6" />}
        action={
          <Link
            href="/trade/portal/catalog"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors shadow-xs"
          >
            <span>Browse Trade Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Items List */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
          <h2 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100">
            Selected Items ({items.length})
          </h2>
          <button
            type="button"
            onClick={clearBasket}
            className="text-xs text-red-600 hover:text-red-700 underline"
          >
            Clear Basket
          </button>
        </div>

        {items.map((item, idx) => (
          <div
            key={`${item.productId}-${item.size}-${idx}`}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center gap-4 sm:gap-6 shadow-sm"
          >
            {item.productImage && (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0 relative">
                <Image
                  src={item.productImage}
                  alt={item.productName}
                  fill
                  className="object-cover"
                />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 block">
                {item.craft || "Handmade"}
              </span>
              <h3 className="font-serif text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 truncate">
                {item.productName}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Size: <span className="font-medium text-stone-800 dark:text-stone-200">{item.size}</span>
              </p>
              {item.unitPrice && item.unitPrice > 0 ? (
                <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 mt-1">
                  {currency} {item.unitPrice.toLocaleString()}{" "}
                  <span className="text-[10px] text-stone-400 font-normal">/ unit</span>
                </p>
              ) : null}
            </div>

            {/* Quantity Controls */}
            <div className="flex items-center gap-2 border border-stone-200 dark:border-stone-700 rounded-lg p-1 shrink-0">
              <button
                type="button"
                onClick={() => updateQuantity(idx, item.quantity - 1)}
                className="w-6 h-6 flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs font-semibold text-stone-900 dark:text-stone-100 w-6 text-center">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(idx, item.quantity + 1)}
                className="w-6 h-6 flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Delete button */}
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="text-stone-400 hover:text-red-600 p-1 shrink-0"
              title="Remove item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* RFQ Order Summary & Submission Form */}
      <div className="lg:col-span-1">
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <h3 className="font-serif text-base font-medium text-stone-900 dark:text-stone-100">
              RFQ Summary
            </h3>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Pricing Total */}
          {totalEstimated > 0 && (
            <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-xs space-y-2">
              <div className="flex justify-between items-center text-stone-500">
                <span>Total Items:</span>
                <span className="font-medium text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                  {items.reduce((acc, i) => acc + i.quantity, 0)} units
                </span>
              </div>
              <div className="flex justify-between items-center text-stone-500">
                <span>Partner Discount:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                  {discountPercent}% Trade Rate
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-stone-200/60 dark:border-stone-750">
                <span className="font-semibold text-stone-900 dark:text-stone-100">
                  Estimated Trade Total:
                </span>
                <span className="font-serif text-base font-bold text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                  {currency} {totalEstimated.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          {/* Destination Details */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Destination City &amp; Country <span className="text-stone-400 font-normal">(For freight estimate)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="City"
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
              />
              <input
                type="text"
                placeholder="Country"
                value={shippingCountry}
                onChange={(e) => setShippingCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
              />
            </div>
          </div>

          {/* Project Notes */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Project / Custom Loom Notes <span className="text-stone-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={projectNotes}
              onChange={(e) => setProjectNotes(e.target.value)}
              placeholder="e.g. Required delivery by Q4, private label backing tags, specific Pantone color matching..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Transmitting RFQ...</span>
              </>
            ) : (
              <>
                <FileSpreadsheet className="w-4 h-4" />
                <span>Submit RFQ to Bhadohi Loom</span>
              </>
            )}
          </button>

          <p className="text-[10px] text-stone-400 text-center leading-relaxed">
            Submitting an RFQ does not constitute an immediate payment charge. Formal pro-forma
            invoices and shipping schedules will be confirmed with your concierge.
          </p>
        </form>
      </div>

      {/* Sticky Mobile Action Bar (<640px) */}
      <StickyMobileBar
        summary={
          <div>
            <span className="font-serif text-xs font-bold text-stone-900 dark:text-stone-100 block">
              {items.reduce((acc, i) => acc + i.quantity, 0)} Items Selected
            </span>
            {totalEstimated > 0 && (
              <span className="text-[11px] font-mono font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                Est: {currency} {totalEstimated.toLocaleString()}
              </span>
            )}
          </div>
        }
      >
        <button
          type="button"
          onClick={handleSubmit as any}
          disabled={isSubmitting}
          className="px-5 py-2.5 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 shadow-xs flex items-center gap-1.5"
        >
          {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>Submit RFQ</span>
        </button>
      </StickyMobileBar>
    </div>
  );
}
