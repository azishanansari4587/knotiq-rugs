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
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";

export interface TradeCatalogProduct {
  id: string;
  name: string;
  slug: string;
  image: string;
  craft: string;
  sizes: string[];
  retailPrice: number;
  tradePrice: number;
  discountPercent: number;
  currency: string;
  inStock: boolean;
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

      // If item with same product and size exists, bump quantity
      const existingIdx = existing.findIndex(
        (i: any) => i.productId === product.id && i.size === chosenSize
      );

      if (existingIdx > -1) {
        existing[existingIdx].quantity += 1;
      } else {
        existing.push(newItem);
      }

      sessionStorage.setItem("knotiq_trade_rfq_basket", JSON.stringify(existing));

      // Visual feedback
      setAddedItemIds((prev) => ({ ...prev, [product.id]: true }));
      setTimeout(() => {
        setAddedItemIds((prev) => ({ ...prev, [product.id]: false }));
      }, 2500);

      toast.success(`Added ${product.name} (${chosenSize}) to your RFQ basket!`);
    } catch (e) {
      console.warn("Could not save to RFQ basket:", e);
      toast.error("Could not update RFQ basket. Please try again.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Search & Craft Filter Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search rugs by name, craft, or style..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
          />
        </div>

        {/* Craft Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <SlidersHorizontal className="w-4 h-4 text-stone-400 shrink-0 hidden sm:block mr-1" />
          {crafts.map((craft) => (
            <button
              key={craft}
              type="button"
              onClick={() => setSelectedCraft(craft)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider shrink-0 transition-colors ${
                selectedCraft === craft
                  ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
              }`}
            >
              {craft === "all" ? "All Crafts" : craft}
            </button>
          ))}
        </div>
      </div>

      {/* RFQ Basket Quick Link Banner */}
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 flex items-center justify-between text-xs text-amber-950 dark:text-amber-200">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Active Trade Rate: <strong>{discountPercent}% discount</strong> applied across all catalog items.
          </span>
        </div>
        <Link
          href="/trade/portal/rfq"
          className="font-semibold underline hover:text-amber-800 flex items-center gap-1 shrink-0 ml-2"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>View RFQ Basket</span>
        </Link>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => {
          const isAdded = addedItemIds[product.id];
          const selectedSize = selectedSizes[product.id] || product.sizes[0] || "Standard Size";

          return (
            <div
              key={product.id}
              className="group rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Product Image */}
              <div className="relative aspect-[4/3] bg-stone-100 dark:bg-stone-800 overflow-hidden">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                    Image in atelier archive
                  </div>
                )}

                {/* Craft Badge */}
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-black/70 backdrop-blur-sm text-white">
                    {product.craft}
                  </span>
                </div>

                {/* Savings Pill */}
                {product.discountPercent > 0 && (
                  <div className="absolute top-3 right-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-sm">
                      {product.discountPercent}% Trade Rate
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

                  {/* Size Selector */}
                  {product.sizes.length > 0 && (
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
                  )}
                </div>

                {/* Pricing & Add to RFQ */}
                <div className="pt-4 border-t border-stone-100 dark:border-stone-800">
                  <div className="flex items-baseline justify-between mb-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 block">
                        Trade Unit Price
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                          {currency} {product.tradePrice.toLocaleString()}
                        </span>
                        {product.retailPrice > product.tradePrice && (
                          <span className="text-xs text-stone-400 line-through">
                            {currency} {product.retailPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/product/${product.slug}`}
                      target="_blank"
                      className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1"
                      title="View public product details"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToRFQ(product)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                      isAdded
                        ? "bg-emerald-600 text-white"
                        : "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-white"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to RFQ</span>
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>Add to RFQ Basket</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-500">
          <p className="text-sm font-medium">No rugs found matching your filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setSelectedCraft("all");
            }}
            className="mt-3 text-xs text-amber-600 underline font-semibold"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
