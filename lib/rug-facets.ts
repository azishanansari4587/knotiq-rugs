/* eslint-disable @typescript-eslint/no-explicit-any */
// Shop filter facets (Shape, Size, Construction, Material, Style).
// Options are built from the products' own data, so every option shown has results,
// and matching uses real fields (variant shape/size, product.construction, product.material, specs, tags)
// instead of searching free text for substrings.

import { sizePair } from "./rug-sizes";

const norm = (s: unknown) => String(s ?? "").toLowerCase();
const alnum = (s: unknown) => norm(s).replace(/[^a-z0-9]+/g, "");

// ---------------------------------------------------------------- Shape & size

export type RugShape = "Rectangle" | "Square" | "Round" | "Runner" | "Oval" | "Irregular";
export const SHAPE_ORDER: RugShape[] = ["Rectangle", "Square", "Round", "Runner", "Oval", "Irregular"];

export function canonShape(raw: unknown): RugShape | null {
  const k = alnum(raw);
  if (!k) return null;
  if (k.startsWith("rect")) return "Rectangle";
  if (k.startsWith("squar")) return "Square";
  if (k.startsWith("round") || k.startsWith("circ")) return "Round";
  if (k.startsWith("runner")) return "Runner";
  if (k.startsWith("oval")) return "Oval";
  if (k.startsWith("irreg") || k.startsWith("free") || k.startsWith("organic") || k.startsWith("custom")) return "Irregular";
  return null;
}

const snap = (n: number) => Math.round(n * 2) / 2; // nearest half foot, so 150x240 cm = 5x8 ft
const trim = (n: number) => String(n).replace(/\.0+$/, "");

