"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  SlidersHorizontal,
  FileSpreadsheet,
  Check,
  ExternalLink,
  Sparkles,
  DownloadCloud,
  Layers,
  FolderPlus,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/trade/ui";

export interface TradeCatalogProduct {
  id: string;
  name: string;
  slug: string;
  image: string;
  craft: string;
  sizes: string[];
  retailPrice: number;
  tradePrice: number | null;
  discountPercent: number;
  currency: string;
  inStock: boolean;
  stockCount?: number;
  fulfillmentType?: string;
  material?: string;
}

interface TradeCatalogGridProps {
  products: TradeCatalogProduct[];
  discountPercent: number;
  currency: string;
}

export function TradeCatalogGrid({
  products,
  discountPercent,
  currency,
}: TradeCatalogGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCraft, setSelectedCraft] = useState<string>("all");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [addedItemIds, setAddedItemIds] = useState<Record<string, boolean>>({});
  const [whiteLabelTearSheet, setWhiteLabelTearSheet] = useState(false);

  // Unique crafts present in products
  const crafts = ["all", ...Array.from(new Set(products.map((p) => p.craft).filter(Boolean)))];

  const filteredProducts = products.filter((prod) => {
    const matchesSearch =
      prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.craft.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCraft = selectedCraft === "all" || prod.craft === selectedCraft;
    return matchesSearch && matchesCraft;
  });

  const handleSizeChange = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToRFQ = (product: TradeCatalogProduct) => {
    const chosenSize = selectedSizes[product.id] || product.sizes[0] || "Custom Size";

    try {
      const existingStr = sessionStorage.getItem("knotiq_trade_rfq_basket");
      const existing = existingStr ? JSON.parse(existingStr) : [];

      const newItem = {
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        productImage: product.image,
        craft: product.craft,
        size: chosenSize,
        quantity: 1,
        unitPrice: product.tradePrice,
      };

      const existingIdx = existing.findIndex(
        (i: any) => i.productId === product.id && i.size === chosenSize
      );

      if (existingIdx > -1) {
        existing[existingIdx].quantity += 1;
      } else {
        existing.push(newItem);
      }

      sessionStorage.setItem("knotiq_trade_rfq_basket", JSON.stringify(existing));
      window.dispatchEvent(new Event("knotiq_rfq_updated"));

      setAddedItemIds((prev) => ({ ...prev, [product.id]: true }));
      toast.success(`${product.name} (${chosenSize}) added to RFQ basket`);

      setTimeout(() => {
        setAddedItemIds((prev) => ({ ...prev, [product.id]: false }));
      }, 2500);
    } catch {
      toast.error("Failed to update RFQ basket. Please try again.");
    }
  };

  const handleDownloadTearSheet = (product: TradeCatalogProduct) => {
    toast.info(
      `Generating ${whiteLabelTearSheet ? "White-Label " : ""}Tear Sheet for ${product.name}...`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Filter and Search Control Strip */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Craft Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {crafts.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCraft(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium tracking-wide whitespace-nowrap transition-colors ${
                selectedCraft === c
                  ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 font-semibold"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700"
              }`}
            >
              {c === "all" ? "All Master Crafts" : c}
            </button>
          ))}
        </div>

        {/* Right Search Input & White-Label Toggle */}
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={whiteLabelTearSheet}
              onChange={(e) => setWhiteLabelTearSheet(e.target.checked)}
              className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
            />
            <span>White-Label Tear Sheets</span>
          </label>

          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search rugs, crafts..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100 text-xs focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => {
          const selectedSize = selectedSizes[product.id] || product.sizes[0] || "Custom Size";
          const isAdded = !!addedItemIds[product.id];

          return (
            <div
              key={product.id}
              className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              {/* Product Image */}
              <div className="relative aspect-[4/3] bg-stone-100 dark:bg-stone-800 overflow-hidden group">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                    Image Archive In Progress
                  </div>
                )}

                {/* Craft Badge */}
                <div className="absolute top-3 left-3 flex flex-col gap-1">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/60 backdrop-blur-xs text-white">
                    {product.craft}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-amber-500/90 text-white">
                    MOQ: 1 pc &bull; Volume Tier 5+
                  </span>
                </div>

                {/* Discount Badge */}
                {product.tradePrice && product.discountPercent > 0 && (
                  <div className="absolute top-3 right-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-xs">
                      {product.discountPercent}% Off MSRP
                    </span>
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-base sm:text-lg font-medium text-stone-900 dark:text-stone-100 mb-1 line-clamp-1">
                    {product.name}
                  </h3>

                  {/* Sizing Information */}
                  {product.sizes.length > 0 ? (
                    <div className="mt-3 mb-4">
                      <label className="block text-[10px] uppercase font-semibold text-stone-400 mb-1">
                        Select Sizing:
                      </label>
                      <select
                        value={selectedSize}
                        onChange={(e) => handleSizeChange(product.id, e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs focus:outline-none"
                      >
                        {product.sizes.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="mt-3 mb-4 text-xs text-stone-400 italic">
                      Bespoke sizing available upon RFQ
                    </div>
                  )}

                  {/* Stock & Fulfillment State */}
                  <div className="mb-3 text-[11px]">
                    {product.inStock && (product.stockCount ?? 0) > 0 ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Ready to ship ({product.stockCount} in stock)
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400 font-medium inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        {product.fulfillmentType || "Bespoke production to order"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Pricing & Add to RFQ */}
                <div className="pt-4 border-t border-stone-100 dark:border-stone-800 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 block">
                        Trade Unit Price
                      </span>
                      {product.tradePrice && product.tradePrice > 0 ? (
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                            {currency} {product.tradePrice.toLocaleString()}
                          </span>
                          {product.retailPrice > product.tradePrice && (
                            <span className="text-xs text-stone-400 line-through font-mono tabular-nums">
                              {currency} {product.retailPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-serif text-sm font-semibold text-amber-700 dark:text-amber-400">
                          Price on request / to be quoted
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDownloadTearSheet(product)}
                        className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1"
                        title={whiteLabelTearSheet ? "Download White-Label Tear Sheet" : "Download Tear Sheet"}
                      >
                        <DownloadCloud className="w-4 h-4" />
                      </button>
                      <Link
                        href={`/product/${product.slug}`}
                        target="_blank"
                        className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1"
                        title="View public product details"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddToRFQ(product)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                        isAdded
                          ? "bg-emerald-600 text-white"
                          : "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-white"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Add to RFQ</span>
                        </>
                      )}
                    </button>

                    <Link
                      href={`/trade/portal/quotes?action=new&productId=${product.id}`}
                      className="py-2 px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Custom Quote</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <EmptyState
          title="No Rugs Found Matching Your Filters"
          description="Try broadening your search term or selecting 'All Master Crafts' to view our full collection."
          icon={<Search className="w-6 h-6" />}
          action={
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCraft("all");
              }}
              className="px-5 py-2.5 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
            >
              Reset Filters
            </button>
          }
        />
      )}
    </div>
  );
}
