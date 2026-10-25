"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  respondToStrikeOff,
  confirmOrderDelivery,
  submitOrderClaim,
  sendTradeMessage,
} from "@/actions/trade-portal";
import {
  Package,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Truck,
  ShieldCheck,
  AlertTriangle,
  Download,
  FileCheck,
  FileText,
  Calendar,
  Layers,
  Sparkles,
  Camera,
  MessageSquare,
  AlertCircle,
  ExternalLink,
  Loader2,
  X,
} from "lucide-react";
import Image from "next/image";
import {
  PageHeader,
  StatusBadge,
  Timeline,
  ConfirmDialog,
  StickyMobileBar,
} from "@/components/trade/ui";
import { toast } from "sonner";

interface OrderDetailClientProps {
  order: any;
  account: {
    id: string;
    companyName: string;
    currency: string;
  };
}

export function OrderDetailClient({ order, account }: OrderDetailClientProps) {
  const router = useRouter();

  const [isStrikeOffModalOpen, setIsStrikeOffModalOpen] = useState(false);
  const [strikeOffNotes, setStrikeOffNotes] = useState("");
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false);
  const [claimType, setClaimType] = useState("DAMAGE");
  const [claimDescription, setClaimDescription] = useState("");
  const [claimPhotoUrl, setClaimPhotoUrl] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const [isPendingAction, startAction] = useTransition();

  const handleStrikeOffDecision = (approved: boolean) => {
    setActionError(null);
    startAction(async () => {
      try {
        await respondToStrikeOff({
          orderId: order.id,
          approved,
          notes: strikeOffNotes,
        });
        setIsStrikeOffModalOpen(false);
        toast.success(approved ? "Strike-off approved. Weavers commenced body weaving." : "Adjustments requested for strike-off.");
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to submit strike-off decision.");
      }
    });
  };

  const handleConfirmDeliveryClick = () => {
    setIsDeliveryDialogOpen(true);
  };

  const handleExecuteDeliveryConfirmation = () => {
    setActionError(null);
    startAction(async () => {
      try {
        await confirmOrderDelivery({ orderId: order.id });
        setIsDeliveryDialogOpen(false);
        toast.success("Delivery confirmed. Order marked as DELIVERED.");
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to confirm delivery.");
      }
    });
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimDescription.trim()) return;

    setActionError(null);
    startAction(async () => {
      try {
        await submitOrderClaim({
          orderId: order.id,
          claimType,
          description: claimDescription,
          photoUrls: claimPhotoUrl.trim() ? [claimPhotoUrl.trim()] : [],
        });
        setIsClaimModalOpen(false);
        toast.success("Your claim report has been filed and sent to quality control & account manager.");
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to submit claim.");
      }
    });
  };

  // Milestone stages definition
  const MILESTONE_STAGES = [
    { stage: "YARN_DYEING", label: "Yarn Dyeing", desc: "Batch color formulation & pot dyeing" },
    { stage: "LOOM_SETUP", label: "Loom Drafting", desc: "Warp tensioning & master graph setup" },
    { stage: "STRIKE_OFF_APPROVAL", label: "Strike-Off Sample", desc: "Physical swatch approval before body weaving" },
    { stage: "WEAVING", label: "Master Weaving", desc: "Artisan hand-knotting on Bhadohi looms" },
    { stage: "WASHING_FINISHING", label: "Herbal Wash & Shear", desc: "Organic lustre wash, sun-drying & clipping" },
    { stage: "QC_INSPECTION", label: "Quality Audit", desc: "18-point inspection & dimensional tolerance" },
    { stage: "PACKAGING", label: "Export Packaging", desc: "Double waterproof rolling & container prep" },
  ];

  const timelineSteps = MILESTONE_STAGES.map((st, idx) => {
    const matchingRecorded = order.milestones.find((m: any) => m.stage === st.stage);
    const isCompleted = !!matchingRecorded?.completedAt;
    const isCurrent = !isCompleted && (!order.milestones[idx - 1] || order.milestones[idx - 1]?.completedAt);

    return {
      id: st.stage,
      title: matchingRecorded?.title || st.label,
      description: matchingRecorded?.description || st.desc,
      timestamp: matchingRecorded?.completedAt
        ? `Completed on ${new Date(matchingRecorded.completedAt).toLocaleDateString()}`
        : undefined,
      status: (isCompleted ? "COMPLETED" : isCurrent ? "CURRENT" : "UPCOMING") as "COMPLETED" | "CURRENT" | "UPCOMING",
      meta:
        matchingRecorded?.mediaUrls && matchingRecorded.mediaUrls.length > 0 ? (
          <div className="flex gap-2 pt-2">
            {matchingRecorded.mediaUrls.map((url: string, i: number) => (
              <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
                <Image src={url} alt="Milestone photo" fill className="object-cover" />
              </div>
            ))}
          </div>
        ) : undefined,
    };
  });

  return (
    <div className="space-y-8 max-w-5xl pb-16">
      {/* Top Page Header */}
      <PageHeader
        backHref="/trade/portal/orders"
        backLabel="Back to All Orders"
        eyebrow="Production Order Specification"
        title={order.orderNumber}
        description={`Contract Terms: ${order.incoterm} • Confirmed ${new Date(order.confirmedAt).toLocaleDateString()}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {order.status === "SHIPPED" && (
              <button
                type="button"
                onClick={handleConfirmDeliveryClick}
                disabled={isPendingAction}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm Delivery</span>
              </button>
            )}

            {order.status === "DELIVERED" && (
              <button
                type="button"
                onClick={() => setIsClaimModalOpen(true)}
                className="px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 hover:bg-rose-50 text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Report Damage / Claim
              </button>
            )}

            <Link
              href={`/trade/portal/messages?orderId=${order.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Message Manager</span>
            </Link>
          </div>
        }
      />

      {actionError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Main Order Header Card */}
      <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <span className="font-mono text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {order.orderNumber}
              </span>
              {order.buyerPoNumber && (
                <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 tabular-nums">
                  Buyer PO: {order.buyerPoNumber}
                </span>
              )}
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Contract Terms: {order.incoterm} &bull; Confirmed {new Date(order.confirmedAt).toLocaleDateString()}
            </p>
          </div>

          <div className="text-left md:text-right">
            <span className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 block font-mono tabular-nums">
              {order.currency} {order.totalAmount.toLocaleString()}
            </span>
            <span className="text-xs text-stone-400 font-mono tabular-nums">
              Paid: {order.currency} {order.paidAmount.toLocaleString()} &bull; Balance Due: {order.currency} {order.balanceDue.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Strike-Off Approval Callout if Needed */}
        {order.strikeOffRequired && (
          <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            order.strikeOffApproved
              ? "bg-emerald-50/60 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/50"
              : "bg-amber-50/80 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900/50"
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                order.strikeOffApproved
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300"
              }`}>
                {order.strikeOffApproved ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              </div>
              <div>
                <span className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100 block">
                  {order.strikeOffApproved ? "Physical Strike-Off Approved" : "Strike-Off Sample Sign-Off Required"}
                </span>
                <span className="text-xs text-stone-600 dark:text-stone-400 block mt-0.5">
                  {order.strikeOffApproved
                    ? `Strike-off approved. Weavers are executing full loom production. Note: ${order.strikeOffNotes || "None"}`
                    : "The 1x1 ft physical corner sample has been crafted. Please inspect and approve or request adjustments."}
                </span>
              </div>
            </div>

            {!order.strikeOffApproved && (
              <button
                type="button"
                onClick={() => setIsStrikeOffModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider shrink-0 transition-colors shadow-xs"
              >
                Sign Off Strike-Off
              </button>
            )}
          </div>
        )}

        {/* Milestone Production Timeline */}
        <div>
          <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 mb-6 flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-600" />
            <span>Atelier Manufacturing Timeline</span>
          </h3>

          <Timeline steps={timelineSteps} orientation="vertical" />
        </div>

        {/* Live Shipments & Bill of Lading */}
        {order.shipments.length > 0 && (
          <div className="pt-6 border-t border-stone-100 dark:border-stone-800">
            <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 mb-4 flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-600" />
              <span>Logistics & Shipment Details</span>
            </h3>

            <div className="space-y-3">
              {order.shipments.map((ship: any) => (
                <div
                  key={ship.id}
                  className="p-5 rounded-2xl bg-stone-50/70 dark:bg-stone-800/30 border border-stone-200 dark:border-stone-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-stone-900 dark:text-stone-100">
                        {ship.carrier} ({ship.shippingType})
                      </span>
                      <span className="font-mono text-xs text-stone-500">
                        #{ship.trackingNumber}
                      </span>
                      {ship.deliveredAt && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                          Delivered on {new Date(ship.deliveredAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 flex flex-wrap gap-x-3">
                      <span>Dispatched: {new Date(ship.dispatchedAt).toLocaleDateString()}</span>
                      {ship.estimatedArrival && (
                        <span>Est. Arrival: {new Date(ship.estimatedArrival).toLocaleDateString()}</span>
                      )}
                      {ship.billOfLading && (
                        <span>Bill of Lading: {ship.billOfLading}</span>
                      )}
                    </div>
                  </div>

                  {ship.trackingUrl && (
                    <a
                      href={ship.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-medium transition-colors shrink-0"
                    >
                      <span>Carrier Tracking</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Export Compliance Documents */}
        <div className="pt-6 border-t border-stone-100 dark:border-stone-800">
          <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 mb-3 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-amber-600" />
            <span>Export & Customs Documents</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 mb-4">
            Certified commercial documentation authenticated by our Bhadohi export documentation desk.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { title: "Proforma Invoice (PI)", code: `PI-${order.orderNumber}` },
              { title: "Commercial Export Invoice", code: `CI-${order.orderNumber}` },
              { title: "Customs Packing List", code: `PL-${order.orderNumber}` },
              { title: "Certificate of Origin (CoO)", code: `COO-IND-${order.orderNumber.slice(-6)}` },
              { title: "Air Waybill / Ocean BL", code: order.shipments[0]?.billOfLading || "Pending Dispatch" },
            ].map((doc, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/20 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold text-stone-900 dark:text-stone-100 block truncate">
                    {doc.title}
                  </span>
                  <span className="font-mono text-[10px] text-stone-400 block">
                    {doc.code}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info(`Downloading signed copy of ${doc.title}...`)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
                  title="Download Document"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Order Items Table */}
        <div className="pt-6 border-t border-stone-100 dark:border-stone-800">
          <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 mb-3">
            Manufacturing Line Items ({order.items.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400 uppercase font-semibold text-[10px] tracking-wider">
                  <th className="py-2.5 px-2">Article / Specs</th>
                  <th className="py-2.5 px-2">Craft & Material</th>
                  <th className="py-2.5 px-2">Size / Color</th>
                  <th className="py-2.5 px-2 text-right">Unit Price</th>
                  <th className="py-2.5 px-2 text-center w-16">Qty</th>
                  <th className="py-2.5 px-2 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {order.items.map((it: any) => (
                  <tr key={it.id}>
                    <td className="py-3 px-2">
                      <span className="font-bold text-stone-900 dark:text-stone-100 block">
                        {it.productName}
                      </span>
                      {it.sku && (
                        <span className="font-mono text-[10px] text-stone-400 block tabular-nums">
                          SKU: {it.sku}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <span className="block font-medium">{it.craft}</span>
                      <span className="text-[11px] text-stone-400 block">{it.material}</span>
                    </td>
                    <td className="py-3 px-2">
                      <span className="block font-medium">{it.size}</span>
                      <span className="text-[11px] text-stone-400 block">{it.color || "Standard"}</span>
                    </td>
                    <td className="py-3 px-2 text-right font-medium font-mono tabular-nums">
                      {order.currency} {it.unitPrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-center font-mono font-medium tabular-nums">
                      {it.quantity}
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                      {order.currency} {it.totalPrice.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal: Strike-Off Sign-Off */}
      {isStrikeOffModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Strike-Off Sample Sign-Off
              </h3>
              <button
                type="button"
                onClick={() => setIsStrikeOffModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed">
              Have you examined the high-resolution photo or received the physical yarn specimen for color accuracy, knot density, and pile touch?
            </p>
            <textarea
              rows={3}
              value={strikeOffNotes}
              onChange={(e) => setStrikeOffNotes(e.target.value)}
              placeholder="Provide comments or requested adjustments (e.g. Approved with no changes, or adjust shade of blue 10% lighter)..."
              className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-stone-50/50 dark:bg-stone-800/40"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleStrikeOffDecision(false)}
                disabled={isPendingAction}
                className="px-4 py-2 rounded-xl border border-amber-300 text-amber-700 text-xs font-semibold"
              >
                Request Adjustments
              </button>
              <button
                type="button"
                onClick={() => handleStrikeOffDecision(true)}
                disabled={isPendingAction}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider"
              >
                Approve & Proceed to Weaving
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Damage / Claim Filing */}
      {isClaimModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                File Damage / Claim Report
              </h3>
              <button
                type="button"
                onClick={() => setIsClaimModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleClaimSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Claim Type
                </label>
                <select
                  value={claimType}
                  onChange={(e) => setClaimType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                >
                  <option value="TRANSIT_DAMAGE">Transit / Courier Packaging Damage</option>
                  <option value="WEAVING_DEFECT">Weaving / Pile Imperfection</option>
                  <option value="DIMENSIONAL_DISCREPANCY">Dimensional / Size Discrepancy (&gt;3%)</option>
                  <option value="COLOR_DISCREPANCY">Color / Dye Lot Deviation</option>
                  <option value="SHORT_SHIPMENT">Missing Quantity / Shortage</option>
                </select>
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Description of Issue *
                </label>
                <textarea
                  required
                  rows={3}
                  value={claimDescription}
                  onChange={(e) => setClaimDescription(e.target.value)}
                  placeholder="Detail the issue with measurements and location on the rug..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Photo / Video Evidence URL
                </label>
                <input
                  type="url"
                  value={claimPhotoUrl}
                  onChange={(e) => setClaimPhotoUrl(e.target.value)}
                  placeholder="https://drive.google.com/... or image link"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsClaimModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPendingAction}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold uppercase tracking-wider"
                >
                  Submit Official Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Accessible ConfirmDialog for Delivery Confirmation */}
      <ConfirmDialog
        isOpen={isDeliveryDialogOpen}
        onCancel={() => setIsDeliveryDialogOpen(false)}
        onConfirm={handleExecuteDeliveryConfirmation}
        title="Confirm Order Delivery"
        message={`Confirm physical receipt and quality acceptance for Order #${order.orderNumber}? Once confirmed, the order will transition to DELIVERED status.`}
        confirmLabel="Confirm Receipt & Delivery"
        variant="primary"
        isLoading={isPendingAction}
      />

      {/* Sticky Mobile Action Bar (<640px) */}
      {order.status === "SHIPPED" ? (
        <StickyMobileBar
          summary={
            <div>
              <span className="font-mono text-xs font-bold text-stone-900 dark:text-stone-100 block tabular-nums">
                {order.orderNumber}
              </span>
              <span className="text-[11px] text-stone-500">Shipped &bull; Carrier In Transit</span>
            </div>
          }
        >
          <button
            type="button"
            onClick={handleConfirmDeliveryClick}
            disabled={isPendingAction}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider shadow-xs"
          >
            {isPendingAction ? "Confirming..." : "Confirm Delivery"}
          </button>
        </StickyMobileBar>
      ) : order.strikeOffRequired && !order.strikeOffApproved ? (
        <StickyMobileBar
          summary={
            <div>
              <span className="font-mono text-xs font-bold text-stone-900 dark:text-stone-100 block tabular-nums">
                {order.orderNumber}
              </span>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">Strike-Off Sign-Off</span>
            </div>
          }
        >
          <button
            type="button"
            onClick={() => setIsStrikeOffModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider shadow-xs"
          >
            Sign Off Sample
          </button>
        </StickyMobileBar>
      ) : null}
    </div>
  );
}
