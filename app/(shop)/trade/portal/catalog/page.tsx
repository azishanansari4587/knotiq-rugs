import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved, calculateTradePrice } from "@/lib/trade-auth";
import { db } from "@/lib/db";
import { TradeCatalogGrid, TradeCatalogProduct } from "@/components/trade/TradeCatalogGrid";

export const metadata: Metadata = {
  title: "Trade Catalog & Pricing",
};

export default async function TradeCatalogPage() {
  const session = await requireTradeApproved("/trade/portal/catalog");
  const account = session.tradeAccount!;

  // Fetch active products from DB (no error swallowing)
  const rawProducts = await (db.product as any).findMany({
    where: { isArchived: false },
    include: {
      images: {
        where: { isMain: true },
        take: 1,
      },
      variants: {
        take: 20,
      },
      category: true,
      specs: true,
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 60,
  });

  // Compute server-side trade pricing for each product
  const catalogProducts: TradeCatalogProduct[] = rawProducts.map((p: any) => {
    // Find representative price from real variants
    const validPrices = (p.variants || [])
      .map((v: any) => (v.price ? Number(v.price) : 0))
      .filter((pr: number) => pr > 0);

    const firstVariantPrice = validPrices.length > 0 ? Math.min(...validPrices) : 0;

    let retailPrice = 0;
    let tradePrice: number | null = null;
    let discountPercent = account.discountPercent;

    if (firstVariantPrice > 0) {
      const pricing = calculateTradePrice({
        retailPrice: firstVariantPrice,
        tradeAccount: account,
      });
      retailPrice = pricing.retailPrice;
      tradePrice = pricing.tradePrice;
      discountPercent = pricing.discountPercent;
    }

    const craftSpec =
      p.specs?.find(
        (s: any) =>
          s.name?.toLowerCase().includes("craft") || s.name?.toLowerCase().includes("weave")
      )?.value ||
      p.category?.name ||
      "Handmade";

    const availableSizes = Array.from(
      new Set(p.variants?.map((v: any) => v.size).filter(Boolean))
    ) as string[];

    const totalStock = (p.variants || []).reduce((sum: number, v: any) => sum + (v.stock || 0), 0);
    const inStock = totalStock > 0 || p.fulfillmentType === "Ready to ship";

    const mainImageUrl = p.images?.[0]?.url || "";

    return {
      id: p.id,
      name: p.title || p.name || "Handcrafted Luxury Rug",
      slug: p.slug || p.id,
      image: mainImageUrl,
      craft: craftSpec,
      sizes: availableSizes,
      retailPrice,
      tradePrice,
      discountPercent,
      currency: account.currency || "USD",
      inStock,
      stockCount: totalStock,
      fulfillmentType: p.fulfillmentType || (totalStock > 0 ? "Ready to ship" : "Bespoke production"),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200/80 dark:border-stone-800">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block mb-1">
            Gated B2B Assortment
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
            Trade Catalog &amp; Wholesale Pricing
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
            Displaying active atelier collections with your negotiated {account.discountPercent}% trade discount.
          </p>
        </div>
      </div>

      <TradeCatalogGrid
        products={catalogProducts}
        discountPercent={account.discountPercent}
        currency={account.currency}
      />
    </div>
  );
}
