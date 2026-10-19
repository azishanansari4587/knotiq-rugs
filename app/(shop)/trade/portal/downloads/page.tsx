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

  // Fetch any custom uploaded documents from database
  const dbDocs = await (db as any).tradeDocument.findMany({
    orderBy: { sortOrder: "asc" },
  }).catch(() => []);

  // Standard verified trade documents
  const standardDocs = [
    {
      id: "master-catalog",
      title: "Knotiq Master Rug Catalogue (High-Resolution)",
      category: "Catalogue",
      format: "PDF",
      size: "24.5 MB",
      description:
        "Comprehensive lookbook featuring full-spread room settings, close-up knot textures, and collection stories.",
      url: tradeConfig.catalogueUrl,
    },
    {
      id: "craft-spec-sheet",
      title: "Weaving Craft Technical Tear Sheets",
      category: "Specifications",
      format: "PDF",
      size: "4.2 MB",
      description:
        "Detailed comparison of knot counts, pile heights, fiber blends, acoustic coefficients, and durability ratings.",
      url: null,
    },
    {
      id: "care-guide",
      title: "Luxury Handmade Carpet Care & Maintenance Guide",
      category: "Care Guide",
      format: "PDF",
      size: "2.1 MB",
      description:
        "Professional conservation and spot-cleaning guidelines for 100% New Zealand wool and pure silk pile rugs.",
      url: "/care-guide",
      isInternalPage: true,
    },
    {
      id: "custom-loom-form",
      title: "Bespoke Monolithic Sizing & Loom Reservation Sheet",
      category: "Templates",
      format: "PDF",
      size: "1.8 MB",
      description:
        "Template for submitting architectural room layouts, odd-angle templates, runner dimensions, and Pantone swatches.",
      url: null,
    },
    {
      id: "export-logistics",
      title: "Global Export Compliance & Container Specifications",
      category: "Logistics",
      format: "PDF",
      size: "3.5 MB",
      description:
        "Packaging standards, bale volumes, ocean container load configurations (20ft/40ft), and fumigation compliance.",
      url: "/shipping",
      isInternalPage: true,
    },
  ];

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
          High-resolution lookbooks, technical tear sheets, and packaging specifications for your commercial files.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {standardDocs.map((doc) => (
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
                  {doc.format} &bull; {doc.size}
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
              {doc.url ? (
                <a
                  href={doc.url}
                  target={doc.isInternalPage ? "_self" : "_blank"}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100 hover:text-amber-600 transition-colors"
                >
                  <DownloadCloud className="w-4 h-4 text-amber-600" />
                  <span>{doc.isInternalPage ? "View Guide" : "Download File"}</span>
                </a>
              ) : (
                <span className="text-xs text-stone-400 italic flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-stone-300" />
                  <span>Provided upon RFQ confirmation</span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
