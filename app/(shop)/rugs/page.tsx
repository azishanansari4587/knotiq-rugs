/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSettings } from "@/actions/settings";
import RugsClient from "@/components/frontend/RugsClient";

export const metadata: Metadata = {
  title: "Handcrafted Area Rugs | Wool and Silk | Knotiq Rugs",
  description:
    "Shop exclusive handcrafted area rugs woven with fine wool and pure silk. Book a free home trial. Find modern and traditional carpets for luxury spaces.",
  keywords: [
    "Book a free home trial",
    "handcrafted area rugs",
    "wool and silk rugs",
    "luxury carpets",
    "free home trial rugs",
    "Knotiq Rugs",
  ],
  alternates: {
    canonical: "https://www.knotiqrugs.com/rugs",
  },
};

export const dynamic = 'force-dynamic';

export default async function ShopPage() {

  // 1. Fetch Global Settings (Price Visibility)
  const settingsResult = await getSettings();
  const isPriceVisible = settingsResult.data?.isPriceVisible ?? true;

  // 2. Fetch Products where category is 'Rugs'
  const rugs = await (db.product as any).findMany({
    where: {
      category: {
        OR: [
          { name: { contains: "Rug" } },
          { slug: { contains: "rug" } },
          { name: { equals: "Rugs" } },
        ],
      },
      isArchived: false,
    },
    include: {
      images: true,
      variants: true,
      category: true,
      specs: true,
    },
    orderBy: [
      { sortOrder: 'asc' },
      { createdAt: 'desc' },
    ],
  });

  // 3. Serialize Data (Dates/Decimals to plain JSON for Client Component)
  // Type as any to avoid complex Prisma return type wrestling in this file
  const serializedRugs = rugs.map((product: any) => {
    // Serialize variants (handle Price Decimal)
    const serializedVariants = product.variants.map((v: any) => ({
      ...v,
      price: Number(v.price), // Decimal to Number
      createdAt: v.createdAt.toISOString(),
      updatedAt: v.updatedAt.toISOString(),
    }));

    // Serialize Category
    const serializedCategory = {
      ...product.category,
      createdAt: product.category.createdAt.toISOString(),
      updatedAt: product.category.updatedAt.toISOString(),
    };

    return {
      ...product,
      basePrice: Number(product.basePrice), // Decimal to Number
      description: product.description || "",
      catName: product.category.name,
      images: product.images,
      variants: serializedVariants,
      specs: product.specs || [],
      category: serializedCategory,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  });

  return (
    <RugsClient
      initialProducts={serializedRugs}
      initialTotal={serializedRugs.length}
      isPriceVisible={isPriceVisible}
    />
  );
}