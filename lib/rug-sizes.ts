export const RUG_SIZES = [
  {
    "shape": "Rectangle", "variants": [
      { "size_ft": "Sample - 1.5 x 1.5", "size_cm": "45 x 45" },
      { "size_ft": "2 x 3", "size_cm": "60 x 90" },
      { "size_ft": "3 x 5", "size_cm": "90 x 150" },
      { "size_ft": "4 x 6", "size_cm": "120 x 180" },
      { "size_ft": "5 x 8", "size_cm": "150 x 240" },
      { "size_ft": "6 x 9", "size_cm": "180 x 270" },
      { "size_ft": "7 x 9", "size_cm": "210 x 270" },
      { "size_ft": "7 x 10", "size_cm": "210 x 300" },
      { "size_ft": "8 x 10", "size_cm": "240 x 300" },
      { "size_ft": "8 x 12", "size_cm": "240 x 360" },
      { "size_ft": "9 x 11", "size_cm": "270 x 330" },
      { "size_ft": "9 x 12", "size_cm": "270 x 360" },
      { "size_ft": "9 x 13", "size_cm": "270 x 390" },
      { "size_ft": "10 x 12", "size_cm": "300 x 360" },
      { "size_ft": "10 x 13", "size_cm": "300 x 390" },
      { "size_ft": "10 x 14", "size_cm": "300 x 420" },
      { "size_ft": "11 x 13", "size_cm": "330 x 390" },
      { "size_ft": "11 x 14", "size_cm": "330 x 420" },
      { "size_ft": "12 x 15", "size_cm": "360 x 450" },
    ]
  },
  {
    "shape": "Irregular", "variants": [
      // { "size_ft": "Sample - 1.5 x 1.5", "size_cm": "45 x 45" },
      { "size_ft": "2 x 3", "size_cm": "60 x 90" },
      { "size_ft": "3 x 5", "size_cm": "90 x 150" },
      { "size_ft": "4 x 6", "size_cm": "120 x 180" },
      { "size_ft": "5 x 8", "size_cm": "150 x 240" },
      { "size_ft": "6 x 9", "size_cm": "180 x 270" },
      { "size_ft": "7 x 9", "size_cm": "210 x 270" },
      { "size_ft": "7 x 10", "size_cm": "210 x 300" },
      { "size_ft": "8 x 10", "size_cm": "240 x 300" },
      { "size_ft": "8 x 12", "size_cm": "240 x 360" },
      { "size_ft": "9 x 11", "size_cm": "270 x 330" },
      { "size_ft": "9 x 12", "size_cm": "270 x 360" },
      { "size_ft": "9 x 13", "size_cm": "270 x 390" },
      { "size_ft": "10 x 12", "size_cm": "300 x 360" },
      { "size_ft": "10 x 13", "size_cm": "300 x 390" },
      { "size_ft": "10 x 14", "size_cm": "300 x 420" },
      { "size_ft": "11 x 13", "size_cm": "330 x 390" },
      { "size_ft": "11 x 14", "size_cm": "330 x 420" },
      { "size_ft": "12 x 15", "size_cm": "360 x 450" },
    ]
  },
  {
    "shape": "Round", "variants": [
      { "size_ft": "3 x 3", "size_cm": "90 x 90" },
      { "size_ft": "4 x 4", "size_cm": "120 x 120" },
      { "size_ft": "5 x 5", "size_cm": "150 x 150" },
      { "size_ft": "6 x 6", "size_cm": "180 x 180" },
      { "size_ft": "7 x 7", "size_cm": "210 x 210" },
      { "size_ft": "8 x 8", "size_cm": "240 x 240" },
      { "size_ft": "9 x 9", "size_cm": "270 x 270" },
      { "size_ft": "10 x 10", "size_cm": "300 x 300" },
      { "size_ft": "12 x 12", "size_cm": "360 x 360" },
    ]
  },
  {
    "shape": "Runner", "variants": [
      { "size_ft": "2.5 x 6", "size_cm": "75 x 180" },
      { "size_ft": "2.5 x 8", "size_cm": "75 x 240" },
      { "size_ft": "2.5 x 10", "size_cm": "75 x 300" },
      { "size_ft": "2.5 x 12", "size_cm": "75 x 360" },
      { "size_ft": "2.5 x 14", "size_cm": "75 x 420" },
      { "size_ft": "2.5 x 16", "size_cm": "75 x 480" },
      { "size_ft": "2.5 x 18", "size_cm": "75 x 540" },
      { "size_ft": "2.5 x 20", "size_cm": "75 x 600" },
      { "size_ft": "3 x 6", "size_cm": "90 x 180" },
      { "size_ft": "3 x 8", "size_cm": "90 x 240" },
      { "size_ft": "3 x 10", "size_cm": "90 x 300" },
      { "size_ft": "3 x 12", "size_cm": "90 x 360" },
      { "size_ft": "3 x 14", "size_cm": "90 x 420" },
      { "size_ft": "3 x 16", "size_cm": "90 x 480" },
      { "size_ft": "3 x 18", "size_cm": "90 x 540" },
      { "size_ft": "3 x 20", "size_cm": "90 x 600" },
    ]
  }
] as const;

