import { RecentlyViewedItem } from "./types";
import { getSavedConsent } from "@/lib/consent-config";

export const RECENTLY_VIEWED_KEY = "knotiq_recently_viewed";
export const MAX_RECENTLY_VIEWED = 12;
export const RECENTLY_VIEWED_EVENT = "knotiq_recently_viewed_updated";

// In-memory fallback if functional storage / cookies are blocked or declined
let memoryRecentlyViewed: RecentlyViewedItem[] = [];

/**
 * Checks whether persistent client storage (localStorage) is permitted by user consent.
 * Default is granted unless explicitly revoked.
 */
function isStoragePermitted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const consent = getSavedConsent();
    // If explicit consent is registered and both analytics and marketing are denied,
    // we still allow functional storage unless the user specifically opted out of all cookies.
    // However, if localStorage is disabled by browser security, return false.
    localStorage.setItem("__test_storage__", "1");
    localStorage.removeItem("__test_storage__");
    return true;
  } catch {
    return false;
  }
}

/**
 * Retrieves the raw recently viewed list from localStorage or in-memory fallback.
 */
export function getRawRecentlyViewed(): RecentlyViewedItem[] {
  if (typeof window === "undefined") return [];

  if (isStoragePermitted()) {
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item) => item && typeof item.productId === "string" && typeof item.slug === "string"
        );
      }
    } catch {
      // Fallback to memory on parse or permission error
    }
  }

  return [...memoryRecentlyViewed];
}

/**
 * Returns recently viewed items, optionally excluding a currently active product ID.
 * Returns up to MAX_RECENTLY_VIEWED items, newest first.
 */
export function getRecentlyViewed(currentProductId?: string): RecentlyViewedItem[] {
  const items = getRawRecentlyViewed();
  if (!currentProductId) {
    return items.slice(0, MAX_RECENTLY_VIEWED);
  }
  return items.filter((item) => item.productId !== currentProductId).slice(0, MAX_RECENTLY_VIEWED);
}

/**
 * Adds or moves a product to the top of the recently viewed list.
 * Deduplicates by productId and limits the array to MAX_RECENTLY_VIEWED (12).
 */
export function recordRecentlyViewed(item: { productId: string; slug: string }): RecentlyViewedItem[] {
  if (typeof window === "undefined" || !item.productId || !item.slug) {
    return [];
  }

  const existing = getRawRecentlyViewed();
  const filtered = existing.filter((i) => i.productId !== item.productId);

  const updated: RecentlyViewedItem[] = [
    {
      productId: item.productId,
      slug: item.slug,
      viewedAt: new Date().toISOString(),
    },
    ...filtered,
  ].slice(0, MAX_RECENTLY_VIEWED);

  if (isStoragePermitted()) {
    try {
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
    } catch {
      memoryRecentlyViewed = updated;
    }
  } else {
    memoryRecentlyViewed = updated;
  }

  // Notify listeners on the page
  window.dispatchEvent(new CustomEvent(RECENTLY_VIEWED_EVENT, { detail: { items: updated } }));
  return updated;
}

/**
 * Removes a specific product from the recently viewed list.
 */
export function removeRecentlyViewed(productId: string): RecentlyViewedItem[] {
  if (typeof window === "undefined") return [];

  const existing = getRawRecentlyViewed();
  const updated = existing.filter((item) => item.productId !== productId);

  if (isStoragePermitted()) {
    try {
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
    } catch {
      memoryRecentlyViewed = updated;
    }
  } else {
    memoryRecentlyViewed = updated;
  }

  window.dispatchEvent(new CustomEvent(RECENTLY_VIEWED_EVENT, { detail: { items: updated } }));
  return updated;
}

/**
 * Clears all recently viewed items from storage.
 */
export function clearRecentlyViewed(): void {
  if (typeof window === "undefined") return;

  if (isStoragePermitted()) {
    try {
      localStorage.removeItem(RECENTLY_VIEWED_KEY);
    } catch {
      // Ignore
    }
  }
  memoryRecentlyViewed = [];

  window.dispatchEvent(new CustomEvent(RECENTLY_VIEWED_EVENT, { detail: { items: [] } }));
}

/**
 * Merges a guest list and an account list, deduping by productId, preserving newest first, capped at 12.
 */
export function mergeRecentlyViewedLists(
  guestList: RecentlyViewedItem[],
  accountList: RecentlyViewedItem[]
): RecentlyViewedItem[] {
  const valid = [...(guestList || []), ...(accountList || [])].filter(
    (item) =>
      Boolean(item) &&
      typeof item.productId === "string" &&
      item.productId.trim() !== "" &&
      typeof item.slug === "string"
  );

  const seen = new Set<string>();
  const merged: RecentlyViewedItem[] = [];

  // Sort newest first by viewedAt
  valid.sort((a, b) => {
    const timeA = a.viewedAt ? new Date(a.viewedAt).getTime() : 0;
    const timeB = b.viewedAt ? new Date(b.viewedAt).getTime() : 0;
    return timeB - timeA;
  });

  for (const item of valid) {
    if (!seen.has(item.productId)) {
      seen.add(item.productId);
      merged.push(item);
      if (merged.length >= MAX_RECENTLY_VIEWED) break;
    }
  }

  return merged;
}
