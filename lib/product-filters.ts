/* eslint-disable @typescript-eslint/no-explicit-any */

export interface FilterParams {
  colors?: string[];
  sizes?: string[];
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

/**
 * Checks if a product matches any of the selected sizes
 */
export function matchesSize(product: any, selectedSizes?: string[]): boolean {
  if (!selectedSizes || selectedSizes.length === 0) return true;

  const productSizes: string[] = [];

  if (Array.isArray(product.variants)) {
    product.variants.forEach((v: any) => {
      if (v.size) productSizes.push(String(v.size));
    });
  }

  if (product.options && typeof product.options === "object" && product.options.sizes) {
    const szs = Array.isArray(product.options.sizes) ? product.options.sizes : [product.options.sizes];
    szs.forEach((s: any) => productSizes.push(String(s)));
  }

  if (Array.isArray(product.specs)) {
    product.specs.forEach((s: any) => {
      if (s.name && s.name.toLowerCase().includes("size") && s.value) {
        productSizes.push(String(s.value));
      }
    });
  }

  return selectedSizes.some((selected) => {
    const normSelected = normalizeSize(selected);
    const selLower = selected.toLowerCase().trim();

    return productSizes.some((ps) => {
      const psLower = ps.toLowerCase().trim();
      const normPs = normalizeSize(ps);

      // Exact normalized match (e.g. "5x8" matches "5' x 8'")
      if (normPs === normSelected) return true;
      if (normPs && normSelected && (normPs.includes(normSelected) || normSelected.includes(normPs))) return true;

      // Direct text inclusion (e.g. "Runner", "Round")
      if (psLower.includes(selLower) || selLower.includes(psLower)) return true;

      // Check numbers extracted from size: e.g. "5x8" -> [5, 8]
      const selNums = selLower.match(/\d+/g);
      const psNums = psLower.match(/\d+/g);
      if (selNums && psNums && selNums.length >= 2 && psNums.length >= 2) {
        if (selNums[0] === psNums[0] && selNums[1] === psNums[1]) return true;
      }

      // Check standard ft <-> cm equivalence
      const SIZE_EQUIVALENTS: Record<string, string[]> = {
        "2x3": ["60x90", "60x90cm"],
        "60x90": ["2x3", "2x3ft"],
        "3x5": ["90x150", "90x150cm"],
        "90x150": ["3x5", "3x5ft"],
        "4x6": ["120x180", "120x180cm"],
        "120x180": ["4x6", "4x6ft"],
        "5x8": ["150x240", "150x240cm"],
        "150x240": ["5x8", "5x8ft"],
        "8x10": ["240x300", "240x300cm"],
        "240x300": ["8x10", "8x10ft"],
        "9x12": ["270x360", "270x360cm"],
        "270x360": ["9x12", "9x12ft"],
        "6round": ["180round", "180cm", "180"],
        "8round": ["240round", "240cm", "240"],
        "2.5x8": ["75x240", "75x240cm"],
        "75x240": ["2.5x8", "2.5x8ft"],
      };

      if (SIZE_EQUIVALENTS[normSelected]?.some((eq) => normPs.includes(eq) || eq.includes(normPs))) {
        return true;
      }
      if (SIZE_EQUIVALENTS[normPs]?.some((eq) => normSelected.includes(eq) || eq.includes(normSelected))) {
        return true;
      }

      return false;
    });
  });
}

/**
 * Checks if a product matches any of the selected materials
 */
export function matchesMaterial(product: any, selectedMaterials?: string[]): boolean {
  if (!selectedMaterials || selectedMaterials.length === 0) return true;

  const materialTexts: string[] = [];

  if (Array.isArray(product.specs)) {
    product.specs.forEach((s: any) => {
      if (s.name && s.name.toLowerCase().includes("material") && s.value) {
        materialTexts.push(String(s.value).toLowerCase());
      }
    });
  }

  materialTexts.push((product.description || "").toLowerCase());
  materialTexts.push((product.name || "").toLowerCase());
  const allMatText = materialTexts.join(" ");

  return selectedMaterials.some((mat) => {
    const matLower = mat.toLowerCase().trim();
    // Check main material keyword (e.g. "Wool Blend" -> "wool", "Jute / Cotton" -> "jute" or "cotton")
    const words = matLower.split(/[\s/]+/).filter((w) => w !== "blend" && w !== "pile" && w.length > 2);

    if (allMatText.includes(matLower)) return true;

    return words.some((w) => allMatText.includes(w));
  });
}

/**
 * Checks if a product matches any of the selected constructions
 */
export function matchesConstruction(product: any, selectedConstructions?: string[]): boolean {
  if (!selectedConstructions || selectedConstructions.length === 0) return true;

  const texts: string[] = [];

  // 1. Explicit Product.construction field
  if (product.construction) {
    texts.push(String(product.construction).toLowerCase().replace(/-/g, " "));
  }

  // 2. Specifications matching construction / technique / craft
  if (Array.isArray(product.specs)) {
    product.specs.forEach((s: any) => {
      if (s.name && /construction|technique|craft/i.test(s.name) && s.value) {
        texts.push(String(s.value).toLowerCase().replace(/-/g, " "));
      }
    });
  }

  // 3. Product title & Category name
  if (product.name) {
    texts.push(String(product.name).toLowerCase().replace(/-/g, " "));
  }
  if (product.category?.name) {
    texts.push(String(product.category.name).toLowerCase().replace(/-/g, " "));
  }
  const allText = texts.join(" ");

  return selectedConstructions.some((c) => {
    const normalizedC = c.toLowerCase().replace(/-/g, " ").trim();
    return allText.includes(normalizedC);
  });
}

/**
 * Checks if a product matches any of the selected styles
 */
export function matchesStyle(product: any, selectedStyles?: string[]): boolean {
  if (!selectedStyles || selectedStyles.length === 0) return true;

  const texts: string[] = [];

  if (Array.isArray(product.specs)) {
    product.specs.forEach((s: any) => {
      if (s.name && s.name.toLowerCase().includes("style") && s.value) {
        texts.push(String(s.value).toLowerCase());
      }
    });
  }

  texts.push((product.description || "").toLowerCase());
  texts.push((product.name || "").toLowerCase());
  const allText = texts.join(" ");

  return selectedStyles.some((style) => {
    const sLower = style.toLowerCase().trim();
    return allText.includes(sLower);
  });
}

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
    if (!matchesSize(product, filters.sizes)) {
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
    sizes: parseList("size"),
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
