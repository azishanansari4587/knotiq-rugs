import { sizeArea } from "./rug-sizes";

/**
 * Hand-tufted New Zealand wool price list (INR, "PRICE (INR)" column).
 * Single source for the admin "Add Product" size/price/SKU prefill.
 * Rows: [shape, width cm, length cm, price INR]. Square rugs are Rectangle shape.
 */
const ROWS: [string, number, number, number][] = [
  // Rectangle
  ["Rectangle", 60, 90, 12655],
  ["Rectangle", 90, 150, 36087],
  ["Rectangle", 120, 180, 54412],
  ["Rectangle", 150, 210, 76755],
  ["Rectangle", 150, 240, 86922],
  ["Rectangle", 180, 270, 115294],
  ["Rectangle", 210, 270, 133499],
  ["Rectangle", 210, 300, 147685],
  ["Rectangle", 210, 330, 161871],
  ["Rectangle", 240, 300, 167899],
  ["Rectangle", 240, 330, 184095],
  ["Rectangle", 270, 330, 206318],
  ["Rectangle", 270, 360, 224523],
  ["Rectangle", 270, 390, 242728],
  ["Rectangle", 300, 360, 248757],
  ["Rectangle", 300, 420, 289185],
  // Square
  ["Rectangle", 120, 120, 38097],
  ["Rectangle", 150, 150, 56421],
  ["Rectangle", 180, 180, 78765],
  ["Rectangle", 210, 210, 105127],
  ["Rectangle", 240, 240, 135508],
  ["Rectangle", 270, 270, 169909],
  ["Rectangle", 300, 300, 208328],
  ["Rectangle", 330, 330, 250766],
  ["Rectangle", 360, 360, 297223],
  // Round (diameter, same price as the square of that size)
  ["Round", 120, 120, 38097],
  ["Round", 150, 150, 56421],
  ["Round", 180, 180, 78765],
  ["Round", 210, 210, 105127],
  ["Round", 240, 240, 135508],
  ["Round", 270, 270, 169909],
  ["Round", 300, 300, 208328],
  ["Round", 330, 330, 250766],
  ["Round", 360, 360, 297223],
  // Runner
  ["Runner", 75, 180, 35189],
  ["Runner", 75, 240, 45158],
  ["Runner", 75, 300, 55127],
  ["Runner", 75, 360, 65096],
  ["Runner", 75, 420, 75065],
  ["Runner", 75, 480, 85034],
  ["Runner", 90, 180, 41088],
  ["Runner", 90, 240, 53004],
  ["Runner", 90, 300, 64919],
  ["Runner", 90, 360, 76835],
  ["Runner", 90, 420, 88751],
  ["Runner", 90, 480, 100666],
];

const ft = (cm: number) => String(Math.round((cm / 30) * 100) / 100);

/** Same size text the form already uses ("5x8 ft"), feet only so the mixed-units warning stays quiet. */
export const HAND_TUFTED_PRICE_LIST = ROWS.map(([shape, w, l, price]) => ({
  shape,
  size: `${ft(w)}x${ft(l)} ft`,
  price,
}));

export const HAND_TUFTED_SHAPES = ["Rectangle", "Round", "Runner"];

export const isHandTufted = (construction?: string | null) => /tuft/i.test(construction || "");

export interface VariantRow {
  size: string;
  shape?: string | null;
  price: number;
  stock: number;
  fulfillmentType: string;
  deliveryProcess?: string | null;
  sku?: string;
}

const rowKey = (size: string, shape?: string | null) =>
  `${(shape || "Rectangle").toLowerCase()}|${size.replace(/\s+/g, "").toLowerCase()}`;
const LIST_KEYS = new Set(HAND_TUFTED_PRICE_LIST.map((r) => rowKey(r.size, r.shape)));

/**
 * Rows for the selected shapes only, small to large inside each shape.
 * "auto" (new product): keeps prices already edited, drops list rows of shapes that are no longer selected.
 * "fill" (button): list prices overwrite, rows of other shapes stay.
 * Custom rows (sizes not in the list) always stay. Returns `existing` untouched when no listed shape is selected.
 */
export function mergeHandTufted(
  existing: VariantRow[],
  opts: { shapes: string[]; fulfillmentType: string; deliveryProcess?: string | null; mode: "auto" | "fill" }
): VariantRow[] {
  const selected = HAND_TUFTED_SHAPES.filter((s) => opts.shapes.includes(s));
  if (!selected.length) return existing;
  const old = new Map(existing.map((r) => [rowKey(r.size, r.shape), r]));
  const out: VariantRow[] = [];
  for (const shape of selected) {
    const rows = HAND_TUFTED_PRICE_LIST.filter((r) => r.shape === shape).sort((a, b) => sizeArea(a.size) - sizeArea(b.size));
    for (const r of rows) {
      const o = old.get(rowKey(r.size, r.shape));
      out.push({
        size: r.size,
        shape: r.shape,
        price: opts.mode === "auto" && o && o.price > 0 ? o.price : r.price,
        stock: o && o.stock > 0 ? o.stock : 2,
        fulfillmentType: opts.mode === "fill" && o ? o.fulfillmentType : opts.fulfillmentType,
        deliveryProcess: o?.deliveryProcess || opts.deliveryProcess || "",
        sku: o?.sku || "",
      });
    }
  }
  const done = new Set(out.map((r) => rowKey(r.size, r.shape)));
  for (const r of existing) {
    const k = rowKey(r.size, r.shape);
    if (!done.has(k) && (opts.mode === "fill" || !LIST_KEYS.has(k))) out.push(r);
  }
  return out;
}

/** "Aurelia Organic Mosaic Rug" -> "AOMR" */
export const skuPrefix = (name: string) =>
  name.split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w[0].toUpperCase()).join("").slice(0, 8);

const AUTO_SKU = /^[A-Z0-9]{1,8}-\d{3,}$/;

/**
 * SKUs "AOMR-101, AOMR-102, ..." running across all colour groups. Product number 1 starts at 101,
 * product 2 at 201. Blank or earlier auto SKUs are (re)numbered, hand-typed SKUs are kept.
 */
export function assignSkus<G extends { variants: VariantRow[] }>(groups: G[], name: string, serial: number): G[] {
  const prefix = skuPrefix(name);
  if (!prefix) return groups;
  let n = serial * 100 + 1;
  return groups.map((g) => ({
    ...g,
    variants: g.variants.map((v) => {
      const s = (v.sku || "").trim();
      return s && !AUTO_SKU.test(s.toUpperCase()) ? v : { ...v, sku: `${prefix}-${n++}` };
    }),
  }));
}
