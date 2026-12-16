"use client";

import { sortVariantsBySize } from "@/lib/rug-sizes";
import { HAND_TUFTED_PRICE_LIST, isHandTufted } from "@/lib/hand-tufted-price-list";
import { UseFormReturn, useFieldArray } from "react-hook-form";
import { Plus, Trash2, X, DollarSign, Sparkles, Layers } from "lucide-react";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProductFormValues } from "@/schemas/product";

interface ProductPricingSectionProps {
  form: UseFormReturn<ProductFormValues>;
  loading?: boolean;
}

const STANDARD_RUG_SIZES = [
  { size: "4x6 ft", shape: "Rectangle", multiplier: 1 },
  { size: "5x8 ft", shape: "Rectangle", multiplier: 1.66 },
  { size: "6x9 ft", shape: "Rectangle", multiplier: 2.25 },
  { size: "8x10 ft", shape: "Rectangle", multiplier: 3.33 },
  { size: "9x12 ft", shape: "Rectangle", multiplier: 4.5 },
  { size: "2.5x10 ft", shape: "Runner", multiplier: 1.05 },
  { size: "6x6 ft", shape: "Round", multiplier: 1.5 },
  { size: "8x8 ft", shape: "Round", multiplier: 2.66 },
];

export function ProductPricingSection({
  form,
  loading = false,
}: ProductPricingSectionProps) {
  const {
    fields: groupFields,
    append: appendGroup,
    remove: removeGroup,
  } = useFieldArray({
    control: form.control,
    name: "variantGroups",
  });

  const basePrice = form.watch("basePrice") || 0;
  const handTufted = isHandTufted(form.watch("construction"));

  // Hand-tufted products start with the full size/price list; others keep the single 5x8 row.
  const newGroupVariants = (price: number, stock: number) =>
    handTufted
      ? HAND_TUFTED_PRICE_LIST.map((r) => ({
          size: r.size,
          shape: r.shape,
          price: r.price,
          stock: 2,
          fulfillmentType: form.getValues("fulfillmentType") || "Ready to ship",
          deliveryProcess: form.getValues("deliveryProcess") || "",
          sku: "",
        }))
      : [
          {
            size: "5x8 ft",
            shape: "Rectangle",
            price,
            stock,
            fulfillmentType: form.getValues("fulfillmentType") || "Ready to ship",
            deliveryProcess: form.getValues("deliveryProcess") || "",
            sku: "",
          },
        ];

  return (
    <div className="space-y-6">
      {/* 1. Base Price & Pricing Overview */}
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-stone-700" />
            Base Pricing &amp; Currency Matrix
          </CardTitle>
          <CardDescription>
            The starting catalog base price used for filter ranges and default product cards.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-md">
            <FormField
              control={form.control}
              name="basePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">
                    Starting Catalog Base Price (₹) <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 font-semibold">
                        ₹
                      </span>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        disabled={loading}
                        placeholder="e.g. 24000"
                        className="pl-8 text-base font-semibold"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormDescription className="text-xs text-muted-foreground">
                    Display price shown on product listings before a specific size or finish is selected.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Color Groups and Size Matrix */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-serif font-semibold text-stone-900">
              Colorways &amp; Dimensional Variants
            </h3>
            <p className="text-xs text-stone-500">
              Configure each distinct color variant with its size grid, stock, fulfillment model, and pricing.
            </p>
          </div>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() =>
              appendGroup({
                color: "",
                images: [],
                variants: newGroupVariants(basePrice || 0, 5),
              })
            }
            disabled={loading}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Color Group
          </Button>
        </div>

        {groupFields.length === 0 ? (
          <div className="text-center py-12 px-4 border-2 border-dashed border-stone-200 rounded-xl bg-stone-50/50">
            <Layers className="w-8 h-8 text-stone-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-stone-800">No color groups added</h4>
            <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
              A rug needs at least one colorway with sizes, pricing, and available inventory.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                appendGroup({
                  color: "Natural Wool",
                  images: [],
                  variants: newGroupVariants(basePrice || 25000, 3),
                })
              }
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create Initial Color Group
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {groupFields.map((field, groupIndex) => (
              <ColorGroupCard
                key={field.id}
                groupIndex={groupIndex}
                form={form}
                removeGroup={removeGroup}
                loading={loading}
                basePrice={Number(basePrice) || 20000}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Sub-component for each Color Group
function ColorGroupCard({
  groupIndex,
  form,
  removeGroup,
  loading,
  basePrice,
}: {
  groupIndex: number;
  form: UseFormReturn<ProductFormValues>;
  removeGroup: (i: number) => void;
  loading: boolean;
  basePrice: number;
}) {
  const { control } = form;

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
    replace: replaceVariants,
  } = useFieldArray({
    control,
    name: `variantGroups.${groupIndex}.variants`,
  });

  const currentColor = form.watch(`variantGroups.${groupIndex}.color`) || "";

  // Keep rows small -> large. Run after a size is typed/added, not on every keystroke.
  const sortRows = () => {
    const rows = form.getValues(`variantGroups.${groupIndex}.variants`) || [];
    const sorted = sortVariantsBySize(rows as { size: string }[]);
    if (sorted.some((r, i) => r !== rows[i])) replaceVariants(sorted as typeof rows);
  };

  // Pre-fill standard sizes
  const handTufted = isHandTufted(form.watch("construction"));

  const handleAddStandardSizes = () => {
    if (handTufted) {
      const rows = [...(form.getValues(`variantGroups.${groupIndex}.variants`) || [])];
      const key = (size: string, shape?: string | null) =>
        `${(shape || "Rectangle").toLowerCase()}|${size.replace(/\s+/g, "").toLowerCase()}`;
      HAND_TUFTED_PRICE_LIST.forEach((r) => {
        const hit = rows.find((v) => key(v.size, v.shape) === key(r.size, r.shape));
        if (hit) hit.price = r.price;
        else
          rows.push({
            size: r.size,
            shape: r.shape,
            price: r.price,
            stock: 2,
            fulfillmentType: form.getValues("fulfillmentType") || "Ready to ship",
            deliveryProcess: form.getValues("deliveryProcess") || "",
            sku: "",
          });
      });
      replaceVariants(sortVariantsBySize(rows) as typeof rows);
      return;
    }
    STANDARD_RUG_SIZES.forEach((preset) => {
      const exists = variantFields.some(
        (v) => (v as any).size?.toLowerCase() === preset.size.toLowerCase()
      );
      if (!exists) {
        appendVariant({
          size: preset.size,
          shape: preset.shape,
          price: Math.round(basePrice * preset.multiplier),
          stock: 2,
          fulfillmentType: form.getValues("fulfillmentType") || "Ready to ship",
          deliveryProcess: form.getValues("deliveryProcess") || "",
          sku: "",
        });
      }
    });
    setTimeout(sortRows, 0);
  };

  return (
    <Card className="border border-stone-200 shadow-2xs">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 py-3.5 px-6 bg-stone-50/70 border-b border-stone-100">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold">
            {groupIndex + 1}
          </span>
          <div>
            <CardTitle className="text-sm font-semibold text-stone-900">
              {currentColor ? `Colorway: ${currentColor}` : `Color Group #${groupIndex + 1}`}
            </CardTitle>
            <p className="text-[11px] text-stone-500">
              {variantFields.length} size {variantFields.length === 1 ? "variant" : "variants"} defined
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => removeGroup(groupIndex)}
          disabled={loading}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2.5 text-xs"
        >
          <Trash2 className="w-3.5 h-3.5 mr-1" />
          Remove Color Group
        </Button>
      </CardHeader>

      <CardContent className="space-y-6 pt-5">
        {/* Color Name Input */}
        <div className="max-w-md">
          <FormField
            control={control}
            name={`variantGroups.${groupIndex}.color`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold">
                  Colorway Name <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    disabled={loading}
                    placeholder="e.g. Midnight Navy & Antique Gold"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Sizes and Stock Matrix */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <FormLabel className="text-xs font-semibold text-stone-900">
                Sizes, Pricing &amp; Inventory Matrix
              </FormLabel>
              <p className="text-[11px] text-stone-500">
                Specify retail price and live stock count for each dimensions option.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddStandardSizes}
                className="h-8 text-xs border-stone-300 text-stone-700 hover:bg-stone-50"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-600" />
                {handTufted ? "Fill Hand-Tufted Price List" : "Fill Standard Sizes"}
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() =>
                  appendVariant({
                    size: "",
                    shape: "Rectangle",
                    price: basePrice || 0,
                    stock: 0,
                    fulfillmentType: form.getValues("fulfillmentType") || "Ready to ship",
                    deliveryProcess: form.getValues("deliveryProcess") || "",
                    sku: "",
                  })
                }
                className="h-8 text-xs bg-stone-900 text-white hover:bg-stone-800"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Size
              </Button>
            </div>
          </div>

          <div className="border border-stone-200 rounded-lg overflow-hidden overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-stone-50/70 text-xs">
                  <TableHead className="min-w-[130px]">Size</TableHead>
                  <TableHead className="min-w-[110px]">Shape</TableHead>
                  <TableHead className="min-w-[100px] text-right">Price (₹)</TableHead>
                  <TableHead className="min-w-[80px] text-right">Stock</TableHead>
                  <TableHead className="min-w-[140px]">Production</TableHead>
                  <TableHead className="min-w-[130px]">Delivery Notice</TableHead>
                  <TableHead className="min-w-[130px]">SKU</TableHead>
                  <TableHead className="w-[40px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {variantFields.map((vField, vIndex) => (
                  <TableRow key={vField.id} className="hover:bg-stone-50/50">
                    {/* Size */}
                    <TableCell className="p-2">
                      <FormField
                        control={control}
                        name={`variantGroups.${groupIndex}.variants.${vIndex}.size`}
                        render={({ field }) => (
                          <Input
                            {...field}
                            disabled={loading}
                            placeholder="e.g. 8x10 ft"
                            onBlur={() => {
                              field.onBlur();
                              sortRows();
                            }}
                            className="h-8 text-xs font-medium"
                          />
                        )}
                      />
                    </TableCell>

                    {/* Shape */}
                    <TableCell className="p-2">
                      <FormField
                        control={control}
                        name={`variantGroups.${groupIndex}.variants.${vIndex}.shape`}
                        render={({ field }) => (
                          <Input
                            {...field}
                            disabled={loading}
                            placeholder="Rectangle"
                            value={field.value || ""}
                            className="h-8 text-xs"
                          />
                        )}
                      />
                    </TableCell>

                    {/* Price */}
                    <TableCell className="p-2 text-right">
                      <FormField
                        control={control}
                        name={`variantGroups.${groupIndex}.variants.${vIndex}.price`}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="number"
                            min="0"
                            disabled={loading}
                            placeholder="Price"
                            className="h-8 text-xs text-right font-mono"
                          />
                        )}
                      />
                    </TableCell>

                    {/* Stock */}
                    <TableCell className="p-2 text-right">
                      <FormField
                        control={control}
                        name={`variantGroups.${groupIndex}.variants.${vIndex}.stock`}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="number"
                            min="0"
                            disabled={loading}
                            placeholder="Qty"
                            className="h-8 text-xs text-right font-mono"
                          />
                        )}
                      />
                    </TableCell>

                    {/* Fulfillment Type */}
                    <TableCell className="p-2">
                      <FormField
                        control={control}
                        name={`variantGroups.${groupIndex}.variants.${vIndex}.fulfillmentType`}
                        render={({ field }) => (
                          <Select
                            disabled={loading}
                            onValueChange={field.onChange}
                            value={field.value || "Ready to ship"}
                            defaultValue={field.value || "Ready to ship"}
                          >
                            <FormControl>
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue placeholder="When to Make" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Ready to ship">Ready to ship</SelectItem>
                              <SelectItem value="Make to order">Make to order</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </TableCell>

                    {/* Delivery Process */}
                    <TableCell className="p-2">
                      <FormField
                        control={control}
                        name={`variantGroups.${groupIndex}.variants.${vIndex}.deliveryProcess`}
                        render={({ field }) => (
                          <Input
                            {...field}
                            disabled={loading}
                            placeholder="2-4 days"
                            value={field.value || ""}
                            className="h-8 text-xs"
                          />
                        )}
                      />
                    </TableCell>

                    {/* SKU */}
                    <TableCell className="p-2">
                      <FormField
                        control={control}
                        name={`variantGroups.${groupIndex}.variants.${vIndex}.sku`}
                        render={({ field }) => (
                          <Input
                            {...field}
                            disabled={loading}
                            placeholder="SKU"
                            value={field.value || ""}
                            className="h-8 text-xs font-mono uppercase"
                          />
                        )}
                      />
                    </TableCell>

                    {/* Remove Action */}
                    <TableCell className="p-2 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-stone-400 hover:text-red-600 hover:bg-red-50"
                        onClick={() => removeVariant(vIndex)}
                        disabled={loading || variantFields.length <= 1}
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