export function parseDims(size: unknown): { w: number; l: number; round: boolean } | null {
  const s = String(size ?? "");
  const pair = sizePair(s);
  if (pair) {
    const [a, b] = pair;
    return { w: snap(Math.min(a, b)), l: snap(Math.max(a, b)), round: /round|circle/i.test(s) };
  }
  const m = s.match(/(\d+(?:\.\d+)?)\s*(ft|feet|cm|['′])?\s*(?:round|circle)/i);
  if (m) {
    const d = snap(/cm/i.test(m[2] || "") ? Number(m[1]) / 30.48 : Number(m[1]));
    return { w: d, l: d, round: true };
  }
  return null;
}

export interface VariantInfo {
  shape: RugShape;
  w: number;
  l: number;
  value: string; // filter / URL value, e.g. "5x8 ft" or "6' Round"
  ft: string;
  cm: string;
}

/** Sample swatches (e.g. 18 x 18 in) are not room sizes. */
const isSwatch = (size: string, d: { w: number; l: number }) => /sample|swatch/i.test(size) || d.l < 2;

export function variantInfo(v: { size?: unknown; shape?: unknown }): VariantInfo | null {
  const d = parseDims(v.size);
  if (!d || isSwatch(String(v.size ?? ""), d)) return null;
  let shape = canonShape(v.shape);
  if (!shape) shape = d.round ? "Round" : d.l / d.w >= 2.4 && d.w <= 3.5 ? "Runner" : "Rectangle";
  if (shape === "Rectangle" && Math.abs(d.w - d.l) < 0.1) shape = "Square";
  const round = shape === "Round";
  const cm = (n: number) => Math.round(n * 30);
  return {
    shape,
    w: d.w,
    l: d.l,
    value: round ? `${trim(d.w)}' Round` : `${trim(d.w)}x${trim(d.l)} ft`,
    ft: round ? `${trim(d.w)} ft Round` : `${trim(d.w)} × ${trim(d.l)} ft`,
    cm: round ? `${cm(d.w)} cm` : `${cm(d.w)} × ${cm(d.l)} cm`,
  };
}

export function productVariantInfos(product: any): VariantInfo[] {
  const rows: VariantInfo[] = [];
  const seen = new Set<string>();
  const add = (v: { size?: unknown; shape?: unknown }) => {
    const info = variantInfo(v);
    if (!info) return;
    const key = `${info.shape}|${info.value}`;
    if (!seen.has(key)) {
      seen.add(key);
      rows.push(info);
    }
  };
  if (Array.isArray(product?.variants)) product.variants.forEach(add);
  if (rows.length === 0 && product?.options?.sizes) {
    (Array.isArray(product.options.sizes) ? product.options.sizes : [product.options.sizes]).forEach((s: any) => add({ size: s }));
  }
  return rows;
}

function sizeMatches(info: VariantInfo, selected: string): boolean {
  const d = parseDims(selected);
  if (!d) {
    // bare words from older links: "Round", "Runner"
    const s = canonShape(selected);
    return !!s && info.shape === s;
  }
  const same = Math.abs(info.w - d.w) < 0.01 && Math.abs(info.l - d.l) < 0.01;
  return same && (d.round ? info.shape === "Round" : info.shape !== "Round");
}

/** Shape and size are matched on the same variant, so "Runner" + "2.5x8 ft" means a runner of that size. */
export function matchesShapeAndSize(product: any, shapes?: string[], sizes?: string[]): boolean {
  const wantShapes = (shapes || []).map(canonShape).filter(Boolean) as RugShape[];
  const wantSizes = sizes || [];
  if (wantShapes.length === 0 && wantSizes.length === 0) return true;
  return productVariantInfos(product).some(
    (info) =>
      (wantShapes.length === 0 || wantShapes.includes(info.shape)) &&
      (wantSizes.length === 0 || wantSizes.some((s) => sizeMatches(info, s)))
  );
}

// ---------------------------------------------------------------- Construction

const CONSTRUCTIONS: { label: string; re: RegExp }[] = [
  { label: "Hand-Knotted", re: /knotted|handknot/ },
  { label: "Hand-Tufted", re: /tufted/ },
  { label: "Hand-Loom", re: /handloom/ },
  { label: "Hand-Woven", re: /handwoven/ },
  { label: "Flat-Weave", re: /flatweave|flatwoven|kilim|dhurrie|durrie/ },
];

function labelsIn<T extends { label: string; re: RegExp }>(list: T[], text: string): string[] {
  return list.filter((x) => x.re.test(text)).map((x) => x.label);
}

const specValues = (product: any, nameRe: RegExp): string[] =>
  Array.isArray(product?.specs)
    ? product.specs.filter((s: any) => s?.name && s?.value && nameRe.test(String(s.name))).map((s: any) => String(s.value))
    : [];

export function productConstructions(product: any): string[] {
  const own = [product?.construction, ...specValues(product, /construction|technique|craft/i)].filter(Boolean);
  let found = labelsIn(CONSTRUCTIONS, alnum(own.join(" ")));
  if (found.length === 0) {
    // no explicit construction: fall back to the category ("Hand-Tufted Rugs")
    found = labelsIn(CONSTRUCTIONS, alnum(`${product?.category?.name || ""} ${product?.category?.slug || ""}`));
  }
  return found;
}

// ---------------------------------------------------------------- Material

const FIBRES: { label: string; re: RegExp }[] = [
  { label: "New Zealand Wool", re: /new\s*zealand|\bnz\s+wool/ },
  { label: "Wool", re: /\bwool|woollen|woolen/ },
  { label: "Silk", re: /\bsilk\b/ },
  { label: "Viscose / Bamboo Silk", re: /viscose|rayon|\bviscos/ },
  { label: "Cotton", re: /cotton/ },
  { label: "Jute & Natural Fibres", re: /\bjute|\bhemp|sisal|seagrass/ },
  { label: "Polyester", re: /polyester/ },
  { label: "Polypropylene", re: /polypropylene|\bpp\b/ },
  { label: "Linen", re: /\blinen/ },
  { label: "Leather", re: /leather|cowhide|\bhide\b/ },
];

/** Face fibre text: art/bamboo/banana silk counts as viscose, and "cotton warp / jute backing" is not the face material. */
function fibreText(t: string): string {
  return norm(t)
    .replace(/\b(art|bamboo|banana|faux|artificial)\s*silk\b/g, " viscose ")
    .replace(/\b(on\s+)?(cotton|jute|latex|canvas)\s*(warp|backing|back|foundation|base)\b/g, " ")
    .replace(/\bon\s+cotton\b/g, " ");
}

export function productMaterials(product: any): string[] {
  const own = [product?.material, ...specValues(product, /material|fib(re|er)|yarn|composition|pile/i)].filter(Boolean);
  let found = labelsIn(FIBRES, fibreText(own.join(" ")));
  if (found.length === 0) {
    // structured fields gave no fibre: last resort is the product text
    found = labelsIn(FIBRES, fibreText(`${product?.name || ""} ${product?.description || ""}`));
  }
  return found;
}

// ---------------------------------------------------------------- Style

const STYLES: { label: string; re: RegExp }[] = [
  { label: "Abstract", re: /abstract/ },
  { label: "Contemporary", re: /contemporary|\bmodern\b/ },
  { label: "Minimalist", re: /minimal|\bsolid\b|\bplain\b/ },
  { label: "Traditional", re: /traditional|classic/ },
  { label: "Transitional", re: /transitional/ },
  { label: "Geometric", re: /geometric/ },
  { label: "Floral & Botanical", re: /floral|botanical|garden/ },
  { label: "Bohemian", re: /bohemian|\bboho\b/ },
  { label: "Vintage", re: /vintage|antique|distressed/ },
  { label: "Organic", re: /organic/ },
  { label: "Textured", re: /textur|\bshag\b|ribbed|high.?low|loop pile/ },
];

function tagList(product: any): string[] {
  let t = product?.tags;
  if (typeof t === "string") {
    try {
      t = JSON.parse(t);
    } catch {
      t = t.split(",");
    }
  }
  return Array.isArray(t) ? t.map(String) : [];
}

/** Style comes from specs, tags, collection, category and the product name. The long description is too noisy to use. */
export function productStyles(product: any): string[] {
  const text = norm(
    [
      ...specValues(product, /style|design|pattern|theme|look/i),
      ...tagList(product),
      product?.collection?.name,
      product?.category?.name,
      product?.name,
    ]
      .filter(Boolean)
      .join(" ")
  );
  const found = labelsIn(STYLES, text);
  if (found.length > 0) return found;
  // no style data: fall back to the description, only for clear style words
  return labelsIn(STYLES, norm(product?.description));
}

// ---------------------------------------------------------------- selected value -> canonical labels

function resolveLabels(list: { label: string; re: RegExp }[], selected: string, textOf: (s: string) => string): string[] {
  const exact = list.find((x) => alnum(x.label) === alnum(selected));
  if (exact) return [exact.label];
  return labelsIn(list, textOf(selected));
}

export const resolveConstruction = (sel: string) => resolveLabels(CONSTRUCTIONS, sel, alnum);
export const resolveMaterial = (sel: string) => resolveLabels(FIBRES, sel, fibreText);
export const resolveStyle = (sel: string) => resolveLabels(STYLES, sel, norm);

function matchesAny(have: string[], selected: string[] | undefined, resolve: (s: string) => string[]): boolean {
  if (!selected || selected.length === 0) return true;
  return selected.some((s) => resolve(s).some((label) => have.includes(label)));
}

export const matchesConstructionFacet = (p: any, sel?: string[]) => matchesAny(productConstructions(p), sel, resolveConstruction);
export const matchesMaterialFacet = (p: any, sel?: string[]) => matchesAny(productMaterials(p), sel, resolveMaterial);
export const matchesStyleFacet = (p: any, sel?: string[]) => matchesAny(productStyles(p), sel, resolveStyle);

// ---------------------------------------------------------------- Price (INR base amounts)

export function productPrices(product: any): number[] {
  const v = (Array.isArray(product?.variants) ? product.variants : []).map((x: any) => Number(x?.price)).filter((n: number) => n > 0);
  if (v.length) return v;
  const b = Number(product?.basePrice);
  return b > 0 ? [b] : [];
}

/** A product matches when any of its variants is inside the range. */
export function matchesPrice(product: any, min?: number, max?: number): boolean {
  if (min === undefined && max === undefined) return true;
  return productPrices(product).some((p) => (min === undefined || p >= min) && (max === undefined || p <= max));
}

// ---------------------------------------------------------------- Facets for the sidebar

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}
export interface SizeFacetOption extends FacetOption {
  cm: string;
}
export interface RugFacets {
  shapes: FacetOption[];
  sizes: { shape: RugShape; items: SizeFacetOption[] }[];
  construction: FacetOption[];
  materials: FacetOption[];
  styles: FacetOption[];
  price: { min: number; max: number } | null;
}

function countBy(products: any[], pick: (p: any) => string[], order: string[]): FacetOption[] {
  const counts = new Map<string, number>();
  products.forEach((p) => new Set(pick(p)).forEach((l) => counts.set(l, (counts.get(l) || 0) + 1)));
  return order.filter((l) => counts.has(l)).map((l) => ({ value: l, label: l, count: counts.get(l)! }));
}

export function buildFacets(products: any[]): RugFacets {
  const list = Array.isArray(products) ? products : [];

  const shapeCounts = new Map<RugShape, number>();
  const sizeCounts = new Map<string, { info: VariantInfo; count: number }>();
  list.forEach((p) => {
    const infos = productVariantInfos(p);
    new Set(infos.map((i) => i.shape)).forEach((s) => shapeCounts.set(s, (shapeCounts.get(s) || 0) + 1));
    infos.forEach((i) => {
      const key = `${i.shape}|${i.value}`;
      const cur = sizeCounts.get(key);
      sizeCounts.set(key, { info: i, count: (cur?.count || 0) + 1 }); // infos are unique per product
    });
  });

  const all = list.flatMap(productPrices);
  const price = all.length ? { min: Math.floor(Math.min(...all)), max: Math.ceil(Math.max(...all)) } : null;

  return {
    price,
    shapes: SHAPE_ORDER.filter((s) => shapeCounts.has(s)).map((s) => ({ value: s, label: s, count: shapeCounts.get(s)! })),
    sizes: SHAPE_ORDER.map((shape) => ({
      shape,
      items: Array.from(sizeCounts.values())
        .filter((x) => x.info.shape === shape)
        .sort((a, b) => a.info.w * a.info.l - b.info.w * b.info.l)
        .map((x) => ({ value: x.info.value, label: x.info.ft, cm: x.info.cm, count: x.count })),
    })).filter((g) => g.items.length > 0),
    construction: countBy(list, productConstructions, CONSTRUCTIONS.map((c) => c.label)),
    materials: countBy(list, productMaterials, FIBRES.map((f) => f.label)),
    styles: countBy(list, productStyles, STYLES.map((s) => s.label)),
  };
}
