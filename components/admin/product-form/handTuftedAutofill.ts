import { UseFormReturn } from "react-hook-form";
import { ProductFormValues } from "@/schemas/product";
import { assignSkus, mergeHandTufted, PRICE_LISTS, PriceKind, VariantRow } from "@/lib/hand-tufted-price-list";

/** All colour groups with the hand-tufted rows merged in (optionally one extra empty group), SKUs numbered when `serial` is given. */
export function tuftedGroups(v: ProductFormValues, mode: "auto" | "fill", serial?: number, addGroup = false, kind: PriceKind = "tufted", fresh = false) {
  const base = [...(v.variantGroups || [])] as any[];
  if (addGroup) base.push({ color: "", images: [], variants: [] });
  const opts = {
    shapes: (v.availableShapes || []) as string[],
    fulfillmentType: v.fulfillmentType || "Ready to ship",
    deliveryProcess: v.deliveryProcess,
    mode,
    kind,
    fresh,
  };
  const groups = base.map((g) => ({ ...g, variants: mergeHandTufted((g.variants || []) as VariantRow[], opts) }));
  return serial === undefined ? groups : assignSkus(groups, v.name || "", serial);
}

/** Write the merged rows into the form (per colour group, so the row tables refresh). */
export function applyTuftedToForm(form: UseFormReturn<ProductFormValues>, mode: "auto" | "fill", serial?: number, kind: PriceKind = "tufted", fresh = false) {
  const v = form.getValues();
  tuftedGroups(v, mode, serial, false, kind, fresh).forEach((g, i) =>
    form.setValue(`variantGroups.${i}.variants`, g.variants as any, { shouldDirty: true })
  );
  // basePrice is required; start it at the cheapest listed size when still empty (or when the category switched lists)
  if (!Number(v.basePrice) || fresh) {
    const shapes = (v.availableShapes || []) as string[];
    const prices = PRICE_LISTS[kind].list.filter((r) => shapes.includes(r.shape)).map((r) => r.price);
    if (prices.length) form.setValue("basePrice", Math.min(...prices), { shouldDirty: true });
  }
}
