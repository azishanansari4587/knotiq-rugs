"use client";

import React, { useState, useTransition } from "react";
import { validateSkusOrCsv, createQuickOrderRFQ } from "@/actions/trade-portal";
import {
  Zap,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  ArrowRight,
  Layers,
  History,
  Copy,
  Loader2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface QuickOrderClientProps {
  currency: string;
  country: string;
  previousOrders: Array<{
    id: string;
    orderNumber: string;
    createdAt: string;
    totalAmount: number;
    items: Array<{
      sku: string | null;
      quantity: number;
      productName: string;
    }>;
  }>;
}

export function QuickOrderClient({ currency, country, previousOrders }: QuickOrderClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"paste" | "csv" | "reorder">("paste");
  const [rawInput, setRawInput] = useState("");
  const [targetDelivery, setTargetDelivery] = useState("Standard (6-8 weeks)");
  const [notes, setNotes] = useState("");
  const [destination, setDestination] = useState(country || "");
  const [validatedData, setValidatedData] = useState<{
    validItems: any[];
    invalidItems: any[];
    totalItems?: number;
    subtotal: number;
    currency?: string;
  } | null>(null);

  const [isValidating, startValidating] = useTransition();
  const [isSubmitting, startSubmitting] = useTransition();
  const [successResult, setSuccessResult] = useState<{ rfqNumber: string; rfqId: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sampleCsvExample = `SKU,Quantity\nKNT-HER-8X10-IVORY,2\nKNT-KSH-9X12-RUST,1\nKNT-MOG-6X9-NAVY,4`;

  const handleValidate = () => {
    if (!rawInput.trim()) return;
    setErrorMessage(null);
    setSuccessResult(null);

    startValidating(async () => {
      try {
        const res = await validateSkusOrCsv(rawInput);
        setValidatedData(res);
        if (res.validItems.length === 0 && res.invalidItems.length > 0) {
          setErrorMessage("No matching SKUs found in catalogue. Please verify format.");
        }
      } catch (err: any) {
        setErrorMessage(err.message || "Failed to validate SKUs.");
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setRawInput(text);
        // Automatically validate
        startValidating(async () => {
          try {
            const res = await validateSkusOrCsv(text);
            setValidatedData(res);
          } catch (err: any) {
            setErrorMessage(err.message || "Failed to parse CSV file.");
          }
        });
      }
    };
    reader.readAsText(file);
  };

  const handleReorderSelect = (order: QuickOrderClientProps["previousOrders"][0]) => {
    const skuLines = order.items
      .filter((i) => i.sku)
      .map((i) => `${i.sku},${i.quantity}`)
      .join("\n");

    setRawInput(skuLines);
    setActiveTab("paste");

    startValidating(async () => {
      try {
        const res = await validateSkusOrCsv(skuLines);
        setValidatedData(res);
      } catch (err: any) {
        setErrorMessage(err.message || "Failed to validate previous order SKUs.");
      }
    });
  };

  const handleQuantityChange = (index: number, newQty: number) => {
    if (!validatedData) return;
    const qty = Math.max(1, newQty);
    const updated = [...validatedData.validItems];
    updated[index].quantity = qty;
    updated[index].totalTradePrice = updated[index].unitTradePrice * qty;

    const newSubtotal = updated.reduce((acc, i) => acc + i.totalTradePrice, 0);
    setValidatedData({
      ...validatedData,
      validItems: updated,
      subtotal: newSubtotal,
    });
  };

  const handleRemoveItem = (index: number) => {
    if (!validatedData) return;
    const updated = validatedData.validItems.filter((_, i) => i !== index);
    const newSubtotal = updated.reduce((acc, i) => acc + i.totalTradePrice, 0);
    setValidatedData({
      ...validatedData,
      validItems: updated,
      subtotal: newSubtotal,
    });
  };

  const handleSubmitQuickOrder = () => {
    if (!validatedData || validatedData.validItems.length === 0) return;
    setErrorMessage(null);

    startSubmitting(async () => {
      try {
        const res = await createQuickOrderRFQ({
          items: validatedData.validItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productName: item.productName,
            sku: item.sku,
            craft: item.craft,
            material: item.material,
            size: item.size,
            shape: item.shape,
            color: item.color,
            quantity: item.quantity,
          })),
          notes,
          targetDeliveryWeeks: targetDelivery,
          destinationCountry: destination,
        });

        setSuccessResult({ rfqNumber: res.rfqNumber, rfqId: res.rfqId });
      } catch (err: any) {
        setErrorMessage(err.message || "Failed to submit quick order.");
      }
    });
  };

  if (successResult) {
    return (
      <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center max-w-2xl mx-auto space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
            Quick Order RFQ Created
          </h2>
          <p className="font-mono text-sm font-semibold text-amber-600 dark:text-amber-400 mt-2">
            Reference: {successResult.rfqNumber}
          </p>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-2 max-w-md mx-auto">
            Your bulk lines have been submitted directly to the Bhadohi production atelier. Your assigned account manager will verify freight and issue a binding proforma quote within 24 hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Link
            href="/trade/portal/quotes"
            className="px-6 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
          >
            Go to Quotes
          </Link>
          <button
            type="button"
            onClick={() => {
              setSuccessResult(null);
              setValidatedData(null);
              setRawInput("");
            }}
            className="px-6 py-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Create Another Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Page Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-2">
          <Zap className="w-3.5 h-3.5" />
          <span>B2B Fast Procurement</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Quick Order
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-2xl">
          Paste article SKUs, upload a procurement CSV, or clone a previous order to generate proforma estimates instantly.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 dark:border-stone-800 gap-6">
        <button
          type="button"
          onClick={() => setActiveTab("paste")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === "paste"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200"
          }`}
        >
          Paste SKUs
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("csv")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === "csv"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200"
          }`}
        >
          CSV Upload
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("reorder")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === "reorder"
              ? "border-amber-600 text-amber-600 dark:text-amber-400"
              : "border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200"
          }`}
        >
          Reorder Previous Order ({previousOrders.length})
        </button>
      </div>

      {/* Tab 1: Paste SKUs */}
      {activeTab === "paste" && (
        <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              Enter SKU and Quantity (one per line, comma or space separated)
            </label>
            <button
              type="button"
              onClick={() => setRawInput("KNT-HER-8X10-IVORY, 2\nKNT-KSH-9X12-RUST, 1\nKNT-MOG-6X9-NAVY, 4")}
              className="text-[11px] text-amber-600 hover:underline flex items-center gap-1 font-medium"
            >
              <Copy className="w-3 h-3" />
              <span>Load Sample Data</span>
            </button>
          </div>
          <textarea
            rows={5}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="e.g.&#10;KNT-HER-8X10-IVORY, 2&#10;KNT-KSH-9X12-RUST, 1&#10;KNT-MOG-6X9-NAVY, 4"
            className="w-full p-4 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs font-mono text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleValidate}
              disabled={isValidating || !rawInput.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider disabled:opacity-50 transition-colors shadow-xs"
            >
              {isValidating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Validate & Preview Lines</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: CSV Upload */}
      {activeTab === "csv" && (
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mx-auto">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
              Upload Procurement Spreadsheet (CSV)
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-sm mx-auto">
              Your CSV should contain columns for <strong>SKU</strong> and <strong>Quantity</strong>.
            </p>
          </div>

          <div className="max-w-xs mx-auto">
            <label className="cursor-pointer block px-6 py-3 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 hover:border-amber-500 text-xs font-semibold text-stone-700 dark:text-stone-300 transition-colors">
              <span>Select CSV File</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <p className="text-[11px] text-stone-400">
            Example CSV: <code className="font-mono bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded">SKU,Quantity</code>
          </p>
        </div>
      )}

      {/* Tab 3: Reorder Previous */}
      {activeTab === "reorder" && (
        <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
          <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
            Select a Previous Production Order to Duplicate
          </h3>

          {previousOrders.length === 0 ? (
            <p className="text-xs text-stone-500 py-6 text-center">
              No previous production orders on file yet.
            </p>
          ) : (
            <div className="space-y-3">
              {previousOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl border border-stone-100 dark:border-stone-800 hover:border-amber-500/40 bg-stone-50/50 dark:bg-stone-800/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-stone-900 dark:text-stone-100">
                        {ord.orderNumber}
                      </span>
                      <span className="text-[11px] text-stone-400">
                        ({new Date(ord.createdAt).toLocaleDateString()})
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                      {ord.items.length} items &bull; Total: {currency} {ord.totalAmount.toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleReorderSelect(ord)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-medium transition-colors"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Clone Items to Quick Order</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Error Message Alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Validated Items Preview Table */}
      {validatedData && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                  Order Lines Preview ({validatedData.validItems.length})
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  Live trade prices applied per your verified account tier.
                </p>
              </div>
              <span className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                Subtotal: {currency} {validatedData.subtotal.toLocaleString()}
              </span>
            </div>

            {/* Invalid SKUs Warning */}
            {validatedData.invalidItems.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 text-xs space-y-1">
                <span className="font-bold block">
                  {validatedData.invalidItems.length} SKU(s) could not be matched:
                </span>
                <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                  {validatedData.invalidItems.map((inv: any, idx: number) => (
                    <li key={idx}>
                      <span className="font-mono font-semibold">{inv.sku}</span>: {inv.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Valid Lines Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400 uppercase font-semibold text-[10px] tracking-wider">
                    <th className="py-3 px-2">Article / Specs</th>
                    <th className="py-3 px-2">Craft & Material</th>
                    <th className="py-3 px-2">Stock / Lead Time</th>
                    <th className="py-3 px-2 text-right">Unit Trade</th>
                    <th className="py-3 px-2 text-center w-24">Qty</th>
                    <th className="py-3 px-2 text-right">Line Total</th>
                    <th className="py-3 px-2 text-center w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                  {validatedData.validItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-stone-50/50 dark:hover:bg-stone-800/30">
                      <td className="py-3.5 px-2">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                            <Image
                              src={item.imageUrl}
                              alt={item.productName}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
                              {item.productName}
                            </span>
                            <span className="font-mono text-[10px] text-stone-400 block">
                              {item.sku} &bull; {item.size}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className="block font-medium">{item.craft}</span>
                        <span className="text-[11px] text-stone-400 block">{item.material}</span>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${item.stock > 0 ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"}`}>
                          {item.stock > 0 ? `In Stock (${item.stock})` : item.fulfillmentType}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-right font-medium">
                        {currency} {item.unitTradePrice.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(idx, parseInt(e.target.value, 10))}
                          className="w-16 p-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-center font-mono font-medium focus:outline-none focus:border-amber-500"
                        />
                      </td>
                      <td className="py-3.5 px-2 text-right font-bold text-stone-900 dark:text-stone-100">
                        {currency} {item.totalTradePrice.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Additional Project Logistics Notes */}
            <div className="pt-4 border-t border-stone-100 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Destination Country / Port
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. United Arab Emirates (Jebel Ali / Dubai)"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Target Delivery Schedule
                </label>
                <select
                  value={targetDelivery}
                  onChange={(e) => setTargetDelivery(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs"
                >
                  <option value="Ready Stock Immediate Air Freight">Ready Stock Immediate (5-7 days Air)</option>
                  <option value="Standard (6-8 weeks)">Standard Loom Batch (6-8 weeks)</option>
                  <option value="Hospitality Project (10-14 weeks)">Hospitality Container Batch (10-14 weeks)</option>
                  <option value="Staggered Delivery">Staggered Phased Delivery</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Order Notes & Custom Instructions
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Packing labels with client project codes, custom edge binding, or container consolidation requests."
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs"
                />
              </div>
            </div>

            {/* Submission Actions */}
            <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                Pricing subject to formal proforma confirmation & freight estimation.
              </span>
              <button
                type="button"
                onClick={handleSubmitQuickOrder}
                disabled={isSubmitting || validatedData.validItems.length === 0}
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Submit as RFQ / Proforma Quote</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
