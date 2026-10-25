import React from "react";
import Link from "next/link";
import { Compass, LayoutDashboard, MessageSquare } from "lucide-react";
import { generateWhatsAppDeepLink } from "@/lib/trade-whatsapp";

export default function TradePortalNotFound() {
  const wa = generateWhatsAppDeepLink({
    context: { type: "GENERAL", topic: "Missing Portal Page" },
  });

  return (
    <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm text-center max-w-xl mx-auto my-12">
      <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center mb-5 border border-amber-200/60 dark:border-amber-900/60">
        <Compass className="w-7 h-7" />
      </div>

      <span className="text-[10px] uppercase font-bold tracking-widest text-amber-700 dark:text-amber-400 block mb-1">
        404 &bull; Record Not Located
      </span>

      <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 mb-2">
        Trade Document or Route Not Found
      </h2>

      <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto mb-6 leading-relaxed">
        The commercial quotation, order record, or portal page you requested is unavailable or may have been archived.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/trade/portal/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-xs"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Portal Dashboard</span>
        </Link>
        <a
          href={wa.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Ask Concierge</span>
        </a>
      </div>
    </div>
  );
}
