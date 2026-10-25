"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, Info, CheckCircle2 } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { ProductFormValues } from "@/schemas/product";
import { ProductImageItem } from "./types";

interface DataQualityWarningsProps {
  form: UseFormReturn<ProductFormValues>;
}

interface WarningItem {
  id: string;
  title: string;
  description: string;
  severity: "warning" | "info";
  recommendation?: string;
}

const FIBER_NAMES = [
  { keyword: "hemp", display: "Hemp" },
  { keyword: "jute", display: "Jute" },
  { keyword: "wool", display: "Wool" },
  { keyword: "silk", display: "Silk" },
  { keyword: "cotton", display: "Cotton" },
  { keyword: "viscose", display: "Viscose" },
  { keyword: "bamboo", display: "Bamboo Silk" },
  { keyword: "linen", display: "Linen" },
  { keyword: "chenille", display: "Chenille" },
];

export function DataQualityWarnings({ form }: DataQualityWarningsProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Watch form fields needed for data quality rules
  const name = form.watch("name") || "";
  const material = form.watch("material") || "";
  const variantGroups = form.watch("variantGroups") || [];

  const warnings = useMemo(() => {
    const list: WarningItem[] = [];

    // 1. Name vs Material Mismatch
    const lowerName = name.toLowerCase();
    const lowerMaterial = material.toLowerCase();

    FIBER_NAMES.forEach(({ keyword, display }) => {
      if (lowerName.includes(keyword) && lowerMaterial && !lowerMaterial.includes(keyword)) {
        list.push({
          id: `fiber-mismatch-${keyword}`,
          title: `Name & Material Mismatch ("${display}")`,
          description: `Product title explicitly mentions "${display}", but the material specification is "${material}". Customers expecting ${display} may return or open disputes.`,
          severity: "warning",
          recommendation: `Align the material specification with "${display}" or adjust the product title.`,
        });
      }
    });

    // 2. Missing Room-Scene Image
    const allImages: any[] = [];
    variantGroups.forEach((group) => {
      if (Array.isArray(group.images)) {
        allImages.push(...group.images);
      }
    });

    const hasRoomScene = allImages.some((img) => {
      if (typeof img === "object" && img !== null) {
        return img.type === "room scene";
      }
      return false;
    });

    if (allImages.length > 0 && !hasRoomScene) {
      list.push({
        id: "missing-room-scene",
        title: "Missing Room-Scene In-Situ Image",
        description: "None of the uploaded images are tagged as a 'Room Scene'. Showing rugs styled in real living or dining spaces increases customer confidence and conversion by ~38%.",
        severity: "warning",
        recommendation: "Tag at least one photo as 'In-Situ Room Scene' in the Media section.",
      });
    }

    // 3. Sample Size Used as Main Size
    const firstGroup = variantGroups[0];
    const firstVariant = firstGroup?.variants?.[0];
    const firstSize = (firstVariant?.size || "").trim().toLowerCase();

    if (
      firstSize &&
      (firstSize.includes("sample") ||
        firstSize.includes("swatch") ||
        firstSize === "1x1" ||
        firstSize === "1 x 1" ||
        firstSize === "1x1.5" ||
        firstSize === "1'x1'")
    ) {
      list.push({
        id: "sample-main-size",
        title: "Sample Size Listed as Primary / First Size",
        description: `The first variant size is "${firstVariant?.size}". Search engines and storefront cards display the first size as the hero product option, which makes buyers think the rug is a 1x1 swatch instead of a full area rug.`,
        severity: "warning",
        recommendation: "Reorder sizes so a popular standard size (e.g. 5x8 ft or 8x10 ft) is listed first.",
      });
    }

    // 4. Inconsistent Units
    const allSizes: string[] = [];
    variantGroups.forEach((g) => {
      g.variants?.forEach((v) => {
        if (v.size) allSizes.push(v.size);
      });
    });

    if (allSizes.length > 1) {
      const hasImperial = allSizes.some((s) => /('|ft|feet|in|\")/i.test(s));
      const hasMetric = allSizes.some((s) => /(cm|meter|m\b)/i.test(s));

      if (hasImperial && hasMetric) {
        list.push({
          id: "inconsistent-units",
          title: "Inconsistent Measurement Units Across Sizes",
          description: "Variants mix imperial units (feet/inches) with metric units (cm/meters). Consistent unit formatting prevents buyer confusion in checkout.",
          severity: "warning",
          recommendation: "Standardize on either feet (e.g. 8x10 ft) or centimeters across all variants.",
        });
      }
    }

    return list;
  }, [name, material, variantGroups]);

  if (warnings.length === 0) {
    return (
      <div className="flex items-center justify-between p-3 rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-900 text-xs">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">Data Quality Verification Passed:</span>
          <span className="text-emerald-700">All automated consistency checks (materials, imagery, sizing units) look great.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50/90 dark:border-amber-800/80 dark:bg-amber-950/30 overflow-hidden shadow-2xs transition-all">
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-amber-100/50 dark:hover:bg-amber-900/40 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="text-sm font-semibold text-amber-950 dark:text-amber-200">
            Data Quality Advisories ({warnings.length} non-blocking {warnings.length === 1 ? "issue" : "issues"})
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-amber-800 dark:text-amber-300">
          <span>{isExpanded ? "Collapse" : "Review Details"}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-1 space-y-3 divide-y divide-amber-200/60 dark:divide-amber-800/60 text-xs">
          {warnings.map((w) => (
            <div key={w.id} className="pt-3 first:pt-1 space-y-1">
              <div className="font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                {w.title}
              </div>
              <p className="text-amber-800/90 dark:text-amber-300/90 leading-relaxed pl-3">
                {w.description}
              </p>
              {w.recommendation && (
                <div className="text-amber-950 dark:text-amber-100 font-medium pl-3 pt-0.5 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Recommendation: {w.recommendation}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
