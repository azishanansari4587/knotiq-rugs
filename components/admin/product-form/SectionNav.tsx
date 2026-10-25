"use client";

import { useMemo } from "react";
import { CheckCircle2, AlertCircle, CircleDot } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { ProductFormValues } from "@/schemas/product";
import { PRODUCT_FORM_SECTIONS, ProductFormSectionId } from "./types";
import { cn } from "@/lib/utils";

interface SectionNavProps {
  activeSection: ProductFormSectionId;
  onSelectSection: (id: ProductFormSectionId) => void;
  form: UseFormReturn<ProductFormValues>;
}

export function SectionNav({
  activeSection,
  onSelectSection,
  form,
}: SectionNavProps) {
  const values = form.watch();

  const completeness = useMemo(() => {
    // 1. Basics
    const hasName = Boolean(values.name?.trim());
    const hasCategory = Boolean(values.categoryId);
    const hasPrice = Number(values.basePrice) > 0;
    const hasShapes = Array.isArray(values.availableShapes) && values.availableShapes.length > 0;
    const basicsDone = hasName && hasCategory && hasPrice && hasShapes;

    // 2. Media
    const groups = values.variantGroups || [];
    let imageCount = 0;
    let missingAltCount = 0;
    groups.forEach((g) => {
      if (Array.isArray(g.images)) {
        g.images.forEach((img) => {
          imageCount++;
          if (typeof img === "object" && img !== null) {
            if (!img.altText || !img.altText.trim()) missingAltCount++;
          } else if (typeof img === "string") {
            // String without explicit altText is considered missing alt
            missingAltCount++;
          }
        });
      }
    });
    const mediaDone = imageCount > 0 && missingAltCount === 0;

    // 3. Specifications
    const hasMaterial = Boolean(values.material?.trim());
    const hasConstruction = Boolean(values.construction?.trim());
    const hasPile = Boolean(values.pileHeight?.trim());
    const hasBacking = Boolean(values.backing?.trim());
    const specsDone = hasMaterial && hasConstruction && hasPile && hasBacking;

    // 4. Pricing & Variants
    const hasVariants =
      groups.length > 0 &&
      groups.every(
        (g) =>
          Boolean(g.color?.trim()) &&
          Array.isArray(g.variants) &&
          g.variants.length > 0 &&
          g.variants.every((v) => Boolean(v.size?.trim()) && Number(v.price) > 0)
      );
    const pricingDone = hasVariants;

    // 5. Content
    const hasDesc = Boolean(values.description?.trim());
    const hasCare = Boolean(values.careInstructions?.trim());
    const hasReturns = Boolean(values.shippingReturns?.trim());
    const contentDone = hasDesc && (hasCare || hasReturns);

    // 6. SEO
    const hasMetaTitle = Boolean(values.metaTitle?.trim());
    const hasMetaDesc = Boolean(values.metaDesc?.trim());
    const seoDone = hasMetaTitle && hasMetaDesc;

    // 7. Marketplaces
    const hasTags = Boolean(values.tags?.trim());
    const marketplacesDone = hasTags;

    return {
      basics: basicsDone,
      media: mediaDone,
      specifications: specsDone,
      pricing: pricingDone,
      content: contentDone,
      seo: seoDone,
      marketplaces: marketplacesDone,
    };
  }, [values]);

  const totalSections = PRODUCT_FORM_SECTIONS.length;
  const completedCount = Object.values(completeness).filter(Boolean).length;
  const overallPercentage = Math.round((completedCount / totalSections) * 100);

  return (
    <div className="w-full space-y-3">
      {/* Top Progress Overview */}
      <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400 px-1">
        <span className="font-medium">Form Completeness</span>
        <span className="font-semibold text-stone-900 dark:text-stone-100">
          {completedCount} of {totalSections} sections ({overallPercentage}%)
        </span>
      </div>
      <div className="w-full h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
          style={{ width: `${overallPercentage}%` }}
        />
      </div>

      {/* Tabs navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-stone-200 dark:border-stone-800">
        {PRODUCT_FORM_SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          const isDone = completeness[sec.id];

          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              className={cn(
                "group flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border",
                isActive
                  ? "bg-stone-900 text-white border-stone-900 dark:bg-white dark:text-stone-900 dark:border-white shadow-2xs"
                  : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-800 dark:hover:bg-stone-800"
              )}
            >
              {isDone ? (
                <CheckCircle2
                  className={cn(
                    "w-3.5 h-3.5 shrink-0",
                    isActive ? "text-emerald-400 dark:text-emerald-600" : "text-emerald-600"
                  )}
                />
              ) : (
                <CircleDot
                  className={cn(
                    "w-3.5 h-3.5 shrink-0",
                    isActive ? "text-stone-400" : "text-stone-300 dark:text-stone-600"
                  )}
                />
              )}
              <span>{sec.label}</span>
              {isDone ? (
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.2 rounded-full font-semibold",
                    isActive
                      ? "bg-white/20 text-white dark:bg-black/10 dark:text-stone-900"
                      : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  )}
                >
                  ✓
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
