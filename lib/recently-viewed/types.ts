/**
 * Recently Viewed Products - Type Definitions
 */

export interface RecentlyViewedItem {
  productId: string;
  slug: string;
  viewedAt: string; // ISO 8601 string
}

export interface HydratedRecentlyViewedCard {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  hoverImage?: string | null;
  construction?: string | null;
  shape?: string | null;
  priceDisplay: string;
  numericPrice: number | null;
  isAvailable: boolean;
  category?: string | null;
}
