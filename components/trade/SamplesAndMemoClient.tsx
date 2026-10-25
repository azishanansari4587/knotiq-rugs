"use client";

import React, { useState, useTransition } from "react";
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  Plus,
  RefreshCw,
  Loader2,
  X,
  Lock,
} from "lucide-react";
import { TradeSampleRequestForm } from "@/components/trade/TradeSampleRequestForm";
import {
  requestMemoExtension,
  createRugHold,
  releaseRugHold,
} from "@/actions/trade-portal";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface SamplesAndMemoClientProps {
  companyName: string;
  sampleRequests: any[];
  memos: any[];
  holds: any[];
}

export function SamplesAndMemoClient({
  companyName,
  sampleRequests,
  memos,
  holds,
}: SamplesAndMemoClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"swatches" | "memos" | "holds">("swatches");

  // Extension Modal State
  const [selectedMemoForExtension, setSelectedMemoForExtension] = useState<any | null>(null);
  const [extensionDate, setExtensionDate] = useState("");
  const [extensionReason, setExtensionReason] = useState("");

  // Hold Modal State
  const [isHoldModalOpen, setIsHoldModalOpen] = useState(false);
  const [holdProductId, setHoldProductId] = useState("");
  const [holdClientLabel, setHoldClientLabel] = useState("");
  const [holdNotes, setHoldNotes] = useState("");

  const [isPending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);

  const handleExtensionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemoForExtension || !extensionDate) return;
    setActionError(null);

    startTransition(async () => {
      try {
        await requestMemoExtension({
          memoId: selectedMemoForExtension.id,
          requestedReturnDate: extensionDate,
          reason: extensionReason,
        });
        alert("Memo return extension request sent to concierge.");
        setSelectedMemoForExtension(null);
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to request extension.");
      }
    });
  };

  const handleCreateHold = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holdProductId.trim()) return;
    setActionError(null);

    startTransition(async () => {
      try {
        await createRugHold({
          productId: holdProductId.trim(),
          clientLabel: holdClientLabel,
          notes: holdNotes,
        });
        setIsHoldModalOpen(false);
        setHoldProductId("");
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to reserve rug hold.");
      }
    });
  };

  const handleReleaseHold = (holdId: string) => {
    if (!confirm("Release this 72-hour rug reservation?")) return;
    setActionError(null);

    startTransition(async () => {
      try {
        await releaseRugHold({ holdId });
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to release hold.");
      }
    });
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-2">
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Tactile Verification & Client Loans</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
            Samples & Memo Loans
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-xl">
            Order physical yarn tuft specimens, request full-size rug memo loans for high-end client presentations, or place 72-hour holds on unique stock.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsHoldModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Place 72h Hold</span>
          </button>
        </div>
      </div>

      {actionError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-stone-200 dark:border-stone-800 gap-6">
        <button
          type="button"
          onClick={() => setActiveTab("swatches")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === "swatches"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Swatch Requests ({sampleRequests.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("memos")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === "memos"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Active Memo Loans ({memos.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("holds")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === "holds"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          Inventory Holds ({holds.length})
        </button>
      </div>

      {/* TAB 1: Material Swatches */}
      {activeTab === "swatches" && (
        <div className="space-y-8">
          <TradeSampleRequestForm companyName={companyName} />

          {/* Past Swatch Shipments */}
          {sampleRequests.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
              <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
                Dispatched Swatch Kits
              </h3>
              <div className="space-y-3">
                {sampleRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl border border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-stone-900 dark:text-stone-100">
                          {req.swatchNames?.join(", ") || "Material Specimen Box"}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                          {req.status}
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-400 block mt-1">
                        Requested: {new Date(req.createdAt).toLocaleDateString()} &bull; Tracking: {req.trackingNumber || "Pending Courier Scan"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Sample Library Memo Loans */}
      {activeTab === "memos" && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                  Full-Size Rug Memo Loans
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  14-day client on-site approval loans with door-to-door insured transit.
                </p>
              </div>
            </div>

            {memos.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-500 rounded-2xl bg-stone-50 dark:bg-stone-800/30 border border-dashed border-stone-200">
                No active memo loans on file. To request a sample rug loan, contact your trade manager or select &quot;Request Memo Loan&quot; from the catalog.
              </div>
            ) : (
              <div className="space-y-3">
                {memos.map((m) => {
                  const daysRemaining = Math.ceil(
                    (new Date(m.returnDueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <div
                      key={m.id}
                      className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/20 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                            {m.memoNumber}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800">
                            {m.status.replace("_", " ")}
                          </span>
                        </div>
                        <p className="text-stone-600 dark:text-stone-400">
                          Dispatched: {new Date(m.dispatchDate).toLocaleDateString()} &bull; Courier: {m.courier || "Blue Dart / DHL"} #{m.trackingNumber || "N/A"}
                        </p>
                        <span className={`font-semibold block ${daysRemaining <= 3 ? "text-rose-600" : "text-amber-700"}`}>
                          Return Due: {new Date(m.returnDueDate).toLocaleDateString()} ({daysRemaining > 0 ? `${daysRemaining} days left` : "Return Overdue"})
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMemoForExtension(m);
                            setExtensionDate(new Date(new Date(m.returnDueDate).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
                          }}
                          className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 text-stone-700 text-xs font-medium transition-colors"
                        >
                          Request Return Extension
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Inventory Holds */}
      {activeTab === "holds" && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                  72-Hour One-Of-A-Kind Rug Holds
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  Temporarily lock inventory to prevent other buyers from purchasing during active client pitch meetings.
                </p>
              </div>
            </div>

            {holds.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-500 rounded-2xl bg-stone-50 dark:bg-stone-800/30 border border-dashed border-stone-200">
                No active rug holds. Reserve any rug from the catalogue to lock availability for 72 hours.
              </div>
            ) : (
              <div className="space-y-3">
                {holds.map((h) => {
                  const hoursLeft = Math.ceil(
                    (new Date(h.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60)
                  );
                  return (
                    <div
                      key={h.id}
                      className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-900 dark:text-stone-100">
                            {h.clientLabel || "Client Presentation Reservation"}
                          </span>
                          <span className="font-mono text-[11px] text-stone-400">
                            (Product #{h.productId.slice(0, 8)})
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${h.status === "ACTIVE" ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-600"}`}>
                            {h.status}
                          </span>
                        </div>
                        <span className={`font-semibold block ${hoursLeft <= 12 ? "text-rose-600" : "text-stone-600 dark:text-stone-400"}`}>
                          {h.status === "ACTIVE"
                            ? hoursLeft > 0
                              ? `Expires in ${hoursLeft} hours (${new Date(h.expiresAt).toLocaleString()})`
                              : "Hold Expired"
                            : `Status: ${h.status}`}
                        </span>
                      </div>

                      {h.status === "ACTIVE" && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleReleaseHold(h.id)}
                            disabled={isPending}
                            className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 hover:text-rose-600 text-xs font-medium transition-colors"
                          >
                            Release Hold
                          </button>
                          <Link
                            href={`/trade/portal/quotes?action=new&productId=${h.productId}`}
                            className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider"
                          >
                            Convert to Quote
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Memo Extension */}
      {selectedMemoForExtension && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Request Memo Return Extension
              </h3>
              <button
                type="button"
                onClick={() => setSelectedMemoForExtension(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleExtensionSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Requested New Return Due Date
                </label>
                <input
                  type="date"
                  required
                  value={extensionDate}
                  onChange={(e) => setExtensionDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Reason for Extension
                </label>
                <textarea
                  rows={3}
                  required
                  value={extensionReason}
                  onChange={(e) => setExtensionReason(e.target.value)}
                  placeholder="e.g. Client presentation rescheduled to next Tuesday..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedMemoForExtension(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold uppercase tracking-wider"
                >
                  Send Extension Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Place 72h Hold */}
      {isHoldModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                Place 72-Hour Inventory Reservation
              </h3>
              <button
                type="button"
                onClick={() => setIsHoldModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateHold} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Article SKU or Product ID *
                </label>
                <input
                  type="text"
                  required
                  value={holdProductId}
                  onChange={(e) => setHoldProductId(e.target.value)}
                  placeholder="e.g. KNT-HER-8X10-IVORY or product ID"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Client Label / Project Reference
                </label>
                <input
                  type="text"
                  value={holdClientLabel}
                  onChange={(e) => setHoldClientLabel(e.target.value)}
                  placeholder="e.g. Emirates Hills Villa - Living Room"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={holdNotes}
                  onChange={(e) => setHoldNotes(e.target.value)}
                  placeholder="Optional presentation notes..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsHoldModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold uppercase tracking-wider"
                >
                  Place 72h Hold
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
