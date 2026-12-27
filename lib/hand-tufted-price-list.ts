import { sizeArea } from "./rug-sizes";

/**
 * Hand-tufted New Zealand wool price list (INR, "PRICE (INR)" column).
 * Single source for the admin "Add Product" size/price/SKU prefill.
 * Rows: [shape, width cm, length cm, price INR]. Square rugs have their own Square shape.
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
  ["Square", 120, 120, 38097],
  ["Square", 150, 150, 56421],
  ["Square", 180, 180, 78765],
  ["Square", 210, 210, 105127],
  ["Square", 240, 240, 135508],
  ["Square", 270, 270, 169909],
  ["Square", 300, 300, 208328],
  ["Square", 330, 330, 250766],
  ["Square", 360, 360, 297223],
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

/** Hand-knotted New Zealand wool price list (INR, "PRICE (INR)" column). No round sizes in this list. */
/** 5th value = delivery days (made to order). Runner days are not in the owner's table: by length, confirm. */
const KNOTTED_ROWS: [string, number, number, number, number][] = [
  ["Rectangle", 60, 90, 29587, 25],
  ["Rectangle", 90, 150, 65239, 25],
  ["Rectangle", 120, 180, 100761, 25],
  ["Rectangle", 150, 210, 144119, 25],
  ["Rectangle", 150, 240, 163839, 25],
  ["Rectangle", 180, 270, 218950, 30],
  ["Rectangle", 210, 270, 254342, 30],
  ["Rectangle", 210, 300, 281898, 40],
  ["Rectangle", 210, 330, 309454, 40],
  ["Rectangle", 240, 300, 321207, 40],
  ["Rectangle", 240, 330, 352681, 40],
  ["Rectangle", 270, 330, 395909, 45],
  ["Rectangle", 270, 360, 431300, 45],
  ["Rectangle", 270, 390, 466692, 45],
  ["Rectangle", 300, 360, 478446, 50],
  ["Rectangle", 300, 420, 557065, 50],
  // Square
  ["Square", 120, 120, 69157, 25],
  ["Square", 150, 150, 104679, 25],
  ["Square", 180, 180, 148037, 30],
  ["Square", 210, 210, 199230, 30],
  ["Square", 240, 240, 258260, 40],
  ["Square", 270, 270, 325125, 45],
  ["Square", 300, 300, 399826, 50],
  ["Square", 330, 330, 482364, 50],
  ["Square", 360, 360, 572737, 50],
  // Runner
  ["Runner", 75, 180, 63450, 25],
  ["Runner", 75, 240, 82684, 25],
  ["Runner", 75, 300, 101918, 30],
  ["Runner", 75, 360, 121152, 40],
  ["Runner", 75, 420, 140386, 45],
  ["Runner", 75, 480, 159620, 50],
  ["Runner", 90, 180, 74901, 25],
  ["Runner", 90, 240, 97930, 25],
  ["Runner", 90, 300, 120960, 30],
  ["Runner", 90, 360, 143989, 40],
  ["Runner", 90, 420, 167019, 45],
  ["Runner", 90, 480, 190048, 50],
];

const ft = (cm: number) => String(Math.round((cm / 30) * 100) / 100);

/** Same size text the form already uses ("5x8 ft"), feet only so the mixed-units warning stays quiet. */
/** Hand-woven New Zealand wool price list (INR, "PRICE (INR)" column). No round sizes and no delivery days in this list. */
const WOVEN_ROWS: [string, number, number, number, number][] = [
  // Rectangle (the file's last row says 360 x 360 cm / 12 x 14 ft; 12 x 14 ft = 360 x 420 cm is used)
  ["Rectangle", 60, 90, 10422, 20],
  ["Rectangle", 90, 150, 30598, 25],
  ["Rectangle", 120, 180, 48939, 25],
  ["Rectangle", 150, 210, 71394, 25],
  ["Rectangle", 150, 240, 84243, 25],
  ["Rectangle", 180, 270, 111828, 30],
  ["Rectangle", 210, 270, 129561, 30],
  ["Rectangle", 210, 300, 143353, 30],
  ["Rectangle", 210, 330, 157146, 40],
  ["Rectangle", 240, 300, 163057, 40],
  ["Rectangle", 240, 330, 178820, 40],
  ["Rectangle", 270, 330, 200494, 45],
  ["Rectangle", 270, 360, 218227, 45],
  ["Rectangle", 270, 390, 238827, 45],
  ["Rectangle", 300, 360, 244738, 50],
  ["Rectangle", 300, 420, 284405, 50],
  ["Rectangle", 330, 360, 268512, 50],
  ["Rectangle", 330, 420, 317889, 50],
  ["Rectangle", 360, 420, 346128, 50],
  // Square
  ["Square", 120, 120, 33046, 25],
  ["Square", 150, 150, 52733, 25],
  ["Square", 180, 180, 73235, 30],
  ["Square", 210, 210, 101976, 30],
  ["Square", 240, 240, 131531, 40],
  ["Square", 270, 270, 165027, 45],
  ["Square", 300, 300, 202464, 50],
  ["Square", 330, 330, 243842, 50],
  ["Square", 360, 360, 292287, 50],
  // Runner
  ["Runner", 75, 180, 32167, 25],
  ["Runner", 75, 240, 42426, 25],
  ["Runner", 75, 300, 53148, 30],
  ["Runner", 90, 180, 37515, 40],
  ["Runner", 90, 210, 42862, 45],
  ["Runner", 90, 240, 49621, 50],
  ["Runner", 90, 270, 55097, 25],
];

