export interface CategoryGuideLink {
  title: string;
  href: string;
  excerpt: string;
}

export interface CategoryInfo {
  slug: string;
  name: string;
  description: string;
}

export const ALL_RUG_CATEGORIES: CategoryInfo[] = [
  {
    slug: "hand-knotted-rugs",
    name: "Hand-Knotted Rugs",
    description: "Master artisan rugs tied knot-by-knot on vertical looms with pure wool & silk.",
  },
  {
    slug: "hand-tufted-rugs",
    name: "Hand-Tufted Rugs",
    description: "Plush, high-density wool rugs crafted with hand-tufting tools for luxury interiors.",
  },
  {
    slug: "flat-weave-rugs",
    name: "Flat-Weave Rugs",
    description: "Reversible, pile-free dhurries and kilims offering textural depth and versatility.",
  },
  {
    slug: "hand-loom-rugs",
    name: "Hand-Loom Rugs",
    description: "Artisan carpets woven on traditional looms with rich natural abrash tones.",
  },
];

const CATEGORY_GUIDE_MAP: Record<string, CategoryGuideLink> = {
  "hand-knotted-rugs": {
    title: "The Master Guide to Hand-Knotted Wool & Silk Rugs",
    href: "/blog/master-guide-hand-knotted-wool-silk-rugs",
    excerpt: "Explore knot counts (KPSI), vertical loom artistry, and heirloom longevity from master Bhadohi weavers.",
  },
  "flat-weave-rugs": {
    title: "Artisan Flat-Weave Durability & Maintenance Guide",
    href: "/care-guide",
    excerpt: "Learn how reversible dhurries and kilims provide double-sided longevity and effortless architectural layering.",
  },
  "hand-tufted-rugs": {
    title: "The Essential Guide to Hand-Tufted Wool Rugs",
    href: "/care-guide",
    excerpt: "Understand plush pile density, natural cotton latex backing, and daily care for modern tufted rugs.",
  },
  "hand-loom-rugs": {
    title: "Hand-Loomed Rug Craftsmanship & Subtle Textures",
    href: "/care-guide",
    excerpt: "Discover the minimalist beauty, tactile ribbing, and organic rhythm of traditional Indian loom weaving.",
  },
};

const DEFAULT_GUIDE_LINK: CategoryGuideLink = {
  title: "Atelier Care & Buying Guide for Handcrafted Rugs",
  href: "/care-guide",
  excerpt: "Expert maintenance guidelines, vacuuming protocols, and preservation advice for heirloom carpets.",
};

/**
 * Returns a mapped educational guide link for a given rug category.
 */
export function getCategoryGuideLink(categorySlug?: string | null): CategoryGuideLink {
  if (!categorySlug) return DEFAULT_GUIDE_LINK;
  const normalized = categorySlug.toLowerCase().trim();
  return CATEGORY_GUIDE_MAP[normalized] || DEFAULT_GUIDE_LINK;
}

/**
 * Returns the other primary rug categories for horizontal internal linking.
 */
export function getRelatedCategories(currentSlug?: string | null): CategoryInfo[] {
  if (!currentSlug) return ALL_RUG_CATEGORIES;
  const normalized = currentSlug.toLowerCase().trim();
  return ALL_RUG_CATEGORIES.filter((c) => c.slug !== normalized);
}

