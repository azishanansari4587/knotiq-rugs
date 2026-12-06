import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { db } from "@/lib/db";
import { tradeConfig } from "@/lib/tradeConfig";
import {
  DownloadCloud,
  FileText,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  ExternalLink,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Tear Sheets & Trade Documents",
};

export default async function TradeDownloadsPage() {
  const session = await requireTradeApproved("/trade/portal/downloads");
  const account = session.tradeAccount!;

  // Fetch real uploaded trade documents with strict track-level gating on the server
  const dbDocs = await (db as any).tradeDocument.findMany({
    where: {
      OR: [
        { minTrack: null },
        { minTrack: account.track },
      ],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  // Prepare verified downloadable documents
  const verifiedDocs: Array<{
    id: string;
    title: string;
    category: string;
    format: string;
    description: string;
    url: string;
    isExternal?: boolean;
  }> = [];

  // 1. If official Master Catalogue URL is configured in tradeConfig, include it
  if (tradeConfig.catalogueUrl && tradeConfig.catalogueUrl.trim().length > 0) {
    verifiedDocs.push({
      id: "master-catalog",
      title: "Knotiq Master Rug Lookbook & Collection Catalogue",
      category: "Catalogue",
      format: "PDF",
      description:
        "Comprehensive collection catalogue featuring loom textures, fiber blend compositions, and room settings.",
      url: tradeConfig.catalogueUrl.trim(),
      isExternal: true,
    });
  }

  // 2. Add real TradeDocument rows from database
  for (const doc of dbDocs) {
    if (doc.fileUrl && doc.fileUrl.trim().length > 0) {
      verifiedDocs.push({
        id: doc.id,
        title: doc.title,
        category: doc.category || "Specifications",
        format: doc.fileType || "PDF",
        description: doc.description || "Official Knotiq Rugs trade document.",
        url: doc.fileUrl.trim(),
        isExternal: doc.fileUrl.startsWith("http"),
      });
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="pb-4 border-b border-stone-200/80 dark:border-stone-800">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block mb-1">
          Collateral &amp; Tear Sheets
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Downloads &amp; Trade Documentation
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
          Verified digital lookbooks, craft specification tear sheets, and packaging standards for your {account.track} trade account.
        </p>
      </div>

      {verifiedDocs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {verifiedDocs.map((doc) => (
            <div
              key={doc.id}
              className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                    {doc.category}
                  </span>
                  <span className="text-xs text-stone-400 font-mono">
                    {doc.format}
                  </span>
                </div>

                <h3 className="font-serif text-base sm:text-lg font-medium text-stone-900 dark:text-stone-100 mb-2">
                  {doc.title}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mb-6">
                  {doc.description}
                </p>
              </div>

              <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
                <a
                  href={doc.url}
                  target={doc.isExternal ? "_blank" : "_self"}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100 hover:text-amber-600 transition-colors"
                >
                  <DownloadCloud className="w-4 h-4 text-amber-600" />
                  <span>Download File</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-400 mb-4">
            <DownloadCloud className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-2">
            No Published Documents For Your Tier
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto leading-relaxed mb-4">
            Bespoke tear sheets, yarn composition spec sheets, and container packing lists are shared directly by your concierge upon RFQ submission.
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Contact your assigned account manager for tailored lookbooks</span>
          </span>
        </div>
      )}
    </div>
  );
}
