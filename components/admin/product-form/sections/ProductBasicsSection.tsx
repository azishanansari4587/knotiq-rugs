"use client";

import { UseFormReturn } from "react-hook-form";
import { Sparkles, AlertTriangle } from "lucide-react";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProductFormValues } from "@/schemas/product";
import { ALL_SHAPES } from "@/lib/rug-sizes";
import { cn } from "@/lib/utils";

interface ProductBasicsSectionProps {
  form: UseFormReturn<ProductFormValues>;
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
  initialData?: any;
  loading?: boolean;
}

export function ProductBasicsSection({
  form,
  categories,
  collections,
  initialData,
  loading = false,
}: ProductBasicsSectionProps) {
  const currentName = form.watch("name") || "";
  const prospectiveSlug = currentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const initialSlug = initialData?.slug || "";
  const isSlugChanged = Boolean(initialData && initialSlug && prospectiveSlug && initialSlug !== prospectiveSlug);

  return (
    <div className="space-y-6">
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg font-serif">Product Basics & Categorization</CardTitle>
          <CardDescription>
            Core identifying details, category taxonomy, and storefront status flags.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Product Name */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">
                  Product Name <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    disabled={loading}
                    placeholder="e.g. Royal Mirage Hand-Knotted Wool Rug"
                    {...field}
                  />
                </FormControl>
                <FormDescription className="text-xs text-muted-foreground">
                  The primary display title of the rug across the catalog, search, and invoices.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Slug Preview & Warning */}
          <div className="rounded-lg border border-stone-200 bg-stone-50/60 p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-stone-700">URL Slug Preview:</span>
              <span className="font-mono text-stone-600 bg-white px-2 py-0.5 rounded border border-stone-200">
                /product/{prospectiveSlug || "product-slug"}
              </span>
            </div>
            {isSlugChanged && (
              <div className="mt-2 p-2.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Live URL change detected: </span>
                  Original URL was <code className="font-mono text-[11px] bg-amber-100 px-1 py-0.2 rounded">/product/{initialSlug}</code>.
                  Saving will generate an automatic 301 permanent redirect to protect SEO rankings and existing external backlinks.
                </div>
              </div>
            )}
          </div>

          {/* Category & Collection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">
                    Category <span className="text-red-500">*</span>
                  </FormLabel>
                  <Select
                    disabled={loading}
                    onValueChange={field.onChange}
                    value={field.value}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="collectionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">Collection</FormLabel>
                  <Select
                    disabled={loading}
                    onValueChange={field.onChange}
                    value={field.value || "none"}
                    defaultValue={field.value || "none"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Collection" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">None (Stand-alone)</SelectItem>
                      {collections.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Available Rug Shapes */}
          <FormField
            control={form.control}
            name="availableShapes"
            render={({ field }) => (
              <FormItem className="rounded-xl border border-stone-200 p-4 bg-stone-50/40 space-y-3">
                <div>
                  <FormLabel className="text-sm font-semibold text-stone-900">
                    Available Rug Shapes
                  </FormLabel>
                  <FormDescription className="text-xs text-muted-foreground">
                    Select which geometrical shapes can be produced or ordered for this rug design.
                  </FormDescription>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ALL_SHAPES.map((shape) => {
                    const currentValues = (field.value || []) as string[];
                    const isChecked = currentValues.includes(shape);
                    return (
                      <label
                        key={shape}
                        className={cn(
                          "flex items-center gap-2.5 p-3 rounded-lg border text-xs font-medium cursor-pointer transition-all",
                          isChecked
                            ? "border-stone-900 bg-white text-stone-900 shadow-2xs ring-1 ring-stone-900"
                            : "border-stone-200 bg-white/70 text-stone-600 hover:border-stone-400"
                        )}
                      >
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              field.onChange([...currentValues, shape]);
                            } else {
                              const next = currentValues.filter((s) => s !== shape);
                              if (next.length === 0) return;
                              field.onChange(next);
                            }
                          }}
                        />
                        <span>{shape}</span>
                      </label>
                    );
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Fulfillment Type & Delivery Process */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="fulfillmentType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">Production &amp; Stock Model</FormLabel>
                  <Select
                    disabled={loading}
                    onValueChange={field.onChange}
                    value={field.value || "Ready to ship"}
                    defaultValue={field.value || "Ready to ship"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select fulfillment type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Ready to ship">Ready to ship (In Stock)</SelectItem>
                      <SelectItem value="Make to order">Make to order (Artisan Weaving)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="deliveryProcess"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">Delivery Timeline Notice</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="e.g. Dispatched in 2-4 business days"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Status Switches */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <FormField
              control={form.control}
              name="isFeatured"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-xl border border-stone-200 p-4 bg-white">
                  <div className="space-y-0.5">
                    <FormLabel className="text-xs font-semibold cursor-pointer">Featured</FormLabel>
                    <FormDescription className="text-[11px] text-muted-foreground">
                      Show in home hero showcase
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isNewArrival"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-xl border border-amber-200/80 p-4 bg-amber-50/40">
                  <div className="space-y-0.5">
                    <FormLabel className="text-xs font-semibold text-amber-950 flex items-center gap-1 cursor-pointer">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-600" />
                      New Arrival
                    </FormLabel>
                    <FormDescription className="text-[11px] text-amber-800/80">
                      Showcase in New Arrivals
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isArchived"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-xl border border-stone-200 p-4 bg-white">
                  <div className="space-y-0.5">
                    <FormLabel className="text-xs font-semibold cursor-pointer">Archived</FormLabel>
                    <FormDescription className="text-[11px] text-muted-foreground">
                      Hide from public storefront
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
