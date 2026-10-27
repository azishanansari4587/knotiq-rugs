"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, MessageSquare, LayoutDashboard } from "lucide-react";
import { generateWhatsAppDeepLink } from "@/lib/trade-whatsapp";

export default function TradePortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Trade Portal Runtime Error:", error);
  }, [error]);

  const wa = generateWhatsAppDeepLink({
    context: {
      type: "GENERAL",
      topic: `Portal Error (${error?.digest || "Client Exception"})`,
    },
  });

  return (
    <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm text-center max-w-xl mx-auto my-12 animate-in fade-in duration-150">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center mb-5 border border-rose-200/60 dark:border-rose-900/60 shadow-2xs">
        <AlertTriangle className="w-7 h-7" />
      </div>

      <span className="text-[10px] uppercase font-bold tracking-widest text-rose-700 dark:text-rose-400 block mb-1">
        Atelier Service Notice
      </span>

      <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 mb-2">
        Trade Portal Service Exception
      </h2>

      <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto mb-6 leading-relaxed">
        An unexpected error occurred while loading this commercial view. No data was lost. Our technical desk has been logged.
      </p>

      {error?.message && (
        <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-mono mb-6 text-left overflow-auto max-h-32 leading-relaxed">
          <div className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1">
            Exception Details
          </div>
          {error.message}
          {error.digest && (
            <div className="text-[10px] text-stone-400 mt-2">
              Reference Digest: {error.digest}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Action</span>
        </button>

        <Link
          href="/trade/portal/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </Link>

        <a
          href={wa.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-xs font-semibold uppercase tracking-wider transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>WhatsApp Concierge</span>
        </a>
      </div>
    </div>
  );
}
