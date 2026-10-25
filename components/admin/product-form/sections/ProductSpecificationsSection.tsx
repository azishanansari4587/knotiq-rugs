"use client";

import { UseFormReturn, useFieldArray } from "react-hook-form";
import { Plus, Trash2, Layers, SlidersHorizontal } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProductFormValues } from "@/schemas/product";

interface ProductSpecificationsSectionProps {
  form: UseFormReturn<ProductFormValues>;
  loading?: boolean;
}

const COMMON_SPEC_SUGGESTIONS = [
  { name: "Knot Density", value: "60 Knots / sq. in." },
  { name: "Origin", value: "Bhadohi, Uttar Pradesh, India" },
  { name: "Yarn Dyeing", value: "Chrome dyed / Pot dyed" },
  { name: "Texture", value: "Plush, Cut Pile" },
  { name: "Fringe", value: "Braided Cotton Fringe" },
  { name: "Underfloor Heating", value: "Compatible" },
];

export function ProductSpecificationsSection({
  form,
  loading = false,
}: ProductSpecificationsSectionProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "specs",
  });

  return (
    <div className="space-y-6">
      {/* 1. Core Physical Attributes */}
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <Layers className="w-5 h-5 text-stone-700" />
            Physical Craft &amp; Material Specifications
          </CardTitle>
          <CardDescription>
            Definitive technical specifications shown in the product specifications accordion and buyer comparison tables.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="material"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">
                    Primary Fiber / Material
                  </FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="e.g. 100% Hand-Spun New Zealand Wool"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription className="text-[11px] text-muted-foreground">
                    e.g. 80% Wool &amp; 20% Mulberry Silk, 100% Pure Jute
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="construction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">
                    Weaving Construction / Technique
                  </FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="e.g. Hand-Knotted / Hand-Tufted / Flat-Weave Dhurrie"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription className="text-[11px] text-muted-foreground">
                    Indicates manufacturing method and artisanal knotting technique
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pileHeight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Pile Height</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="e.g. 12 mm (~0.5 in) Medium Pile"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription className="text-[11px] text-muted-foreground">
                    Approximate thickness of yarn pile from backing
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="backing"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Backing / Underlay Material</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="e.g. 100% Cotton Canvas with Natural Latex"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription className="text-[11px] text-muted-foreground">
                    Protective underside composition ensuring dimensional stability
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Dynamic Custom Specifications */}
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-serif flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-stone-700" />
                Custom Specifications &amp; Attributes
              </CardTitle>
              <CardDescription>
                Add additional custom attributes (e.g. Knot Count, Origin, Underfloor Heating, Yarn Type).
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ name: "", value: "" })}
              disabled={loading}
              className="border-stone-300 hover:bg-stone-50"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Specification
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Quick presets suggestions */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-stone-500 font-medium">Quick Suggestions:</span>
            {COMMON_SPEC_SUGGESTIONS.map((preset) => (
              <Button
                key={preset.name}
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 text-[11px] px-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md"
                onClick={() => {
                  const existing = form.getValues("specs") || [];
                  if (!existing.some((s) => s.name.toLowerCase() === preset.name.toLowerCase())) {
                    append(preset);
                  }
                }}
              >
                + {preset.name}
              </Button>
            ))}
          </div>

          {fields.length === 0 ? (
            <div className="p-6 text-center border border-dashed rounded-lg text-xs text-stone-500 bg-stone-50/40">
              No custom specifications added yet. Use the quick suggestions above or click &quot;Add Specification&quot;.
            </div>
          ) : (
            <div className="space-y-2.5">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-stone-200 bg-stone-50/40"
                >
                  <FormField
                    control={form.control}
                    name={`specs.${index}.name`}
                    render={({ field: nameField }) => (
                      <div className="flex-1">
                        <Input
                          placeholder="Attribute Name (e.g. Knot Density)"
                          className="h-8 text-xs bg-white"
                          disabled={loading}
                          {...nameField}
                        />
                      </div>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`specs.${index}.value`}
                    render={({ field: valField }) => (
                      <div className="flex-1">
                        <Input
                          placeholder="Value (e.g. 80 Knots / Sq. Inch)"
                          className="h-8 text-xs bg-white"
                          disabled={loading}
                          {...valField}
                        />
                      </div>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0"
                    onClick={() => remove(index)}
                    disabled={loading}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
