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

  // Fetch active products from DB
  const rawProducts = await (db.product as any).findMany({
    where: { isArchived: false },
    include: {
      images: {
        where: { isMain: true },
        take: 1,
      },
      variants: {
        take: 10,
      },
      category: true,
      specs: true,
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 60,
  }).catch(() => []);

  // Compute server-side trade pricing for each product
  const catalogProducts: TradeCatalogProduct[] = rawProducts.map((p: any) => {
    // Find representative price from variants or fallback
    const firstVariantPrice = p.variants?.[0]?.price ? Number(p.variants[0].price) : 0;
    const baseRetailPrice = firstVariantPrice > 0 ? firstVariantPrice : 1500; // neutral fallback if price on request

    const pricing = calculateTradePrice({
      retailPrice: baseRetailPrice,
      tradeAccount: account,
    });

    const craftSpec = p.specs?.find((s: any) =>
      s.name?.toLowerCase().includes("craft") || s.name?.toLowerCase().includes("weave")
    )?.value || p.category?.name || "Handmade";

    const availableSizes = Array.from(
      new Set(p.variants?.map((v: any) => v.size).filter(Boolean))
    ) as string[];

    const mainImageUrl = p.images?.[0]?.url || "";

    return {
      id: p.id,
      name: p.title || p.name || "Handcrafted Luxury Rug",
      slug: p.slug || p.id,
      image: mainImageUrl,
      craft: craftSpec,
      sizes: availableSizes.length > 0 ? availableSizes : ["8' x 10'", "9' x 12'", "Bespoke Size"],
      retailPrice: pricing.retailPrice,
      tradePrice: pricing.tradePrice || pricing.retailPrice,
      discountPercent: pricing.discountPercent,
      currency: account.currency || "USD",
      inStock: true,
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
