/* eslint-disable @typescript-eslint/no-explicit-any */
import { matchesShapeAndSize, matchesMaterialFacet, matchesConstructionFacet, matchesStyleFacet, matchesPrice } from "./rug-facets";

export interface FilterParams {
  colors?: string[];
  shapes?: string[];
  sizes?: string[];
  minPrice?: number;
  maxPrice?: number;
  materials?: string[];
  construction?: string[];
  styles?: string[];
  inStock?: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  search?: string;
  sortBy?: "newest" | "featured" | "popularity" | "name-asc" | "price-asc" | "price-desc";
}

/**
 * Normalizes size strings for robust comparison
 * e.g. "5' x 8' ft" -> "5x8", "5x8 ft" -> "5x8", "6' Round" -> "6round"
 */
export function normalizeSize(s: string): string {
  if (!s) return "";
  return s
    .toLowerCase()
    .replace(/['"’“”\s]/g, "")
    .replace(/ft|feet|in|inch|inches/g, "")
    .replace(/[x×]/g, "x");
}

/**
 * Checks if a product matches any of the selected colors
 */
export function matchesColor(product: any, selectedColors?: string[]): boolean {
  if (!selectedColors || selectedColors.length === 0) return true;

  const productColors: string[] = [];

  // 1. Variant colors
  if (Array.isArray(product.variants)) {
    product.variants.forEach((v: any) => {
      if (v.color) productColors.push(String(v.color).toLowerCase());
    });
  }

  // 2. Specifications with 'color' or 'colours' in name
  if (Array.isArray(product.specs)) {
    product.specs.forEach((s: any) => {
      if (s.name && s.name.toLowerCase().includes("color") && s.value) {
        productColors.push(String(s.value).toLowerCase());
      }
    });
  }

  // 3. Dominant colors field
  if (product.dominantColors) {
    if (Array.isArray(product.dominantColors)) {
      product.dominantColors.forEach((c: any) => productColors.push(String(c).toLowerCase()));
    } else if (typeof product.dominantColors === "string") {
      productColors.push(product.dominantColors.toLowerCase());
    }
  }

  // 4. Options field
  if (product.options && typeof product.options === "object" && product.options.colors) {
    const cols = Array.isArray(product.options.colors) ? product.options.colors : [product.options.colors];
    cols.forEach((c: any) => productColors.push(String(c).toLowerCase()));
  }

  const allColorText = [
    ...productColors,
    (product.name || "").toLowerCase(),
    (product.description || "").toLowerCase(),
  ].join(" ");

  return selectedColors.some((selected) => {
    const sel = selected.toLowerCase().trim();
    if (!sel) return false;

    // Direct match or substring in any color text
    if (allColorText.includes(sel)) return true;

    // Handle common color aliases & variations
    if (sel === "gray" && allColorText.includes("grey")) return true;
    if (sel === "grey" && allColorText.includes("gray")) return true;
    if (sel === "multi" && (allColorText.includes("multi") || productColors.length > 2)) return true;
    if (sel === "beige" && (allColorText.includes("sand") || allColorText.includes("tan") || allColorText.includes("cream"))) return true;
    if (sel === "ivory" && (allColorText.includes("cream") || allColorText.includes("white"))) return true;
    if (sel === "blush" && (allColorText.includes("pink") || allColorText.includes("rose"))) return true;
    if (sel === "navy" && (allColorText.includes("blue") || allColorText.includes("navy"))) return true;
    if (sel === "rust" && (allColorText.includes("terracotta") || allColorText.includes("orange") || allColorText.includes("red"))) return true;

    return false;
  });
}

/** Sizes are compared as exact dimensions (see lib/rug-facets.ts), not as substrings. */
export function matchesSize(product: any, selectedSizes?: string[], selectedShapes?: string[]): boolean {
  return matchesShapeAndSize(product, selectedShapes, selectedSizes);
}

export const matchesMaterial = matchesMaterialFacet;
export const matchesConstruction = matchesConstructionFacet;
export const matchesStyle = matchesStyleFacet;

/**
 * Checks if a product matches status filters (inStock, isNew, isFeatured)
 */
export function matchesStatus(
  product: any,
  options?: { inStock?: boolean; isNew?: boolean; isFeatured?: boolean }
): boolean {
  if (!options) return true;

  if (options.isFeatured && !product.isFeatured) {
    return false;
  }

  if (options.inStock) {
    const hasStock = Array.isArray(product.variants)
      ? product.variants.some((v: any) => Number(v.stock) > 0)
      : true;
    if (!hasStock) return false;
  }

  if (options.isNew) {
    if (typeof product.isNewArrival === "boolean") {
      if (!product.isNewArrival) return false;
    } else {
      if (!product.createdAt) return false;
      const createdDate = new Date(product.createdAt);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      if (createdDate < thirtyDaysAgo) return false;
    }
  }

  return true;
}

/**
 * Main filter & sort function
 */
export function filterProducts(products: any[], filters: FilterParams): any[] {
  if (!products || !Array.isArray(products)) return [];

  const filtered = products.filter((product) => {
    if (!product) return false;

    // 1. Status Filter
    if (!matchesStatus(product, { inStock: filters.inStock, isNew: filters.isNew, isFeatured: filters.isFeatured })) {
      return false;
    }

    // 2. Colors Filter
    if (!matchesColor(product, filters.colors)) {
      return false;
    }

    // 3. Sizes Filter
    if (!matchesSize(product, filters.sizes, filters.shapes)) {
      return false;
    }

    if (!matchesPrice(product, filters.minPrice, filters.maxPrice)) {
      return false;
    }

    // 4. Materials Filter
    if (!matchesMaterial(product, filters.materials)) {
      return false;
    }

    // 5. Construction Filter
    if (!matchesConstruction(product, filters.construction)) {
      return false;
    }

    // 6. Style Filter
    if (!matchesStyle(product, filters.styles)) {
      return false;
    }

    // 7. Text Search
    if (filters.search && filters.search.trim().length > 0) {
      const query = filters.search.toLowerCase().trim();
      const searchable = [
        product.name,
        product.description,
        product.category?.name,
        ...(Array.isArray(product.variants) ? product.variants.map((v: any) => `${v.color} ${v.size}`) : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(query)) return false;
    }

    return true;
  });

  // Sorting
  if (filters.sortBy) {
    filtered.sort((a, b) => {
      const priceA = Number(a.basePrice || a.variants?.[0]?.price || 0);
      const priceB = Number(b.basePrice || b.variants?.[0]?.price || 0);
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      switch (filters.sortBy) {
        case "featured":
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return dateB - dateA;
        case "name-asc":
          return (a.name || "").localeCompare(b.name || "");
        case "price-asc":
          return priceA - priceB;
        case "price-desc":
          return priceB - priceA;
        case "popularity":
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return dateB - dateA;
        case "newest":
        default:
          return dateB - dateA;
      }
    });
  }

  return filtered;
}

/**
 * Helper to parse URL search params into FilterParams
 */
export function parseFiltersFromSearchParams(
  searchParams: URLSearchParams | { [key: string]: string | string[] | undefined }
): FilterParams {
  const getParam = (key: string): string | undefined => {
    if (typeof (searchParams as any).get === "function") {
      return (searchParams as URLSearchParams).get(key) || undefined;
    }
    const val = (searchParams as Record<string, string | string[] | undefined>)[key];
    if (Array.isArray(val)) return val[0];
    return val;
  };

  const parseList = (key: string): string[] | undefined => {
    const val = getParam(key);
    if (!val) return undefined;
    const list = val.split(",").map((s) => s.trim()).filter(Boolean);
    return list.length > 0 ? list : undefined;
  };

  const parseNum = (v?: string) => (v && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : undefined);

  const sortByParam = getParam("sort") || getParam("sortBy");
  let sortBy: FilterParams["sortBy"] = undefined;
  if (sortByParam) {
    const s = sortByParam.toLowerCase();
    if (s === "featured") sortBy = "featured";
    else if (s === "name-asc" || s === "alphabetical") sortBy = "name-asc";
    else if (s.includes("low") || s === "price-asc") sortBy = "price-asc";
    else if (s.includes("high") || s === "price-desc") sortBy = "price-desc";
    else if (s.includes("pop") || s.includes("best") || s === "popularity") sortBy = "popularity";
    else if (s.includes("new") || s === "newest") sortBy = "newest";
  }

  return {
    colors: parseList("color"),
    shapes: parseList("shape"),
    sizes: parseList("size"),
    minPrice: parseNum(getParam("minPrice")),
    maxPrice: parseNum(getParam("maxPrice")),
    materials: parseList("material"),
    construction: parseList("construction"),
    styles: parseList("style"),
    inStock: getParam("inStock") === "true",
    isNew: getParam("isNew") === "true",
    isFeatured: getParam("isFeatured") === "true",
    search: getParam("q") || getParam("search"),
    sortBy,
  };
}