export type Shape = "Rectangle" | "Round" | "Runner" | "Irregular";

export const ALL_SHAPES: readonly Shape[] = ["Rectangle", "Round", "Runner", "Irregular"] as const;
export const DEFAULT_SHAPES: Shape[] = ["Rectangle", "Round", "Runner", "Irregular"];

export interface StandardRugVariant {
  size_ft: string;
  size_cm: string;
}

export interface CustomRugDimension {
  width: number;
  length: number;
  unit: "ft" | "cm";
}

export type SelectedRugSize =
  | {
    isCustom: false;
    shape: Shape;
    size_ft: string;
    size_cm: string;
  }
  | {
    isCustom: true;
    shape: Shape;
    custom: CustomRugDimension;
  };

/**
 * Normalizes an array of available shapes (handles JSON from DB/Prisma)
 */
export function normalizeAvailableShapes(shapes: unknown): Shape[] {
  if (!shapes) return [...DEFAULT_SHAPES];
  let parsed = shapes;
  if (typeof shapes === "string") {
    try {
      parsed = JSON.parse(shapes);
    } catch {
      return [...DEFAULT_SHAPES];
    }
  }
  if (!Array.isArray(parsed)) return [...DEFAULT_SHAPES];

  const valid = parsed.filter((s): s is Shape => ALL_SHAPES.includes(s as Shape));
  return valid.length > 0 ? Array.from(new Set(valid)) : [...DEFAULT_SHAPES];
}

/**
 * Gets the variants for a given shape from the single source of truth
 */
export function getVariantsForShape(shape: Shape) {
  const group = RUG_SIZES.find((g) => g.shape === shape);
  return group ? group.variants : [];
}

/**
 * Finds a specific standard variant by shape and size_ft
 */
export function findStandardVariant(shape: Shape, size_ft: string) {
  const normalizedFt = size_ft.replace(/\s+/g, " ").trim();
  const variants = getVariantsForShape(shape);
  return variants.find((v) => v.size_ft === normalizedFt || v.size_ft.replace(/\s+/g, "") === normalizedFt.replace(/\s+/g, ""));
}

/**
 * Formats a standard or custom size into a unified display string:
 * e.g. "Rectangle - 5 x 8 ft (150 x 240 cm)" or "Round - Custom 7 x 7 ft"
 */
export function formatRugSizeDescription(params: {
  shape: Shape | string;
  size_ft?: string | null;
  size_cm?: string | null;
  custom?: {
    width: number | string;
    length: number | string;
    unit: "ft" | "cm" | string;
  } | null;
}): string {
  const shape = params.shape || "Rectangle";
  if (params.custom && params.custom.width && params.custom.length) {
    const dim = `${params.custom.width} x ${params.custom.length} ${params.custom.unit}`;
    return `${shape} - Custom ${dim}`;
  }

  if (params.size_ft) {
    const ftPart = params.size_ft.includes("ft") ? params.size_ft : `${params.size_ft} ft`;
    if (params.size_cm) {
      const cmPart = params.size_cm.includes("cm") ? params.size_cm : `${params.size_cm} cm`;
      return `${shape} - ${ftPart} (${cmPart})`;
    }
    return `${shape} - ${ftPart}`;
  }

  return shape;
}

/**
 * Self-check test:
 * - for every variant, size_cm equals size_ft x 30 (rounded) for both dimensions
 * - no duplicate variants
 * - each shape has at least one variant
 */
