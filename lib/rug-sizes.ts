export const RUG_SIZES = [
  { "shape": "Rectangle", "variants": [
    { "size_ft": "2 x 3", "size_cm": "60 x 90" },
    { "size_ft": "3 x 5", "size_cm": "90 x 150" },
    { "size_ft": "4 x 6", "size_cm": "120 x 180" },
    { "size_ft": "5 x 8", "size_cm": "150 x 240" },
    { "size_ft": "6 x 9", "size_cm": "180 x 270" },
    { "size_ft": "8 x 10", "size_cm": "240 x 300" },
    { "size_ft": "9 x 12", "size_cm": "270 x 360" } ] },
  { "shape": "Round", "variants": [
    { "size_ft": "3 x 3", "size_cm": "90 x 90" },
    { "size_ft": "4 x 4", "size_cm": "120 x 120" },
    { "size_ft": "5 x 5", "size_cm": "150 x 150" },
    { "size_ft": "6 x 6", "size_cm": "180 x 180" },
    { "size_ft": "8 x 8", "size_cm": "240 x 240" } ] },
  { "shape": "Runner", "variants": [
    { "size_ft": "2.5 x 8", "size_cm": "75 x 240" },
    { "size_ft": "2.5 x 10", "size_cm": "75 x 300" },
    { "size_ft": "2.5 x 12", "size_cm": "75 x 360" } ] }
] as const;

export type Shape = "Rectangle" | "Round" | "Runner";

export const ALL_SHAPES: readonly Shape[] = ["Rectangle", "Round", "Runner"] as const;
export const DEFAULT_SHAPES: Shape[] = ["Rectangle", "Round", "Runner"];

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
