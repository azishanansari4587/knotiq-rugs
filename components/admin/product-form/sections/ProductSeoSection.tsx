"use client";

import { UseFormReturn } from "react-hook-form";
import { Globe, Search, AlertCircle, AlertTriangle, ShieldCheck, ArrowRight } from "lucide-react";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProductFormValues } from "@/schemas/product";
import { cn } from "@/lib/utils";

interface ProductSeoSectionProps {
  form: UseFormReturn<ProductFormValues>;
  initialData?: any;
  loading?: boolean;
}

export function ProductSeoSection({
  form,
  initialData,
  loading = false,
}: ProductSeoSectionProps) {
  const metaTitle = form.watch("metaTitle") || "";
  const metaDesc = form.watch("metaDesc") || "";
  const productName = form.watch("name") || "";
  const productMaterial = form.watch("material") || "Wool";
  const productConstruction = form.watch("construction") || "Hand-Knotted";
  const productDescription = form.watch("description") || "";

  const slug = (productName || "product-slug")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const initialSlug = initialData?.slug || "";
  const isSlugModified = Boolean(initialData && initialSlug && slug && initialSlug !== slug);

  // Generate suggested values
  const defaultPreviewTitle =
    metaTitle.trim() ||
    (productName
      ? `${productName} | ${productConstruction} ${productMaterial} Rug | Knotiq Rugs`
      : "Luxury Handcrafted Rug | Knotiq Rugs");

  const defaultPreviewDesc =
    metaDesc.trim() ||
    (productDescription
      ? `${productDescription.slice(0, 130)}... Handcrafted in Bhadohi, India. Express worldwide delivery (DAP).`
      : "Handcrafted artisan rug made with pure hand-spun yarns in Bhadohi, India. Custom sizes and fast worldwide delivery.");

  const titleLength = metaTitle.length;
  const descLength = metaDesc.length;

  return (
    <div className="space-y-6">
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <Globe className="w-5 h-5 text-stone-700" />
            Search Engine Optimization (SEO) &amp; URL Lifecycle
          </CardTitle>
          <CardDescription>
            Configure meta tags, monitor character counts, preview Google SERP rendering, and manage 301 redirects.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Live Google Search Preview */}
          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-600 uppercase tracking-wider flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-stone-500" />
                Live Google Search Snippet Preview
              </span>
              <span className="text-[11px] text-stone-400">Desktop &amp; Mobile Rendering</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-2xs space-y-1 font-sans">
              {/* URL Breadcrumb */}
              <div className="flex items-center gap-2 text-xs text-stone-600 truncate">
                <span className="w-4 h-4 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center text-[10px] font-bold text-stone-700">
                  K
                </span>
                <span className="text-stone-800 font-medium">Knotiq Rugs</span>
                <span className="text-stone-400">›</span>
                <span className="text-emerald-800 font-mono truncate">
                  https://www.knotiqrugs.com/product/{slug}
                </span>
              </div>

              {/* Title Link */}
              <div className="text-base text-blue-800 hover:underline cursor-pointer font-medium truncate pt-0.5">
                {defaultPreviewTitle}
              </div>

              {/* Snippet Description */}
              <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                {defaultPreviewDesc}
              </p>
            </div>
          </div>

          {/* 301 Redirect Advisory when Slug is altered on a live item */}
          {isSlugModified && (
            <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/90 text-amber-950 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-semibold">
                    Live URL Slug Change Detected (301 Permanent Redirect)
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Changing the product name changes the URL from <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded font-semibold">/product/{initialSlug}</code> to <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded font-semibold">/product/{slug}</code>.
                    Existing Google search rankings, Pinterest pins, and customer bookmarks will be automatically forwarded using an HTTP 301 permanent redirect.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 pl-7 text-xs">
                <div className="flex items-center gap-1.5 font-mono bg-white px-3 py-1.5 rounded-lg border border-amber-200 text-stone-700">
                  <span>/product/{initialSlug}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                  <span className="font-semibold text-stone-900">/product/{slug}</span>
                </div>
                <span className="text-emerald-700 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  301 Auto-Redirection Active
                </span>
              </div>
            </div>
          )}

          {/* Meta Title Field with Live Counter */}
          <FormField
            control={form.control}
            name="metaTitle"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel className="text-sm font-semibold">SEO Meta Title</FormLabel>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-xs font-mono font-medium px-2 py-0.5 rounded",
                        titleLength === 0
                          ? "text-stone-400 bg-stone-100"
                          : titleLength <= 60
                          ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                          : "text-amber-700 bg-amber-50 border border-amber-200"
                      )}
                    >
                      {titleLength} / 60 characters
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[11px] text-stone-500 hover:text-stone-900"
                      onClick={() =>
                        field.onChange(
                          productName
                            ? `${productName} | ${productConstruction} ${productMaterial} Rug | Knotiq Rugs`
                            : ""
                        )
                      }
                    >
                      Generate Title
                    </Button>
                  </div>
                </div>
                <FormControl>
                  <Input
                    disabled={loading}
                    placeholder="e.g. Royal Mirage | Hand-Knotted Wool Rug | Knotiq Rugs"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                {titleLength > 60 && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Meta title exceeds 60 characters. Search engines will truncate the excess text with an ellipsis (&hellip;).
                    </span>
                  </div>
                )}
                <FormDescription className="text-xs text-muted-foreground">
                  Optimal length: 50–60 characters. Keep the primary keyword and brand name visible.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Meta Description Field with Live Counter */}
          <FormField
            control={form.control}
            name="metaDesc"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel className="text-sm font-semibold">SEO Meta Description</FormLabel>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-xs font-mono font-medium px-2 py-0.5 rounded",
                        descLength === 0
                          ? "text-stone-400 bg-stone-100"
                          : descLength <= 155
                          ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                          : "text-amber-700 bg-amber-50 border border-amber-200"
                      )}
                    >
                      {descLength} / 155 characters
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[11px] text-stone-500 hover:text-stone-900"
                      onClick={() =>
                        field.onChange(
                          productDescription
                            ? `${productDescription.slice(0, 120)}... Handcrafted in Bhadohi, India. Express worldwide delivery (DAP).`
                            : ""
                        )
                      }
                    >
                      Generate Description
                    </Button>
                  </div>
                </div>
                <FormControl>
                  <Textarea
                    disabled={loading}
                    placeholder="Enter a compelling 140-155 character summary for search engine result snippets..."
                    className="min-h-[85px] text-xs leading-relaxed"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                {descLength > 155 && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Meta description exceeds 155 characters and may be shortened in mobile search results.
                    </span>
                  </div>
                )}
                <FormDescription className="text-xs text-muted-foreground">
                  Optimal length: 120–155 characters. Include rug materials, craftsmanship origin, and delivery guarantee.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Canonical URL */}
          <FormField
            control={form.control}
            name="canonicalUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold">Canonical URL Override (Optional)</FormLabel>
                <FormControl>
                  <Input
                    disabled={loading}
                    placeholder="https://www.knotiqrugs.com/product/custom-canonical-slug"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormDescription className="text-xs text-muted-foreground">
                  Leave blank to automatically use this product&apos;s standard URL as canonical.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Noindex Switch */}
          <FormField
            control={form.control}
            name="noindex"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-xl border border-stone-200 p-4 bg-stone-50/50">
                <div className="space-y-0.5">
                  <FormLabel className="text-xs font-semibold cursor-pointer">
                    Prevent Search Indexing (noindex)
                  </FormLabel>
                  <p className="text-[11px] text-muted-foreground">
                    Instructs Google, Bing, and other search engines to exclude this specific product from search indexes.
                  </p>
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
        </CardContent>
      </Card>
    </div>
  );
}
