"use client";

import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { ShoppingBag, Tag, HelpCircle, ExternalLink, Plus, Trash2 } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProductFormValues } from "@/schemas/product";

interface ProductMarketplacesSectionProps {
  form: UseFormReturn<ProductFormValues>;
  loading?: boolean;
}

interface FaqItem {
  question: string;
  answer: string;
}

export function ProductMarketplacesSection({
  form,
  loading = false,
}: ProductMarketplacesSectionProps) {
  const tagsValue = form.watch("tags") || "";
  const tagList = tagsValue
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  // Parse or manage FAQ array
  const rawFaq = form.watch("faq");
  let parsedFaqs: FaqItem[] = [];
  try {
    if (typeof rawFaq === "string" && rawFaq.trim().startsWith("[")) {
      parsedFaqs = JSON.parse(rawFaq);
    } else if (Array.isArray(rawFaq)) {
      parsedFaqs = rawFaq;
    }
  } catch {
    parsedFaqs = [];
  }

  const [faqItems, setFaqItems] = useState<FaqItem[]>(parsedFaqs);

  const updateFaqState = (next: FaqItem[]) => {
    setFaqItems(next);
    form.setValue("faq", JSON.stringify(next, null, 2), { shouldDirty: true });
  };

  const handleAddFaq = () => {
    updateFaqState([
      ...faqItems,
      {
        question: "Can this rug be customized in bespoke dimensions?",
        answer: "Yes, our master artisans can weave this design in custom sizes, shapes, or colorways. Contact our design concierge.",
      },
    ]);
  };

  const handleUpdateFaq = (index: number, key: "question" | "answer", val: string) => {
    const next = [...faqItems];
    next[index] = { ...next[index], [key]: val };
    updateFaqState(next);
  };

  const handleRemoveFaq = (index: number) => {
    const next = faqItems.filter((_, i) => i !== index);
    updateFaqState(next);
  };

  return (
    <div className="space-y-6">
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-stone-700" />
            Marketplace Channels, Tags &amp; FAQ Schema
          </CardTitle>
          <CardDescription>
            Multi-channel taxonomy, Google Shopping categorization, and structured FAQ schema data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Tags */}
          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-stone-600" />
                  Product Tags &amp; Filter Keywords
                </FormLabel>
                <FormControl>
                  <Input
                    disabled={loading}
                    placeholder="e.g. wool, traditional, blue, living room, modern vintage"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                {tagList.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-[11px] text-stone-400">Active Tags:</span>
                    {tagList.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
                <FormDescription className="text-xs text-muted-foreground">
                  Comma-separated keywords for catalog faceted search filters and Google Shopping feed attributes.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Structured FAQ Builder */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <FormLabel className="text-sm font-semibold flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-stone-600" />
                  Product FAQ (Rich Snippet Schema)
                </FormLabel>
                <p className="text-xs text-stone-500">
                  Google displays FAQ accordions directly in search results for rich click-through rates.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddFaq}
                className="h-8 text-xs border-stone-300"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add FAQ Item
              </Button>
            </div>

            {faqItems.length === 0 ? (
              <div className="p-5 border border-dashed rounded-lg text-center text-xs text-stone-500 bg-stone-50/50">
                No FAQ items added. Click &quot;Add FAQ Item&quot; to provide answers for customer questions.
              </div>
            ) : (
              <div className="space-y-3">
                {faqItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-stone-600">Question #{idx + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleRemoveFaq(idx)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <Input
                      placeholder="e.g. Is this rug suitable for high foot-traffic living areas?"
                      value={item.question}
                      onChange={(e) => handleUpdateFaq(idx, "question", e.target.value)}
                      className="h-8 text-xs bg-white font-medium"
                    />
                    <Textarea
                      placeholder="e.g. Yes, hand-knotted wool rugs possess exceptional natural fiber resilience..."
                      value={item.answer}
                      onChange={(e) => handleUpdateFaq(idx, "answer", e.target.value)}
                      className="min-h-[60px] text-xs bg-white leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* External Marketplace Storefront Listings */}
          <FormField
            control={form.control}
            name="externalListings"
            render={({ field }) => (
              <FormItem className="space-y-2 pt-2">
                <FormLabel className="text-sm font-semibold flex items-center gap-1.5">
                  <ExternalLink className="w-4 h-4 text-stone-600" />
                  External Marketplace Cross-Listings (JSON)
                </FormLabel>
                <FormControl>
                  <Textarea
                    disabled={loading}
                    placeholder={'[\n  { "platform": "etsy", "url": "https://etsy.com/listing/..." },\n  { "platform": "amazon", "url": "https://amazon.com/dp/..." }\n]'}
                    className="min-h-[85px] text-xs font-mono"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormDescription className="text-xs text-muted-foreground">
                  Link synchronized catalog items with your Etsy, Amazon Handmade, or 1stDibs boutique listings.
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
