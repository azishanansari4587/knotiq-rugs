"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Ruler, Check, ArrowRight, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ALL_SHAPES,
  Shape,
  SelectedRugSize,
  getDbSizesForShape,
  normalizeAvailableShapes,
  formatRugSizeDescription,
  findStandardVariant,
  resolveEffectivePrice,
} from "@/lib/rug-sizes";
import { Button } from "@/components/ui/button";
import { SafePrice } from "@/components/ui/SafePrice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/lib/i18n/context";

const SHAPE_ARABIC_NAMES: Record<string, string> = {
  "Rectangular": "مستطيل",
  "Round": "دائري",
  "Runner": "مداد (ممرات)",
  "Square": "مربع",
  "Oval": "بيضاوي",
};

interface RugSizeSelectorProps {
  productId: string;
  productName: string;
  availableShapes?: unknown;
  selectedSize: SelectedRugSize | null;
  onSizeSelect: (size: SelectedRugSize | null) => void;
  basePrice?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  variants?: any[];
  selectedColor?: string | null;
  isPriceVisible?: boolean;
  className?: string;
}

export default function RugSizeSelector({
  productId,
  productName,
  availableShapes: rawAvailableShapes,
  selectedSize,
  onSizeSelect,
  basePrice,
  variants: productVariants = [],
  selectedColor = null,
  isPriceVisible = true,
  className,
}: RugSizeSelectorProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const componentId = useId();

  // Shapes enabled by admin for this product
  const adminShapes: Shape[] = normalizeAvailableShapes(rawAvailableShapes);

  // URL search params reading for restoration
  const urlShapeParam = searchParams.get("shape");
  const urlSizeParam = searchParams.get("size");
  const urlUnitParam = searchParams.get("unit");
  const urlWidthParam = searchParams.get("w") || searchParams.get("width");
  const urlLengthParam = searchParams.get("l") || searchParams.get("length");

  // Sizes come only from this product's DB variants (for the selected color)
  const sizesFor = (shape: Shape) => getDbSizesForShape(productVariants, shape, selectedColor);

  // Tabs = admin-enabled shapes + any shape that has DB sizes, so a saved DB size is never hidden
  const shapes: Shape[] = ALL_SHAPES.filter((s) => adminShapes.includes(s) || sizesFor(s).length > 0);

  // Determine initial active shape (from URL if valid, else a shape that has DB sizes, preferring Rectangle)
  const getInitialShape = (): Shape => {
    const withSizes = shapes.filter((s) => sizesFor(s).length > 0);
    const pool = withSizes.length > 0 ? withSizes : shapes;
    // URL shape is honoured only if it actually has DB sizes (stale ?shape=Round must not hide everything)
    if (urlShapeParam && pool.includes(urlShapeParam as Shape)) {
      return urlShapeParam as Shape;
    }
    if (pool.includes("Rectangle")) {
      return "Rectangle";
    }
    return pool[0] || "Rectangle";
  };

  const [activeShape, setActiveShape] = useState<Shape>(getInitialShape());

  // Custom size form state
  const [customUnit, setCustomUnit] = useState<"ft" | "cm">(
    urlUnitParam === "cm" ? "cm" : "ft"
  );
  const [customWidth, setCustomWidth] = useState<string>(urlWidthParam || "");
  const [customLength, setCustomLength] = useState<string>(urlLengthParam || "");
  const [customError, setCustomError] = useState<string | null>(null);

  // Keyboard navigation focus ref array
  const radioItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Current sizes for the selected shape (DB only)
  const variants = sizesFor(activeShape);

  // TEMP-DEBUG: remove once the size dropdown is confirmed working
  if (process.env.NODE_ENV !== "production") {
    console.log("[RugSizeSelector]", JSON.stringify({
      activeShape,
      selectedColor,
      adminShapes,
      tabs: shapes,
      rows: productVariants.map((v) => [v.color, v.shape, v.size]),
      shown: variants.map((v) => v.size_ft),
    }));
  }

  // Restore selection from URL on initial mount
  useEffect(() => {
    if (urlSizeParam) {
      if (urlSizeParam === "custom") {
        const w = parseFloat(urlWidthParam || "");
        const l = activeShape === "Round" ? w : parseFloat(urlLengthParam || "");
        const unit = urlUnitParam === "cm" ? "cm" : "ft";
        const max = unit === "ft" ? 30 : 900;
        if (!isNaN(w) && w > 0 && w <= max && !isNaN(l) && l > 0 && l <= max) {
          onSizeSelect({
            isCustom: true,
            shape: activeShape,
            custom: {
              width: w,
              length: l,
              unit,
            },
          });
        }
      } else {
        // Try to match standard variant (e.g. "5x8" or "5 x 8")
        const matched = variants.find(
          (v) =>
            v.size_ft.replace(/\s+/g, "") === urlSizeParam.replace(/\s+/g, "") ||
            v.size_ft === urlSizeParam
        );
        if (matched) {
          onSizeSelect({
            isCustom: false,
            shape: activeShape,
            size_ft: matched.size_ft,
            size_cm: matched.size_cm,
          });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update URL helper without full page reload or scroll
  const updateUrl = (shape: Shape, sizeVal: string | null, customParams?: { w: number; l: number; unit: string }) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("shape", shape);
    if (!sizeVal) {
      url.searchParams.delete("size");
      url.searchParams.delete("w");
      url.searchParams.delete("l");
      url.searchParams.delete("unit");
    } else if (sizeVal === "custom" && customParams) {
      url.searchParams.set("size", "custom");
      url.searchParams.set("w", String(customParams.w));
      url.searchParams.set("l", String(customParams.l));
      url.searchParams.set("unit", customParams.unit);
    } else {
      url.searchParams.set("size", sizeVal.replace(/\s+/g, ""));
      url.searchParams.delete("w");
      url.searchParams.delete("l");
      url.searchParams.delete("unit");
    }
    window.history.replaceState({}, "", url.toString());
  };

  // Handle shape change
  const handleShapeChange = (shape: Shape) => {
    setActiveShape(shape);
    // When shape changes, reset size selection unless already on that shape
    if (selectedSize && selectedSize.shape !== shape) {
      onSizeSelect(null);
      updateUrl(shape, null);
    } else {
      updateUrl(shape, selectedSize ? (selectedSize.isCustom ? "custom" : selectedSize.size_ft) : null);
    }
  };

  // Handle standard variant selection
  const handleSelectStandardVariant = (v: { size_ft: string; size_cm: string }) => {
    const newSel: SelectedRugSize = {
      isCustom: false,
      shape: activeShape,
      size_ft: v.size_ft,
      size_cm: v.size_cm,
    };
    onSizeSelect(newSel);
    updateUrl(activeShape, v.size_ft);
  };

  // Validate custom measurements
  const validateCustomDimensions = (
    wStr: string,
    lStr: string,
    unit: "ft" | "cm",
    shape: Shape
  ): { valid: boolean; error?: string; width?: number; length?: number } => {
    const isRound = shape === "Round";
    const wNum = parseFloat(wStr);
    const lNum = isRound ? wNum : parseFloat(lStr);

    const max = unit === "ft" ? 30 : 900;

    if (isNaN(wNum) || wNum <= 0) {
      return { valid: false, error: isRound ? "Please enter a positive diameter." : "Please enter a positive width." };
    }
    if (!isRound && (isNaN(lNum) || lNum <= 0)) {
      return { valid: false, error: "Please enter a positive length." };
    }
    if (wNum > max) {
      return { valid: false, error: `Maximum measurement is ${max} ${unit}.` };
    }
    if (!isRound && lNum > max) {
      return { valid: false, error: `Maximum measurement is ${max} ${unit}.` };
    }

    return { valid: true, width: wNum, length: lNum };
  };

  // Handle select custom size row
  const handleSelectCustomRow = () => {
    const validation = validateCustomDimensions(customWidth, customLength, customUnit, activeShape);
    if (validation.valid && validation.width && validation.length) {
      setCustomError(null);
      onSizeSelect({
        isCustom: true,
        shape: activeShape,
        custom: {
          width: validation.width,
          length: validation.length,
          unit: customUnit,
        },
      });
      updateUrl(activeShape, "custom", {
        w: validation.width,
        l: validation.length,
        unit: customUnit,
      });
    } else {
      // Mark as custom selection state even before valid values so inputs show
      onSizeSelect({
        isCustom: true,
        shape: activeShape,
        custom: {
          width: 0,
          length: 0,
          unit: customUnit,
        },
      });
      if (customWidth || customLength) {
        setCustomError(validation.error || null);
      }
    }
  };

  // Live input changes for custom size
  const handleCustomInputChange = (w: string, l: string, u: "ft" | "cm") => {
    setCustomWidth(w);
    setCustomLength(l);
    setCustomUnit(u);

    const validation = validateCustomDimensions(w, l, u, activeShape);
    if (validation.valid && validation.width && validation.length) {
      setCustomError(null);
      onSizeSelect({
        isCustom: true,
        shape: activeShape,
        custom: {
          width: validation.width,
          length: validation.length,
          unit: u,
        },
      });
      updateUrl(activeShape, "custom", {
        w: validation.width,
        l: validation.length,
        unit: u,
      });
    } else {
      setCustomError(w || l ? validation.error || null : null);
      onSizeSelect({
        isCustom: true,
        shape: activeShape,
        custom: {
          width: 0,
          length: 0,
          unit: u,
        },
      });
    }
  };

  // Build the target URL for /customize-inquiry
  const buildCustomizeInquiryUrl = () => {
    const params = new URLSearchParams();
    params.set("productId", productId);
    params.set("productName", productName);
    params.set("shape", activeShape);
    params.set("dimensionType", "custom");

    const isRound = activeShape === "Round";
    const wVal = customWidth.trim() || (selectedSize?.isCustom && selectedSize.custom.width ? String(selectedSize.custom.width) : "");
    const lVal = isRound ? wVal : customLength.trim() || (selectedSize?.isCustom && selectedSize.custom.length ? String(selectedSize.custom.length) : "");

    if (wVal) params.set("width", wVal);
    if (lVal) params.set("length", lVal);
    params.set("unit", customUnit);

    return `/customize-inquiry?${params.toString()}`;
  };

  // Keyboard navigation for role="radiogroup"
  const totalItems = variants.length + 1; // standard rows + 1 custom row

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const nextIndex = (index + 1) % totalItems;
      radioItemRefs.current[nextIndex]?.focus();
      triggerSelectByIndex(nextIndex);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const prevIndex = (index - 1 + totalItems) % totalItems;
      radioItemRefs.current[prevIndex]?.focus();
      triggerSelectByIndex(prevIndex);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      triggerSelectByIndex(index);
    }
  };

  const triggerSelectByIndex = (index: number) => {
    if (index < variants.length) {
      handleSelectStandardVariant(variants[index]);
    } else {
      handleSelectCustomRow();
    }
  };

  const isCustomSelected = Boolean(selectedSize?.isCustom && selectedSize.shape === activeShape);

  const showPriceCol = isPriceVisible !== false && typeof basePrice === "number" && basePrice > 0;
  const customPrice = showPriceCol && isCustomSelected && selectedSize?.isCustom && selectedSize.custom.width && selectedSize.custom.length
    ? resolveEffectivePrice({
      basePrice: basePrice || 0,
      variants: productVariants,
      color: selectedColor || null,
      selectedSize,
      availableShapes: rawAvailableShapes,
    }).price
    : null;

  return (
    <div className={cn("flex flex-col space-y-4", className)}>
      {/* 3. Shape Chips / Segmented Control */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-semibold text-stone-900 tracking-tight">
            {isAr ? "اختر الشكل" : "Select Shape"}
          </label>
          <span className="text-xs text-stone-500 font-medium">
            {isAr ? "المقاييس المعتمدة" : "Atelier Standards"}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Rug shapes"
          className="inline-flex w-full p-1 bg-stone-100 rounded-xl border border-stone-200"
        >
          {shapes.map((shape) => {
            const isActive = activeShape === shape;
            return (
              <button
                key={shape}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleShapeChange(shape)}
                className={cn(
                  "flex-1 py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all text-center cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900",
                  isActive
                    ? "bg-white text-stone-900 font-semibold shadow-xs border border-stone-200/80"
                    : "text-stone-600 hover:text-stone-900 hover:bg-white/50"
                )}
              >
                {isAr ? (SHAPE_ARABIC_NAMES[shape] || shape) : shape}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Dropdown Selector: ft | cm | Price */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-1">
          <label id={`${componentId}-sizes-label`} className="text-sm font-semibold text-stone-900 tracking-tight">
            {isAr ? "اختر المقاس" : "Select Size"}
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-amber-900 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {isAr ? "مقاسات وأشكال مخصصة عند الطلب" : "Custom sizes and shapes on request"}
            </span>
            {selectedSize && (
              <span className="text-xs text-stone-500 font-medium hidden md:inline">
                {formatRugSizeDescription({
                  shape: selectedSize.shape,
                  size_ft: !selectedSize.isCustom ? selectedSize.size_ft : undefined,
                  size_cm: !selectedSize.isCustom ? selectedSize.size_cm : undefined,
                  custom: selectedSize.isCustom ? selectedSize.custom : undefined,
                })}
              </span>
            )}
          </div>
        </div>

        <Select
          value={
            selectedSize
              ? selectedSize.isCustom
                ? "custom"
                : selectedSize.size_ft
              : ""
          }
          onValueChange={(val) => {
            if (val === "custom") {
              handleSelectCustomRow();
            } else {
              const matched = variants.find((v) => v.size_ft === val);
              if (matched) {
                handleSelectStandardVariant(matched);
              }
            }
          }}
        >
          <SelectTrigger className="w-full h-12 bg-white border border-stone-300 hover:border-stone-400 rounded-xl px-3.5 text-stone-900 shadow-2xs font-medium focus:ring-2 focus:ring-stone-900 focus:outline-none transition-all">
            <SelectValue placeholder={isAr ? "اختر المقاس المناسب (مثال: 5 × 8 قدم / 150 × 240 سم)..." : "Choose a size (e.g. 5 x 8 ft / 150 x 240 cm)..."}>
              {selectedSize ? (
                selectedSize.isCustom ? (
                  <span className="flex items-center gap-2 text-stone-900 font-medium">
                    <span className="text-amber-800 font-semibold">Custom Size:</span>{" "}
                    {selectedSize.custom.width} × {selectedSize.custom.length} {selectedSize.custom.unit}
                  </span>
                ) : (
                  <span className="flex items-center justify-between w-full pr-2 text-stone-900">
                    <span className="font-semibold">{selectedSize.size_ft} ft</span>
                    <span className="text-stone-500 font-normal text-xs sm:text-sm">
                      {selectedSize.size_cm} cm
                    </span>
                  </span>
                )
              ) : undefined}
            </SelectValue>
          </SelectTrigger>

          <SelectContent className="max-h-80 bg-white border border-stone-200 rounded-xl shadow-2xl overflow-y-auto">
            {/* Header inside dropdown */}
            <div className="grid grid-cols-3 gap-2 px-3 py-2 bg-stone-100/90 border-b border-stone-200 text-[10px] sm:text-[11px] font-bold text-stone-600 uppercase tracking-wider select-none">
              <span className="pl-6">FT</span>
              <span className="text-center">CM</span>
              <span className="text-right pr-2">{showPriceCol ? "PRICE" : "SHAPE"}</span>
            </div>

            {variants.length === 0 && (
              <div className="px-3 py-3 text-xs text-stone-500">
                {isAr
                  ? "لا توجد مقاسات قياسية لهذا الشكل. اختر مقاسًا مخصصًا."
                  : "No standard sizes listed for this shape. Choose a custom size below."}
              </div>
            )}

            {/* Standard Sizes */}
            {variants.map((v) => {
              const rowPrice = showPriceCol
                ? resolveEffectivePrice({
                  basePrice: basePrice || 0,
                  variants: productVariants,
                  color: selectedColor || null,
                  selectedSize: {
                    isCustom: false,
                    shape: activeShape,
                    size_ft: v.size_ft,
                    size_cm: v.size_cm,
                  },
                  availableShapes: rawAvailableShapes,
                }).price
                : null;

              return (
                <SelectItem
                  key={v.size_ft}
                  value={v.size_ft}
                  className="py-2.5 px-3 cursor-pointer text-xs sm:text-sm border-b border-stone-100 last:border-0 hover:bg-stone-50 focus:bg-stone-100"
                >
                  <div className="grid grid-cols-3 gap-2 items-center w-full">
                    <span className="font-semibold text-stone-900 text-left">
                      {v.size_ft} ft
                    </span>
                    <span className="text-stone-500 font-normal text-center">
                      {v.size_cm} cm
                    </span>
                    <span className="text-right font-bold text-stone-900 pr-1">
                      {showPriceCol && rowPrice ? (
                        <SafePrice
                          amount={rowPrice}
                          isPriceVisible={isPriceVisible}
                          className="font-semibold text-stone-900"
                        />
                      ) : (
                        <span className="text-stone-500 font-normal">{activeShape}</span>
                      )}
                    </span>
                  </div>
                </SelectItem>
              );
            })}

            {/* Custom Size Item in Dropdown */}
            <SelectItem
              value="custom"
              className="py-3 px-3 cursor-pointer text-xs sm:text-sm bg-amber-50/70 hover:bg-amber-100/70 focus:bg-amber-100 border-t border-stone-200 text-amber-950 font-medium"
            >
              <div className="flex items-center justify-between w-full gap-2">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5" />
                  Custom Size (Bespoke Loom)
                </span>
                <span className="text-xs text-amber-800 font-normal">
                  Enter dimensions →
                </span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Quick Helper Links below dropdown */}
        <div className="flex items-center justify-between pt-1.5 px-0.5">
          <button
            type="button"
            onClick={handleSelectCustomRow}
            className="text-xs text-amber-800 hover:text-amber-950 font-medium underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Ruler className="w-3.5 h-3.5" />
            Need a custom size? Enter bespoke measurements
          </button>
          {selectedSize && (
            <button
              type="button"
              onClick={() => {
                onSizeSelect(null);
                updateUrl(activeShape, null);
              }}
              className="text-xs text-stone-500 hover:text-stone-700 underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Expanded Custom Size Inputs if Custom Size row is selected */}
      {isCustomSelected && (
        <div className="p-4 sm:p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Ruler className="w-4 h-4 text-amber-800" />
              Specify Custom Dimensions ({activeShape})
            </span>

            {/* Unit Toggle */}
            <div className="inline-flex p-0.5 bg-white rounded-lg border border-stone-200 text-xs">
              <button
                type="button"
                onClick={() => handleCustomInputChange(customWidth, customLength, "ft")}
                className={cn(
                  "px-3 py-1 rounded-md font-medium transition-all cursor-pointer",
                  customUnit === "ft"
                    ? "bg-stone-900 text-white font-semibold"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                Feet (ft)
              </button>
              <button
                type="button"
                onClick={() => handleCustomInputChange(customWidth, customLength, "cm")}
                className={cn(
                  "px-3 py-1 rounded-md font-medium transition-all cursor-pointer",
                  customUnit === "cm"
                    ? "bg-stone-900 text-white font-semibold"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                Metric (cm)
              </button>
            </div>
          </div>

          {/* Dimension Inputs */}
          {activeShape === "Round" ? (
            <div className="max-w-xs">
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Diameter ({customUnit}) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max={customUnit === "ft" ? 30 : 900}
                  value={customWidth}
                  onChange={(e) => handleCustomInputChange(e.target.value, e.target.value, customUnit)}
                  placeholder={customUnit === "ft" ? "e.g. 7.5" : "e.g. 220"}
                  className="w-full h-11 px-3 py-2 bg-white rounded-lg border border-stone-300 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-medium">
                  {customUnit}
                </span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1">
                  Width ({customUnit}) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max={customUnit === "ft" ? 30 : 900}
                    value={customWidth}
                    onChange={(e) => handleCustomInputChange(e.target.value, customLength, customUnit)}
                    placeholder={customUnit === "ft" ? "e.g. 7.5" : "e.g. 220"}
                    className="w-full h-11 px-3 py-2 bg-white rounded-lg border border-stone-300 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-medium">
                    {customUnit}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1">
                  Length ({customUnit}) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max={customUnit === "ft" ? 30 : 900}
                    value={customLength}
                    onChange={(e) => handleCustomInputChange(customWidth, e.target.value, customUnit)}
                    placeholder={customUnit === "ft" ? "e.g. 10.5" : "e.g. 310"}
                    className="w-full h-11 px-3 py-2 bg-white rounded-lg border border-stone-300 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-medium">
                    {customUnit}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Validation Notice */}
          {customError && (
            <div className="flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{customError}</span>
            </div>
          )}

          {/* Live Custom Price Banner (1.5x Multiplier) */}
          {showPriceCol && customPrice && selectedSize?.isCustom && selectedSize.custom.width > 0 && selectedSize.custom.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-100/80 border border-amber-300/90 text-stone-900 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                <div className="text-xs sm:text-sm font-semibold text-stone-900">
                  <span className="font-bold text-stone-950">
                    {activeShape === "Round"
                      ? `${selectedSize.custom.width} x ${selectedSize.custom.width} ${selectedSize.custom.unit}`
                      : `${selectedSize.custom.width} x ${selectedSize.custom.length} ${selectedSize.custom.unit}`}
                  </span>
                  <span className="text-stone-500 font-normal mx-2">==</span>
                  <SafePrice
                    amount={customPrice}
                    isPriceVisible={isPriceVisible}
                    className="text-base sm:text-lg font-serif font-bold text-stone-950"
                  />
                </div>
              </div>
              <span className="text-[11px] font-medium text-amber-900 bg-white/90 px-2.5 py-1 rounded-md border border-amber-300 shrink-0 self-start sm:self-auto">
                ✨ 1.5× Custom Weave Rate
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-stone-500 leading-tight">
              Bespoke dimensions are handwoven to order. Max: {customUnit === "ft" ? "30 ft" : "900 cm"}.
            </span>
            <Link
              href={buildCustomizeInquiryUrl()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-medium hover:bg-stone-800 transition-colors shrink-0 shadow-2xs"
            >
              <span>Send custom size request</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Existing "Need a custom size? Click Here" link pointing to the same /customize-inquiry flow */}
      <div className="pt-1">
        <Link
          href={buildCustomizeInquiryUrl()}
          className="text-xs sm:text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors inline-flex items-center gap-1.5 group"
        >
          <Ruler className="w-3.5 h-3.5 text-stone-500 group-hover:text-stone-900" />
          <span>Need a custom size?</span>
          <span className="text-stone-900 underline underline-offset-4 font-semibold group-hover:text-stone-950">
            Click Here
          </span>
        </Link>
      </div>
    </div>
  );
}
