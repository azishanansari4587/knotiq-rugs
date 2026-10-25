"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  respondToQuote,
  convertQuoteToOrder,
  sendTradeMessage,
} from "@/actions/trade-portal";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  Calendar,
  Layers,
  Download,
  AlertTriangle,
  MessageSquare,
  ShieldCheck,
  Send,
  Loader2,
  X,
  Package,
} from "lucide-react";
import {
  PageHeader,
  StatusBadge,
  ConfirmDialog,
  StickyMobileBar,
} from "@/components/trade/ui";
import { toast } from "sonner";

interface QuoteDetailClientProps {
  quote: any;
  account: {
    id: string;
    companyName: string;
    currency: string;
  };
  savedAddresses: Array<{
    id: string;
    label: string;
    recipientName: string;
    streetAddress: string;
    city: string;
    country: string;
  }>;
}

export function QuoteDetailClient({ quote, account, savedAddresses }: QuoteDetailClientProps) {
  const router = useRouter();

  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isDeclineDialogOpen, setIsDeclineDialogOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [revisionComments, setRevisionComments] = useState("");
  const [buyerPoNumber, setBuyerPoNumber] = useState("");
  const [selectedAddressId, setSelectedAddressId] = useState(savedAddresses[0]?.id || "");
  const [actionError, setActionError] = useState<string | null>(null);

  const [isPendingAction, startAction] = useTransition();

  const daysLeft = Math.ceil(
    (new Date(quote.validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const handleAccept = () => {
    setActionError(null);
    startAction(async () => {
      try {
        await respondToQuote({
          quoteId: quote.id,
          action: "ACCEPT",
        });
        toast.success("Quote accepted. Please confirm your PO and shipping destination.");
        setIsConvertModalOpen(true);
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to accept quote.");
      }
    });
  };

  const handleDeclineClick = () => {
    setIsDeclineDialogOpen(true);
  };

  const handleConfirmDecline = () => {
    setActionError(null);
    startAction(async () => {
      try {
        await respondToQuote({
          quoteId: quote.id,
          action: "DECLINE",
          comments: declineReason.trim() || "Declined by trade partner.",
        });
        setIsDeclineDialogOpen(false);
        toast.info("Quotation has been declined.");
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to decline quote.");
      }
    });
  };

  const handleRevisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionComments.trim()) return;

    setActionError(null);
    startAction(async () => {
      try {
        await respondToQuote({
          quoteId: quote.id,
          action: "REVISION_REQUESTED",
          comments: revisionComments,
        });
        setIsRevisionModalOpen(false);
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to request revision.");
      }
    });
  };

  const handleConvertToOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    startAction(async () => {
      try {
        const res = await convertQuoteToOrder({
          quoteId: quote.id,
          buyerPoNumber,
          shippingAddressId: selectedAddressId,
        });
        router.push(`/trade/portal/orders/${res.orderId}`);
      } catch (err: any) {
        setActionError(err.message || "Failed to convert quote to order.");
      }
    });
  };

  return (
    <div className="space-y-8 max-w-5xl pb-16">
      {/* Top Page Header */}
      <PageHeader
        backHref="/trade/portal/quotes"
        backLabel="Back to All Quotes"
        eyebrow="Commercial Proforma Quotation"
        title={quote.quoteNumber}
        description={`Issued for ${account.companyName} • Incoterm: ${quote.incoterm || "FOB (Bhadohi / Mumbai)"}`}
        actions={
          quote.status === "SENT" ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDeclineClick}
                disabled={isPendingAction}
                className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider disabled:opacity-50 transition-colors"
              >
                Decline Quote
              </button>
              <button
                type="button"
                onClick={() => setIsRevisionModalOpen(true)}
                disabled={isPendingAction}
                className="px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-semibold uppercase tracking-wider disabled:opacity-50 transition-colors"
              >
                Request Revision
              </button>
              <button
                type="button"
                onClick={handleAccept}
                disabled={isPendingAction}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-50 transition-colors shadow-xs"
              >
                {isPendingAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Accept Quote</span>
              </button>
            </div>
          ) : quote.status === "ACCEPTED" && !quote.order ? (
            <button
              type="button"
              onClick={() => setIsConvertModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
            >
              <Package className="w-4 h-4" />
              <span>Generate Production PO</span>
            </button>
          ) : undefined
        }
      />

      {actionError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Quote Document Header Card */}
      <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="font-mono text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {quote.quoteNumber}
              </span>
              <span className="text-xs uppercase font-bold px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                Revision v{quote.version}
              </span>
              <StatusBadge status={quote.status} />
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Contract Proforma Quotation &bull; Issued by Knotiq Rugs Atelier
            </p>
          </div>

          <div className="text-left md:text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-0.5">
              Validity Status
            </span>
            <span className={`text-xs font-semibold flex items-center md:justify-end gap-1 ${daysLeft <= 3 && quote.status === "SENT" ? "text-rose-600" : "text-stone-700 dark:text-stone-300"}`}>
              <Clock className="w-3.5 h-3.5" />
              <span>
                {quote.status === "SENT"
                  ? daysLeft > 0
                    ? `Expires in ${daysLeft} days (${new Date(quote.validUntil).toLocaleDateString()})`
                    : "Expired"
                  : `Valid until ${new Date(quote.validUntil).toLocaleDateString()}`}
              </span>
            </span>
          </div>
        </div>

        {/* Commercial Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-stone-50/70 dark:bg-stone-800/30 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-0.5">
              Commercial Incoterm
            </span>
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              {quote.incoterm || "FOB (Bhadohi / Mumbai)"}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-0.5">
              Est. Lead Time
            </span>
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              {quote.leadTimeWeeks || "6-8 weeks from strike-off"}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-0.5">
              Payment Terms
            </span>
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              {quote.paymentTerms || "50% advance / 50% dispatch"}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-0.5">
              Currency
            </span>
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              {quote.currency} (Invoiced)
            </span>
          </div>
        </div>

        {/* Line Items Table */}
        <div>
          <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 mb-3">
            Quoted Line Items ({quote.items.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400 uppercase font-semibold text-[10px] tracking-wider">
                  <th className="py-2.5 px-2">Article Name & Specs</th>
                  <th className="py-2.5 px-2">Craft & Material</th>
                  <th className="py-2.5 px-2">Size / Shape</th>
                  <th className="py-2.5 px-2 text-right">Unit MSRP</th>
                  <th className="py-2.5 px-2 text-right">Net Trade Price</th>
                  <th className="py-2.5 px-2 text-center w-16">Qty</th>
                  <th className="py-2.5 px-2 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {quote.items.map((item: any) => (
                  <tr key={item.id}>
                    <td className="py-3 px-2">
                      <span className="font-bold text-stone-900 dark:text-stone-100 block">
                        {item.productName}
                      </span>
                      {item.sku && (
                        <span className="font-mono text-[10px] text-stone-400 block">
                          SKU: {item.sku}
                        </span>
                      )}
                      {item.notes && (
                        <span className="text-[11px] text-amber-600 block mt-0.5">
                          Note: {item.notes}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <span className="font-medium block">{item.craft || "Hand-Knotted"}</span>
                      <span className="text-[11px] text-stone-400 block">{item.material || "Wool"}</span>
                    </td>
                    <td className="py-3 px-2">
                      <span className="block font-medium">{item.size}</span>
                      <span className="text-[11px] text-stone-400 block">{item.shape || "Rectangle"}</span>
                    </td>
                    <td className="py-3 px-2 text-right text-stone-400 line-through font-mono tabular-nums">
                      {item.unitRetailPrice ? `${quote.currency} ${item.unitRetailPrice.toLocaleString()}` : "—"}
                    </td>
                    <td className="py-3 px-2 text-right font-medium text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                      {quote.currency} {item.unitTradePrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-center font-mono font-medium tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                      {quote.currency} {item.totalPrice.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Commercial Summary Footer */}
        <div className="pt-6 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row justify-between gap-6">
          <div className="max-w-md space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
              Atelier Production Remarks
            </span>
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              {quote.notes ||
                "Includes complimentary yarn strike-off sample for color & pile density approval before full loom setup. Air freight or container ocean freight quoted per agreed Incoterms."}
            </p>
          </div>

          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between text-stone-500">
              <span>Subtotal Trade Items:</span>
              <span className="font-medium text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                {quote.currency} {quote.subtotalAmount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-stone-500">
              <span>Estimated Freight ({quote.incoterm}):</span>
              <span className="font-medium text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                {quote.shippingAmount > 0 ? `${quote.currency} ${quote.shippingAmount.toLocaleString()}` : "Included in contract"}
              </span>
            </div>
            <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex justify-between text-sm font-bold text-stone-900 dark:text-stone-100">
              <span>Total Binding Estimate:</span>
              <span className="font-serif text-lg text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {quote.currency} {quote.totalAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Converted Order Banner if order exists */}
        {quote.order && (
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <div>
                <span className="font-semibold text-xs text-emerald-950 dark:text-emerald-200 block">
                  Production Order Active: #{quote.order.orderNumber}
                </span>
                <span className="text-[11px] text-emerald-800 dark:text-emerald-400">
                  Status: {quote.order.status} &bull; Buyer PO: {quote.order.buyerPoNumber || "N/A"}
                </span>
              </div>
            </div>
            <Link
              href={`/trade/portal/orders/${quote.order.id}`}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors shadow-xs"
            >
              View Order Timeline &rarr;
            </Link>
          </div>
        )}
      </div>

      {/* Modal: Request Revision */}
      {isRevisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Request Quote Revision
              </h3>
              <button
                type="button"
                onClick={() => setIsRevisionModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-stone-500">
              Specify requested changes to dimensions, material blends, lead times, or volume price adjustments. Your account manager will revise the quote snapshot.
            </p>
            <form onSubmit={handleRevisionSubmit} className="space-y-4">
              <textarea
                required
                rows={4}
                value={revisionComments}
                onChange={(e) => setRevisionComments(e.target.value)}
                placeholder="e.g. Please revise line item 2 to 9x12 ft and quote expedited 4-week air shipping."
                className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRevisionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold text-stone-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPendingAction}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Send Revision Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Convert to Order with Buyer PO */}
      {isConvertModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                  Convert Quote to Production Order
                </h3>
                <span className="text-xs text-stone-400">
                  Quote #{quote.quoteNumber} &bull; Total: {quote.currency} {quote.totalAmount.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsConvertModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConvertToOrder} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Buyer Purchase Order (PO) Number
                </label>
                <input
                  type="text"
                  value={buyerPoNumber}
                  onChange={(e) => setBuyerPoNumber(e.target.value)}
                  placeholder="e.g. PO-2026-9812"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              {savedAddresses.length > 0 && (
                <div>
                  <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Select Delivery Destination
                  </label>
                  <select
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                  >
                    {savedAddresses.map((addr) => (
                      <option key={addr.id} value={addr.id}>
                        {addr.label}: {addr.streetAddress}, {addr.city}, {addr.country}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200">
                <span className="font-bold block mb-1">Next Production Steps:</span>
                <p className="text-[11px] leading-relaxed">
                  Upon confirmation, a formal Proforma Invoice (PI) will be issued. The master weavers in Bhadohi will prepare physical yarn strike-offs for your sign-off before full-scale loom production begins.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsConvertModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 font-semibold text-stone-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPendingAction}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold uppercase tracking-wider disabled:opacity-50 shadow-xs"
                >
                  {isPendingAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm & Issue Order</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Accessible ConfirmDialog for Declining Quote */}
      <ConfirmDialog
        isOpen={isDeclineDialogOpen}
        onCancel={() => setIsDeclineDialogOpen(false)}
        onConfirm={handleConfirmDecline}
        title="Decline Quotation"
        message={`Are you sure you wish to decline quotation #${quote.quoteNumber}? You can request a revision instead if dimensions, lead times, or volume pricing need adjustments.`}
        confirmLabel="Confirm Decline"
        variant="danger"
        isLoading={isPendingAction}
      >
        <div className="mt-3 text-left">
          <label className="block text-[11px] font-semibold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Reason / Notes (Optional feedback for atelier)
          </label>
          <textarea
            rows={2}
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="e.g. Project timeline changed, or client selected different sample..."
            className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100"
          />
        </div>
      </ConfirmDialog>

      {/* Sticky Mobile Action Bar (<640px) */}
      {quote.status === "SENT" && (
        <StickyMobileBar
          summary={
            <div>
              <span className="font-mono text-xs font-bold text-stone-900 dark:text-stone-100 block tabular-nums">
                {quote.quoteNumber}
              </span>
              <span className="text-[11px] font-mono font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                {quote.currency} {quote.totalAmount.toLocaleString()}
              </span>
            </div>
          }
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRevisionModalOpen(true)}
              className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-300"
            >
              Revise
            </button>
            <button
              type="button"
              onClick={handleAccept}
              disabled={isPendingAction}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider shadow-xs"
            >
              {isPendingAction ? "Processing..." : "Accept"}
            </button>
          </div>
        </StickyMobileBar>
      )}
    </div>
  );
}
