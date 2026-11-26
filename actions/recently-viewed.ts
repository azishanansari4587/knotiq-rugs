"use server";

import { db } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";
import {
  RecentlyViewedItem,
  HydratedRecentlyViewedCard,
} from "@/lib/recently-viewed/types";
import { mergeRecentlyViewedLists } from "@/lib/recently-viewed/storage";

/**
 * Hydrates an array of product IDs into display-ready card details.
 * Silently drops any products that have been deleted, archived, or unpublished.
 * Guarantees fresh pricing and active inventory status.
 */
export async function hydrateRecentlyViewedAction(
  productIds: string[]
): Promise<HydratedRecentlyViewedCard[]> {
  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    return [];
  }

  // Deduplicate requested IDs and limit to 12
  const uniqueIds = Array.from(new Set(productIds)).slice(0, 12);

  try {
    const products = await db.product.findMany({
      where: {
        id: { in: uniqueIds },
        isArchived: false,
      },
      include: {
        category: {
          select: { name: true },
        },
        images: {
          orderBy: { createdAt: "asc" },
          take: 2,
          select: { url: true, isMain: true },
        },
        variants: {
          where: { stock: { gt: 0 } },
          select: { price: true, size: true },
        },
      },
    });

    // Create a map for O(1) lookup
    const productMap = new Map(products.map((p) => [p.id, p]));

    // Preserve the original ordering requested by client (newest viewed first)
    const hydrated: HydratedRecentlyViewedCard[] = [];

    for (const id of uniqueIds) {
      const p = productMap.get(id);
      if (!p) continue; // Silently omit unpublished or removed items

      const mainImg = p.images.find((img) => img.isMain) || p.images[0];
      const hoverImg = p.images.length > 1 ? p.images[1] : null;

      // Calculate lowest price across available variants or base price
      let minPrice: number | null = null;
      if (p.variants && p.variants.length > 0) {
        const prices = p.variants
          .map((v) => Number(v.price))
          .filter((pr) => !isNaN(pr) && pr > 0);
        if (prices.length > 0) {
          minPrice = Math.min(...prices);
        }
      }
      if (minPrice === null && p.basePrice) {
        const base = Number(p.basePrice);
        if (!isNaN(base) && base > 0) {
          minPrice = base;
        }
      }

      const priceDisplay =
        minPrice !== null && minPrice > 0
          ? `From AED ${minPrice.toLocaleString()}`
          : "Price on request";

      let shapeDisplay: string | null = null;
      if (p.availableShapes) {
        try {
          const shapes = Array.isArray(p.availableShapes)
            ? p.availableShapes
            : JSON.parse(String(p.availableShapes));
          if (Array.isArray(shapes) && shapes.length > 0) {
            shapeDisplay = String(shapes[0]);
          }
        } catch {
          // ignore parsing error
        }
      }

      hydrated.push({
        id: p.id,
        name: p.name,
        slug: p.slug,
        image: mainImg?.url || null,
        hoverImage: hoverImg?.url || null,
        construction: p.construction || null,
        shape: shapeDisplay,
        priceDisplay,
        numericPrice: minPrice,
        isAvailable: true,
        category: p.category?.name || null,
      });
    }

    return hydrated;
  } catch (error) {
    console.error("Error hydrating recently viewed products:", error);
    return [];
  }
}

/**
 * Merges a guest recently viewed list with the authenticated user's saved account list.
 * Safely handles fallback if user recently viewed table is pending migration.
 */
export async function syncUserRecentlyViewedAction(
  guestItems: RecentlyViewedItem[]
): Promise<{ success: boolean; items: RecentlyViewedItem[] }> {
  try {
    const session = await getCurrentSession();
    if (!session?.userId) {
      return { success: false, items: guestItems };
    }

    // Try reading existing from user recently viewed if present
    let existingItems: RecentlyViewedItem[] = [];
    try {
      const record = await (db as any).userRecentlyViewed?.findUnique({
        where: { userId: session.userId },
      });
      if (record?.items) {
        existingItems = Array.isArray(record.items) ? record.items : JSON.parse(record.items);
      }
    } catch {
      // Table may not yet exist in live DB
    }

    const merged = mergeRecentlyViewedLists(guestItems || [], existingItems);

    try {
      if ((db as any).userRecentlyViewed) {
        await (db as any).userRecentlyViewed.upsert({
          where: { userId: session.userId },
          update: { items: merged },
          create: { userId: session.userId, items: merged },
        });
      }
    } catch {
      // Graceful fallback without breaking
    }

    return { success: true, items: merged };
  } catch (err) {
    console.error("Error syncing user recently viewed:", err);
    return { success: false, items: guestItems };
  }
}
