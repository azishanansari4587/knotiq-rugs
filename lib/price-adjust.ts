// Bulk "Adjust prices" (Etsy style): raise or lower variant prices by a percentage or a fixed INR amount.
// Pure functions only. Sizes, SKUs, stock, shape and colour are never touched.

export type AdjustDirection = "increase" | "decrease";
export type AdjustMode = "percent" | "fixed";
export type AdjustRounding = "none" | "1" | "10" | "100" | "99";

export interface AdjustOptions {
  direction: AdjustDirection;
  mode: AdjustMode;
  value: number;
  rounding: AdjustRounding;
}

export interface AdjustScope {
  /** Only this colour group index; null/undefined = all groups. */
  groupIndex?: number | null;
  /** Only these shapes; null/undefined = all shapes. */
  shapes?: string[] | null;
}

export interface AdjustRow {
  groupIndex: number;
  variantIndex: number;
  color: string;
  size: string;
  shape: string;
  oldPrice: number;
  /** null = skipped (empty price, or the result would be below ₹1) */
  newPrice: number | null;
}

type VariantLike = { size?: string; shape?: string | null; price?: number | string | null };
type GroupLike = { color?: string; variants?: VariantLike[] };

const money = (n: number) => Math.round(n * 100) / 100;
export const shapeOf = (v: VariantLike) => v.shape || "Rectangle";

/** Returns an error message, or null when the options are valid. */
export function validateAdjust(o: AdjustOptions): string | null {
  if (!Number.isFinite(o.value) || o.value <= 0) return "Enter a value greater than 0.";
  if (o.mode === "percent" && o.direction === "decrease" && o.value >= 100) {
    return "A decrease must be below 100%.";
  }
  return null;
}

function round(n: number, old: number, direction: AdjustDirection, rounding: AdjustRounding): number {
  if (rounding === "none") return money(n);
  if (rounding === "99") {
    let r = Math.floor(n / 100) * 100 + 99;
    // never end up on the wrong side of the old price
    if (direction === "increase" && r < old) r += 100;
    if (direction === "decrease" && r > old) r -= 100;
    return r;
  }
  const step = Number(rounding);
  const r = Math.round(n / step) * step;
  return direction === "increase" ? Math.max(r, Math.ceil(old)) : Math.min(r, Math.floor(old));
}

/** New price, or null when this price must be skipped (empty/0, or the result would be below ₹1). */
export function adjustPrice(price: number, o: AdjustOptions): number | null {
  const old = Number(price);
  if (!Number.isFinite(old) || old <= 0 || validateAdjust(o)) return null;
  const sign = o.direction === "increase" ? 1 : -1;
  const raw = o.mode === "percent" ? old * (1 + (sign * o.value) / 100) : old + sign * o.value;
  const out = round(money(raw), old, o.direction, o.rounding);
  return out < 1 ? null : money(out);
}

/** Adjust one list of variants. `filter` limits which variants are eligible. */
export function adjustVariants<T extends VariantLike>(
  variants: T[],
  o: AdjustOptions,
  filter: (v: T) => boolean = () => true,
): { variants: T[]; changed: number; skipped: number } {
  let changed = 0;
  let skipped = 0;
  const out = variants.map((v) => {
    if (!filter(v)) return v;
    const next = adjustPrice(Number(v.price), o);
    if (next === null) {
      skipped++;
      return v;
    }
    if (next === Number(v.price)) return v;
    changed++;
    return { ...v, price: next };
  });
  return { variants: out, changed, skipped };
}

/** One row per eligible variant, for the preview and for applying. */
export function planAdjust(groups: GroupLike[], o: AdjustOptions, scope: AdjustScope = {}): AdjustRow[] {
  const rows: AdjustRow[] = [];
  groups.forEach((g, groupIndex) => {
    if (scope.groupIndex != null && scope.groupIndex !== groupIndex) return;
    (g.variants || []).forEach((v, variantIndex) => {
      if (scope.shapes && !scope.shapes.includes(shapeOf(v))) return;
      const oldPrice = Number(v.price) || 0;
      rows.push({
        groupIndex,
        variantIndex,
        color: g.color || "",
        size: v.size || "",
        shape: shapeOf(v),
        oldPrice,
        newPrice: adjustPrice(oldPrice, o),
      });
    });
  });
  return rows;
}
