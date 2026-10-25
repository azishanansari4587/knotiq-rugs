"use client";

import { UseFormReturn } from "react-hook-form";
import { BookOpen, Sparkles, ShieldCheck, Truck } from "lucide-react";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProductFormValues } from "@/schemas/product";

interface ProductContentSectionProps {
  form: UseFormReturn<ProductFormValues>;
  loading?: boolean;
}

const CARE_PRESETS = {
  wool: `• Vacuum regularly without a beater bar on low suction to preserve pile.
• Professional dry cleaning recommended annually or for difficult stains.
• Blot liquid spills immediately using an un-dyed, clean absorbent cloth. Never rub.
• Rotate rug 180 degrees every 6 months to ensure even foot-traffic wear.
• Use a premium dual-surface rug pad underneath to prevent slipping and extend lifespan.`,
  silk: `• Gentle hand-vacuuming with upholstery attachment only.
• Strictly dry clean by professional luxury oriental rug specialists.
• Never apply water, spot cleaners, or detergents directly to delicate silk fibers.
• Avoid placement in high-moisture areas or direct harsh sunlight to protect lustrous sheen.`,
  jute: `• Shake out or vacuum with brushless attachment to remove dry dust and dirt.
• Keep away from excessive moisture; jute is a natural plant fiber sensitive to water stains.
• Spot clean immediately with a damp (not soaking) cloth and mild soapy water, then air dry rapidly.
• Clip loose sprouted fiber ends with scissors; never pull sprouts from the weave.`,
};

const SHIPPING_PRESETS = {
  domestic: `• Complimentary insured express shipping on all domestic deliveries across India.
• In-stock rugs dispatch within 2-4 business days via Blue Dart / Delhivery Express.
• 7-day white-glove inspection window with hassle-free returns for unused standard rugs.
• Custom bespoke sizes are individually made-to-order and cannot be cancelled once weaving begins.`,
  international: `• Worldwide insured courier delivery via DHL Express / FedEx Priority (5-9 business days).
• Complete tracking provided from our Bhadohi master weaving studio to your doorstep.
• Import duties and customs clearance assistance included for North America and UAE destinations.`,
};

export function ProductContentSection({
  form,
  loading = false,
}: ProductContentSectionProps) {
  const descriptionValue = form.watch("description") || "";

  return (
    <div className="space-y-6">
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-stone-700" />
            Editorial Storytelling &amp; Customer Policies
          </CardTitle>
          <CardDescription>
            Crafted product story, specialized fiber care guidelines, and fulfillment guarantees.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Main Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel className="text-sm font-semibold">
                    Product Story &amp; Description <span className="text-red-500">*</span>
                  </FormLabel>
                  <span className="text-xs text-stone-500 font-mono">
                    {descriptionValue.length} characters
                  </span>
                </div>
                <FormControl>
                  <Textarea
                    disabled={loading}
                    placeholder="Describe the aesthetic inspiration, color harmony, motif symbolism, and feel underfoot..."
                    className="min-h-[140px] text-sm leading-relaxed"
                    {...field}
                  />
                </FormControl>
                <FormDescription className="text-xs text-muted-foreground">
                  Featured prominently on the product page hero and in rich search engine results.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Care & Maintenance */}
          <FormField
            control={form.control}
            name="careInstructions"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <FormLabel className="text-sm font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Care &amp; Cleaning Guidelines
                  </FormLabel>
                  {/* Preset Buttons */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] text-stone-500 font-medium">Quick Template:</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2"
                      onClick={() => field.onChange(CARE_PRESETS.wool)}
                    >
                      <Sparkles className="w-3 h-3 mr-1 text-amber-600" />
                      Wool Care
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2"
                      onClick={() => field.onChange(CARE_PRESETS.silk)}
                    >
                      Silk Care
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2"
                      onClick={() => field.onChange(CARE_PRESETS.jute)}
                    >
                      Jute Care
                    </Button>
                  </div>
                </div>
                <FormControl>
                  <Textarea
                    disabled={loading}
                    placeholder="Detailed cleaning, vacuuming, and spill recovery instructions..."
                    className="min-h-[110px] text-xs font-mono leading-relaxed"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormDescription className="text-xs text-muted-foreground">
                  Custom instructions for this specific weave. If left blank, storewide defaults will be used.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Shipping & Returns */}
          <FormField
            control={form.control}
            name="shippingReturns"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <FormLabel className="text-sm font-semibold flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-blue-600" />
                    Shipping &amp; Return Terms
                  </FormLabel>
                  {/* Preset Buttons */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-stone-500 font-medium">Quick Template:</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2"
                      onClick={() => field.onChange(SHIPPING_PRESETS.domestic)}
                    >
                      Domestic Express
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2"
                      onClick={() => field.onChange(SHIPPING_PRESETS.international)}
                    >
                      International Export
                    </Button>
                  </div>
                </div>
                <FormControl>
                  <Textarea
                    disabled={loading}
                    placeholder="Timelines, packaging assurances, and return policy details..."
                    className="min-h-[110px] text-xs font-mono leading-relaxed"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormDescription className="text-xs text-muted-foreground">
                  Shown in the Shipping &amp; Returns accordion on the product detail page.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