const toList = (rows: ([string, number, number, number] | [string, number, number, number, number])[]) =>
  rows.map(([shape, w, l, price, days]) => ({ shape, size: `${ft(w)}x${ft(l)} ft`, price, deliveryProcess: days ? `${days} Days` : undefined }));

export const HAND_TUFTED_PRICE_LIST = toList(ROWS);
export const HAND_KNOTTED_PRICE_LIST = toList(KNOTTED_ROWS);
export const HAND_WOVEN_PRICE_LIST = toList(WOVEN_ROWS);

export const HAND_TUFTED_SHAPES = ["Rectangle", "Square", "Round", "Runner"];
export const HAND_KNOTTED_SHAPES = ["Rectangle", "Square", "Runner"];
export const HAND_WOVEN_SHAPES = ["Rectangle", "Square", "Runner"];

export const isHandTufted = (construction?: string | null) => /tuft/i.test(construction || "");
export const isHandKnotted = (construction?: string | null) => /knot/i.test(construction || "");
// The site calls the same product line "Hand-Loom" in places, so both names use the woven list.
export const isHandWoven = (construction?: string | null) => /hand.?woven|hand.?loom/i.test(construction || "");

export type PriceKind = "tufted" | "knotted" | "woven";
export const PRICE_LISTS = {
  tufted: { list: HAND_TUFTED_PRICE_LIST, shapes: HAND_TUFTED_SHAPES, construction: "Hand-Tufted" },
  knotted: { list: HAND_KNOTTED_PRICE_LIST, shapes: HAND_KNOTTED_SHAPES, construction: "Hand-Knotted" },
  woven: { list: HAND_WOVEN_PRICE_LIST, shapes: HAND_WOVEN_SHAPES, construction: "Hand-Woven" },
} as const;

/** Which price list a category / construction name selects, or null when it has none. */
export const priceKindOf = (text?: string | null): PriceKind | null =>
  isHandKnotted(text) ? "knotted" : isHandTufted(text) ? "tufted" : isHandWoven(text) ? "woven" : null;

export interface VariantRow {
  size: string;
  shape?: string | null;
  price: number;
  stock: number;
  fulfillmentType: string;
  deliveryProcess?: string | null;
  sku?: string;
}

// Square counts as Rectangle here, so squares saved earlier as Rectangle are matched (and moved to Square) instead of duplicated.
const rowKey = (size: string, shape?: string | null) => {
  const sh = (shape || "Rectangle").toLowerCase();
  return `${sh === "square" ? "rectangle" : sh}|${size.replace(/\s+/g, "").toLowerCase()}`;
};
const LIST_KEYS = new Set([...HAND_TUFTED_PRICE_LIST, ...HAND_KNOTTED_PRICE_LIST, ...HAND_WOVEN_PRICE_LIST].map((r) => rowKey(r.size, r.shape)));

/**
 * Rows for the selected shapes only, small to large inside each shape.
 * "auto" (new product): keeps prices already edited, drops list rows of shapes that are no longer selected.
 * "fill" (button): list prices overwrite, rows of other shapes stay.
 * Custom rows (sizes not in the list) always stay. Returns `existing` untouched when no listed shape is selected.
 */
export function mergeHandTufted(
  existing: VariantRow[],
  opts: { shapes: string[]; fulfillmentType: string; deliveryProcess?: string | null; mode: "auto" | "fill"; kind?: PriceKind; fresh?: boolean }
): VariantRow[] {
  const { list, shapes: listShapes } = PRICE_LISTS[opts.kind || "tufted"];
  const selected = listShapes.filter((s) => opts.shapes.includes(s));
  if (!selected.length) return existing;
  // fresh: the category changed, so rows of the earlier list (and their prices) must not carry over
  if (opts.fresh) existing = existing.filter((r) => !LIST_KEYS.has(rowKey(r.size, r.shape)));
  const old = new Map(existing.map((r) => [rowKey(r.size, r.shape), r]));
  const out: VariantRow[] = [];
  for (const shape of selected) {
    const rows = list.filter((r) => r.shape === shape).sort((a, b) => sizeArea(a.size) - sizeArea(b.size));
    for (const r of rows) {
      const o = old.get(rowKey(r.size, r.shape));
      out.push({
        size: r.size,
        shape: r.shape,
        price: opts.mode === "auto" && o && o.price > 0 ? o.price : r.price,
        stock: o && o.stock > 0 ? o.stock : 2,
        fulfillmentType: opts.mode === "fill" && o ? o.fulfillmentType : opts.fulfillmentType,
        // list days (hand-knotted) beat the product-level default; a value already typed on the row stays in auto mode
        deliveryProcess: opts.mode === "auto" ? o?.deliveryProcess || r.deliveryProcess || opts.deliveryProcess || "" : r.deliveryProcess || o?.deliveryProcess || opts.deliveryProcess || "",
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
