import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireTradeApproved } from "@/lib/trade-auth";
import { db } from "@/lib/db";
import {
  FileSpreadsheet,
  PackageCheck,
  Clock,
  ArrowRight,
  Truck,
  CheckCircle2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Order & RFQ History",
};

export default async function TradeHistoryPage() {
  const session = await requireTradeApproved("/trade/portal/history");
  const account = session.tradeAccount!;

  // Fetch RFQs scoped strictly to this account
  const rfqs = await (db as any).rFQ.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  // Fetch Sample Requests scoped strictly to this account
  const sampleRequests = await (db as any).sampleRequest.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-10 max-w-5xl">
      <div className="pb-4 border-b border-stone-200/80 dark:border-stone-800">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block mb-1">
          Atelier Records
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Order &amp; Quotation History
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
          Track active Request for Quotations (RFQs) and physical material swatch dispatches.
        </p>
      </div>

      {/* RFQ History Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-amber-600" />
            <span>Submitted RFQs ({rfqs.length})</span>
          </h2>
          <Link
            href="/trade/portal/rfq"
            className="text-xs text-amber-600 font-semibold hover:underline"
          >
            Create New RFQ &rarr;
          </Link>
        </div>

        {rfqs.length > 0 ? (
          <div className="space-y-3">
            {rfqs.map((rfq: any) => (
              <div
                key={rfq.id}
                className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100 dark:border-stone-800">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-stone-900 dark:text-stone-100">
                      #{rfq.rfqNumber}
                    </span>
                    <span className="text-xs text-stone-400">
                      {new Date(rfq.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        rfq.status === "QUOTED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : rfq.status === "CLOSED"
                          ? "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      {rfq.status}
                    </span>
                  </div>
                </div>

                <div className="pt-3">
                  <div className="space-y-1 mb-3">
                    {rfq.items?.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-300"
                      >
                        <span className="font-medium text-stone-800 dark:text-stone-200">
                          {item.quantity}x {item.productName} ({item.size})
                        </span>
                        {item.unitPrice ? (
                          <span className="text-stone-500 font-mono">
                            {rfq.currency} {(Number(item.unitPrice) * item.quantity).toLocaleString()}
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>

                  {rfq.totalEstimatedAmount && (
                    <div className="flex justify-between items-center text-xs pt-2 border-t border-stone-100 dark:border-stone-800 font-semibold text-stone-900 dark:text-stone-100">
                      <span>Total Estimated Value:</span>
                      <span className="font-mono">
                        {rfq.currency} {Number(rfq.totalEstimatedAmount).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-400 text-xs">
            No RFQs submitted yet. Add items from the catalog to request your first estimate.
          </div>
        )}
      </section>

      {/* Sample Swatch History Section */}
      <section className="space-y-4 pt-4 border-t border-stone-200/80 dark:border-stone-800">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-amber-600" />
            <span>Sample Requests ({sampleRequests.length})</span>
          </h2>
          <Link
            href="/trade/portal/samples"
            className="text-xs text-amber-600 font-semibold hover:underline"
          >
            Order New Swatches &rarr;
          </Link>
        </div>

        {sampleRequests.length > 0 ? (
          <div className="space-y-3">
            {sampleRequests.map((req: any) => (
              <div
                key={req.id}
                className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100 dark:border-stone-800">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-stone-900 dark:text-stone-100">
                      #{req.requestNumber}
                    </span>
                    <span className="text-xs text-stone-400">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        req.status === "SHIPPED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : req.status === "DELIVERED"
                          ? "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                </div>

                <div className="pt-3 text-xs space-y-2">
                  <div className="flex justify-between text-stone-500">
                    <span>Delivered To:</span>
                    <span className="font-medium text-stone-800 dark:text-stone-200">
                      {req.shippingName} &bull; {req.shippingCity}, {req.shippingCountry}
                    </span>
                  </div>
                  {req.trackingNumber && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Courier Tracking:</span>
                      <span className="font-mono">
                        {req.courier || "DHL Express"}: {req.trackingNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-400 text-xs">
            No sample swatch kits requested yet.
          </div>
        )}
      </section>
    </div>
  );
}
