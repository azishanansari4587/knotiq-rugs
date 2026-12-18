"use client";

import { useMemo, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ProductFormValues } from "@/schemas/product";
import {
  AdjustDirection,
  AdjustMode,
  AdjustRounding,
  adjustVariants,
  planAdjust,
  shapeOf,
  validateAdjust,
} from "@/lib/price-adjust";

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const selectCls =
  "h-9 w-full rounded-md border border-stone-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-900";

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold">{label}</Label>
      <div role="group" aria-label={label} className="grid grid-flow-col auto-cols-fr rounded-md border border-stone-200 p-0.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-8 rounded-sm text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-900",
              value === o.value ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AdjustPricesDialog({ form, disabled }: { form: UseFormReturn<ProductFormValues>; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<AdjustDirection>("increase");
  const [mode, setMode] = useState<AdjustMode>("percent");
  const [valueText, setValueText] = useState("10");
  const [rounding, setRounding] = useState<AdjustRounding>("1");
  const [groupSel, setGroupSel] = useState("all");
  const [offShapes, setOffShapes] = useState<string[]>([]);

  // Re-read the form whenever the dialog is open (it is only rendered while open).
  const groups = open ? ((form.getValues("variantGroups") || []) as any[]) : [];
  const allShapes = useMemo(
    () => Array.from(new Set(groups.flatMap((g) => (g.variants || []).map((v: any) => shapeOf(v))))),
    [open] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shapes = allShapes.filter((s) => !offShapes.includes(s));

  const opts = { direction, mode, value: Number(valueText), rounding };
  const error = validateAdjust(opts);
  const rows = error
    ? []
    : planAdjust(groups, opts, { groupIndex: groupSel === "all" ? null : Number(groupSel), shapes });
  const changing = rows.filter((r) => r.newPrice !== null && r.newPrice !== r.oldPrice);
  const skipped = rows.filter((r) => r.newPrice === null);
  const canApply = !error && changing.length > 0;

  function apply() {
    const current = (form.getValues("variantGroups") || []) as any[];
    const prevBase = form.getValues("basePrice");
    const before = new Map<number, any[]>();
    const scope = { groupIndex: groupSel === "all" ? null : Number(groupSel), shapes };
    let changed = 0;

    current.forEach((g, i) => {
      if (scope.groupIndex != null && scope.groupIndex !== i) return;
      const res = adjustVariants(g.variants || [], opts, (v: any) => shapes.includes(shapeOf(v)));
      if (!res.changed) return;
      before.set(i, g.variants);
      changed += res.changed;
      form.setValue(`variantGroups.${i}.variants` as any, res.variants as any, { shouldDirty: true });
    });

    // basePrice follows the cheapest listed price
    const prices = ((form.getValues("variantGroups") || []) as any[])
      .flatMap((g) => g.variants || [])
      .map((v: any) => Number(v.price))
      .filter((p) => p > 0);
    if (prices.length) form.setValue("basePrice", Math.min(...prices), { shouldDirty: true });

    setOpen(false);
    toast.success(`Prices updated for ${changed} variants`, {
      description: "Click Save to store them.",
      action: {
        label: "Undo",
        onClick: () => {
          before.forEach((variants, i) =>
            form.setValue(`variantGroups.${i}.variants` as any, variants as any, { shouldDirty: true })
          );
          form.setValue("basePrice", prevBase, { shouldDirty: true });
          toast.success("Prices restored");
        },
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" disabled={disabled}>
          <Percent className="w-4 h-4 mr-1.5" />
          Adjust Prices
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adjust prices</DialogTitle>
          <DialogDescription>
            Raise or lower variant prices (INR) in one go. Nothing is saved until you save the product.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Segmented
              label="Change"
              value={direction}
              onChange={setDirection}
              options={[{ value: "increase", label: "Increase" }, { value: "decrease", label: "Decrease" }]}
            />
            <Segmented
              label="By"
              value={mode}
              onChange={setMode}
              options={[{ value: "percent", label: "Percent %" }, { value: "fixed", label: "Amount ₹" }]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="adjust-value" className="text-xs font-semibold">
                Value {mode === "percent" ? "(%)" : "(₹)"}
              </Label>
              <Input
                id="adjust-value"
                type="number"
                min="0"
                step="0.01"
                value={valueText}
                onChange={(e) => setValueText(e.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? "adjust-error" : undefined}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adjust-rounding" className="text-xs font-semibold">Rounding</Label>
              <select
                id="adjust-rounding"
                className={selectCls}
                value={rounding}
                onChange={(e) => setRounding(e.target.value as AdjustRounding)}
              >
                <option value="none">None</option>
                <option value="1">Nearest ₹1</option>
                <option value="10">Nearest ₹10</option>
                <option value="100">Nearest ₹100</option>
                <option value="99">Ends in 99</option>
              </select>
            </div>
          </div>
          {error && (
            <p id="adjust-error" role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="adjust-colour" className="text-xs font-semibold">Apply to colour</Label>
            <select id="adjust-colour" className={selectCls} value={groupSel} onChange={(e) => setGroupSel(e.target.value)}>
              <option value="all">All colours</option>
              {groups.map((g, i) => (
                <option key={i} value={String(i)}>{g.color || `Colour group ${i + 1}`}</option>
              ))}
            </select>
          </div>

          {allShapes.length > 1 && (
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold">Apply to shapes</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {allShapes.map((s) => (
                  <div key={s} className="flex items-center gap-2">
                    <Checkbox
                      id={`adjust-shape-${s}`}
                      checked={!offShapes.includes(s)}
                      onCheckedChange={(c) =>
                        setOffShapes((p) => (c ? p.filter((x) => x !== s) : [...p, s]))
                      }
                    />
                    <Label htmlFor={`adjust-shape-${s}`} className="text-sm font-normal">{s}</Label>
                  </div>
                ))}
              </div>
            </fieldset>
          )}

          <div className="rounded-md border border-stone-200">
            <p aria-live="polite" className="px-3 py-2 text-xs font-medium bg-stone-50 border-b border-stone-200">
              {error
                ? "Fix the value to see a preview."
                : `${changing.length} variants will change, ${skipped.length} skipped`}
            </p>
            {changing.length > 0 && (
              <table className="w-full text-xs">
                <thead className="text-stone-500">
                  <tr>
                    <th className="text-left font-medium px-3 py-1.5">Size</th>
                    <th className="text-left font-medium px-3 py-1.5">Shape</th>
                    <th className="text-right font-medium px-3 py-1.5">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {changing.slice(0, 6).map((r) => (
                    <tr key={`${r.groupIndex}-${r.variantIndex}`} className="border-t border-stone-100">
                      <td className="px-3 py-1.5">{r.size}{groupSel === "all" && groups.length > 1 ? ` · ${r.color}` : ""}</td>
                      <td className="px-3 py-1.5">{r.shape}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">
                        <span className="text-stone-400">{inr(r.oldPrice)}</span> → <span className="font-semibold">{inr(r.newPrice!)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {changing.length > 6 && (
              <p className="px-3 py-1.5 text-xs text-stone-500 border-t border-stone-100">+ {changing.length - 6} more</p>
            )}
            {skipped.length > 0 && (
              <p className="px-3 py-1.5 text-xs text-amber-700 border-t border-stone-100">
                {skipped.length} skipped: empty price, or the new price would be below ₹1.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="button" onClick={apply} disabled={!canApply}>Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