export function verifyRugSizes(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const group of RUG_SIZES) {
    if (!group.variants || (group.variants as readonly unknown[]).length === 0) {
      errors.push(`Shape ${group.shape} has no variants.`);
      continue;
    }

    const seenFt = new Set<string>();
    const seenCm = new Set<string>();

    for (const v of group.variants) {
      if (seenFt.has(v.size_ft)) {
        errors.push(`Duplicate variant size_ft '${v.size_ft}' in shape ${group.shape}.`);
      }
      seenFt.add(v.size_ft);

      if (seenCm.has(v.size_cm)) {
        errors.push(`Duplicate variant size_cm '${v.size_cm}' in shape ${group.shape}.`);
      }
      seenCm.add(v.size_cm);

      const ftParts = v.size_ft.split("x").map((s) => parseFloat(s.trim()));
      const cmParts = v.size_cm.split("x").map((s) => parseFloat(s.trim()));

      if (ftParts.length !== 2 || cmParts.length !== 2) {
        errors.push(`Invalid dimension format in ${group.shape}: ${v.size_ft} / ${v.size_cm}`);
        continue;
      }

      const expectedCm0 = Math.round(ftParts[0] * 30);
      const expectedCm1 = Math.round(ftParts[1] * 30);

      if (cmParts[0] !== expectedCm0 || cmParts[1] !== expectedCm1) {
        errors.push(
          `Conversion mismatch in ${group.shape} (${v.size_ft} ft): got ${v.size_cm} cm, expected ${expectedCm0} x ${expectedCm1} cm.`
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Parses width, length, and area (in sq. ft.) from a size_ft string (e.g. "3 x 3" or "2.5 x 8")
 */
export function parseDimensionsFromFt(size_ft: string): { width: number; length: number; area: number } {
  if (!size_ft) return { width: 0, length: 0, area: 0 };
  const parts = size_ft.split(/x|\*/i).map((s) => parseFloat(s.trim()));
  const width = !isNaN(parts[0]) ? parts[0] : 0;
  const length = !isNaN(parts[1]) ? parts[1] : width;
  return { width, length, area: width * length };
}

/**
 * Finds the base size area (in sq. ft.) for a product by checking the smallest standard
 * variant among its enabled shapes (e.g. 2x3 = 6 sq ft for Rectangle, 3x3 = 9 sq ft for Round).
 */
export function getProductBaseArea(availableShapes?: unknown): number {
  const shapes = normalizeAvailableShapes(availableShapes);
  let minArea = Infinity;

  for (const shape of shapes) {
    const variants = getVariantsForShape(shape);
    if (variants.length > 0) {
      const { area } = parseDimensionsFromFt(variants[0].size_ft);
      if (area > 0 && area < minArea) {
        minArea = area;
      }
    }
  }

  return minArea !== Infinity && minArea > 0 ? minArea : 6;
}

/**
 * Calculates the total area in square feet for any selected standard or custom rug size.
 */
export function calculateRugArea(selectedSize: SelectedRugSize): number {
  if (!selectedSize) return 0;

  if (!selectedSize.isCustom) {
    return parseDimensionsFromFt(selectedSize.size_ft).area;
  }

  const { width, length, unit } = selectedSize.custom;
  if (!width || !length) return 0;

  if (unit === "cm") {
    // 30 cm is atelier standard for 1 ft (as verified in verifyRugSizes)
    return (width / 30) * (length / 30);
  }

  return width * length;
}

export const CUSTOM_SIZE_PRICE_MULTIPLIER = 1.5;

/**
 * Calculates dynamic rug price based on the ratio of target area to the base size area.
 * Base price corresponds to the smallest standard size (e.g. 3x3 or 2x3 ft).
 * For custom bespoke loom sizes, a 1.5x (50% premium) multiplier is applied.
 */
export function calculateDynamicRugPrice(params: {
  basePrice: number;
  selectedSize: SelectedRugSize | null;
  availableShapes?: unknown;
}): number {
  const { basePrice, selectedSize, availableShapes } = params;
  if (!selectedSize || !basePrice || basePrice <= 0) {
    return basePrice || 0;
  }

  const targetArea = calculateRugArea(selectedSize);
  if (targetArea <= 0) return basePrice;

  const baseArea = getProductBaseArea(availableShapes);
  const ratio = targetArea / baseArea;
  const standardPrice = basePrice * ratio;

  const finalPrice = selectedSize.isCustom
    ? standardPrice * CUSTOM_SIZE_PRICE_MULTIPLIER
    : standardPrice;

  return Math.max(1, Math.round(finalPrice));
}


/**
 * Robustly matches an admin-defined variant from product.variants based on color,
 * shape, and size (handles diverse admin input formats like "3 x 3", "3x3 ft", "Round 3x3", etc.)
 */
export function findMatchingVariant<T extends { color: string; size: string; shape?: string | null; price: number; stock: number }>(
  variants: T[] | undefined,
  color: string | null,
  selectedRugSize: SelectedRugSize | null
): T | null {
  if (!variants || variants.length === 0 || !selectedRugSize) return null;

  // 1. Filter by color if specified
  const colorVariants = color
    ? variants.filter((v) => v.color && v.color.trim().toLowerCase() === color.trim().toLowerCase())
    : variants;

  if (colorVariants.length === 0) return null;

  // 2. Custom size match
  if (selectedRugSize.isCustom) {
    const customDesc = formatRugSizeDescription({
      shape: selectedRugSize.shape,
      custom: selectedRugSize.custom,
    }).toLowerCase();
    return colorVariants.find((v) => (v.size || "").toLowerCase().trim() === customDesc) || null;
  }

  // 3. Standard size match
  const targetShape = selectedRugSize.shape.toLowerCase().trim();
  const targetFt = selectedRugSize.size_ft.toLowerCase().replace(/\s+/g, ""); // e.g. "3x3"
  const fullDesc = formatRugSizeDescription({
    shape: selectedRugSize.shape,
    size_ft: selectedRugSize.size_ft,
    size_cm: selectedRugSize.size_cm,
  }).toLowerCase();

  return (
    colorVariants.find((v) => {
      const vSize = (v.size || "").toLowerCase().trim();
      const vShape = (v.shape || "").toLowerCase().trim();

      // Exact match with full description
      if (vSize === fullDesc) return true;

      // Ignore swatch/sample items when matching standard rug sizes
      if (/sample|swatch/i.test(vShape) || vSize.includes('"') || vSize.includes("sample")) {
        return false;
      }

      // If variant has an explicit shape, it should match the active shape
      if (vShape && vShape !== targetShape) {
        return false;
      }

      // Clean variant size string
      const cleanVSize = vSize
        .replace(/ft|feet|cm|inches|inch|"|'/gi, "")
        .replace(/\s+/g, "");

      if (cleanVSize === targetFt) return true;

      // Check numeric dimensions e.g. "3 x 3" vs "3x3"
      const parts = cleanVSize.split(/x|\*/);
      const targetParts = targetFt.split(/x|\*/);
      if (parts.length === 2 && targetParts.length === 2) {
        const w1 = parseFloat(parts[0]);
        const l1 = parseFloat(parts[1]);
        const w2 = parseFloat(targetParts[0]);
        const l2 = parseFloat(targetParts[1]);
        if (!isNaN(w1) && !isNaN(l1) && !isNaN(w2) && !isNaN(l2)) {
          return (w1 === w2 && l1 === l2) || (w1 === l2 && l1 === w2);
        }
      }

      return false;
    }) || null
  );
}

/**
 * Resolves the effective price and variant for a product.
 * Priority:
 * 1. Admin-defined variant price (if a variant exists with price > 0 for this size/color)
 * 2. Area-based dynamic formula (Base Price * (targetArea / baseArea))
 * 3. Base Price fallback
 */
export function resolveEffectivePrice(params: {
  basePrice: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  variants?: any[];
  color: string | null;
  selectedSize: SelectedRugSize | null;
  availableShapes?: unknown;
}): { price: number; variant: any | null } {
  const { basePrice, variants = [], color, selectedSize, availableShapes } = params;

  if (selectedSize) {
    const matched = findMatchingVariant(variants, color, selectedSize);
    if (matched && typeof matched.price === "number" && matched.price > 0) {
      return { price: matched.price, variant: matched };
    }

    const dynamicPrice = calculateDynamicRugPrice({
      basePrice,
      selectedSize,
      availableShapes,
    });
    return { price: dynamicPrice, variant: null };
  }

  return { price: basePrice, variant: null };
}

/**
 * Reconstructs a SelectedRugSize from a formatted description string or size parameter.
 */
export function parseSelectedRugSizeFromDescription(
  desc?: string | null,
  fallbackShape?: string | null
): SelectedRugSize | null {
  if (!desc) return null;
  const clean = desc.trim();

  // Custom size check: e.g. "Round - Custom 7 x 7 ft" or "Custom 7 x 7 ft"
  const customMatch = clean.match(/(?:([A-Za-z]+)\s*-\s*)?Custom\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*(ft|cm)/i);
  if (customMatch) {
    const shape = (customMatch[1] || fallbackShape || "Rectangle") as Shape;
    const width = parseFloat(customMatch[2]);
    const length = parseFloat(customMatch[3]);
    const unit = (customMatch[4].toLowerCase() === "cm" ? "cm" : "ft") as "ft" | "cm";
    return {
      isCustom: true,
      shape: ALL_SHAPES.includes(shape) ? shape : "Rectangle",
      custom: { width, length, unit },
    };
  }

  // Standard size check: e.g. "Round - 3 x 3 ft (90 x 90 cm)" or "5 x 8 ft"
  const stdMatch = clean.match(/(?:([A-Za-z]+)\s*-\s*)?(\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?)\s*(?:ft)?(?:\s*\(([^)]+)\))?/i);
  if (stdMatch) {
    const rawShape = stdMatch[1] || fallbackShape || "Rectangle";
    const shape = (ALL_SHAPES.includes(rawShape as Shape) ? rawShape : "Rectangle") as Shape;
    const size_ft = stdMatch[2].replace(/\s+/g, " ").trim();
    const size_cm = stdMatch[3] ? stdMatch[3].replace(/\s*cm/i, "").trim() : "";

    const stdVariant = findStandardVariant(shape, size_ft);
    return {
      isCustom: false,
      shape,
      size_ft: stdVariant ? stdVariant.size_ft : size_ft,
      size_cm: stdVariant ? stdVariant.size_cm : size_cm,
    };
  }

  return null;
}

export interface RugFilterSizeItem {
  value: string;
  ft: string;
  cm: string;
  fullLabel: string;
}

export interface RugFilterShapeGroup {
  shape: string;
  sizes: RugFilterSizeItem[];
}

export const RUG_FILTER_SHAPE_SIZES: RugFilterShapeGroup[] = [
  {
    shape: "Rectangular",
    sizes: [
      { value: "2x3 ft", ft: "2x3 ft", cm: "60x90 cm", fullLabel: "2x3 ft (60x90 cm)" },
      { value: "3x5 ft", ft: "3x5 ft", cm: "90x150 cm", fullLabel: "3x5 ft (90x150 cm)" },
      { value: "4x6 ft", ft: "4x6 ft", cm: "120x180 cm", fullLabel: "4x6 ft (120x180 cm)" },
      { value: "5x8 ft", ft: "5x8 ft", cm: "150x240 cm", fullLabel: "5x8 ft (150x240 cm)" },
      { value: "8x10 ft", ft: "8x10 ft", cm: "240x300 cm", fullLabel: "8x10 ft (240x300 cm)" },
      { value: "9x12 ft", ft: "9x12 ft", cm: "270x360 cm", fullLabel: "9x12 ft (270x360 cm)" },
    ],
  },
  {
    shape: "Round",
    sizes: [
      { value: "6' Round", ft: "6' Round", cm: "180 cm", fullLabel: "6' Round (180 cm)" },
      { value: "8' Round", ft: "8' Round", cm: "240 cm", fullLabel: "8' Round (240 cm)" },
    ],
  },
  {
    shape: "Runner & Accent",
    sizes: [
      { value: "2.5x8 ft", ft: "2.5x8 ft", cm: "75x240 cm", fullLabel: "2.5x8 ft (75x240 cm)" },
      { value: '18" x 18"', ft: '18" x 18"', cm: "45x45 cm", fullLabel: '18" x 18" (45x45 cm)' },
    ],
  },
];

export function getRugSizeDisplayLabel(sizeValue: string): string {
  if (!sizeValue) return "";
  for (const group of RUG_FILTER_SHAPE_SIZES) {
    const item = group.sizes.find(
      (s) =>
        s.value.toLowerCase() === sizeValue.toLowerCase() ||
        s.ft.toLowerCase() === sizeValue.toLowerCase() ||
        s.fullLabel.toLowerCase() === sizeValue.toLowerCase()
    );
    if (item) return item.fullLabel;
  }
  return sizeValue;
}


