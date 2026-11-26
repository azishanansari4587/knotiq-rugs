"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Ruler,
  Check,
  ArrowRight,
  Sparkles,
  MessageCircle,
  Maximize2,
  Compass,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sliders,
} from "lucide-react";
import {
  RoomType,
  MeasurementUnit,
  LivingLayout,
  BedroomBedSize,
  BedroomPlacement,
  DiningSeats,
  DiningTableShape,
  RugFitTier,
  SizeRecommendation,
  StoredRoomPreferences,
  ParsedRugSize,
  CustomFurnitureSizes,
} from "@/lib/size-guide/types";
import {
  ROOM_DEFAULTS,
  DEFAULT_PREFERENCES,
  DEFAULT_FURNITURE_SPECS,
  parseRugSize,
  calculateRoomRugRecommendation,
  toCm,
  fromCm,
} from "@/lib/size-guide/recommendation";
import { trackSizeGuideEvent } from "@/lib/size-guide/analytics";
import RoomVisualizerSvg from "./RoomVisualizerSvg";
import {
  Shape,
  SelectedRugSize,
  normalizeAvailableShapes,
  getVariantsForShape,
} from "@/lib/rug-sizes";
import { useLocale } from "@/lib/i18n/context";

const LOCAL_STORAGE_KEY = "knotiq_room_size_guide_prefs_v2";

interface RoomSizeGuideProps {
  productId: string;
  productName: string;
  productSlug?: string;
  productImageUrl?: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  variants?: any[];
  availableShapes?: unknown;
  selectedSize?: SelectedRugSize | null;
  onSelectSize?: (size: SelectedRugSize) => void;
  className?: string;
}

export default function RoomSizeGuide({
  productId,
  productName,
  productSlug = "bespoke-rug",
  productImageUrl,
  variants = [],
  availableShapes: rawAvailableShapes,
  selectedSize,
  onSelectSize,
  className = "",
}: RoomSizeGuideProps) {
  const locale = useLocale();
  const isAr = locale === "ar";

  const rootRef = useRef<HTMLDivElement>(null);
  const hasTrackedOpen = useRef(false);

  // Normalize shapes and catalog sizes
  const normalizedShapes = useMemo(
    () => normalizeAvailableShapes(rawAvailableShapes),
    [rawAvailableShapes]
  );

  const parsedProductSizes = useMemo<ParsedRugSize[]>(() => {
    const list: ParsedRugSize[] = [];
    const addedKeys = new Set<string>();

    if (Array.isArray(variants) && variants.length > 0) {
      for (const v of variants) {
        if (!v || !v.size) continue;
        const vShape: Shape =
          v.shape && normalizedShapes.includes(v.shape)
            ? v.shape
            : normalizedShapes[0] || "Rectangle";
        const parsed = parseRugSize(v.size, v.size_cm, vShape);
        if (parsed) {
          const key = `${parsed.shape}_${parsed.size_ft}`;
          if (!addedKeys.has(key)) {
            addedKeys.add(key);
            list.push(parsed);
          }
        }
      }
    }

    if (list.length === 0) {
      for (const sh of normalizedShapes) {
        const stdVariants = getVariantsForShape(sh);
        for (const sv of stdVariants) {
          const parsed = parseRugSize(sv.size_ft, sv.size_cm, sh);
          if (parsed) {
            const key = `${parsed.shape}_${parsed.size_ft}`;
            if (!addedKeys.has(key)) {
              addedKeys.add(key);
              list.push(parsed);
            }
          }
        }
      }
    }

    return list;
  }, [variants, normalizedShapes]);

  // Read initial preferences synchronously from URL or localStorage
  const initialPrefs = useMemo(() => {
    let rType: RoomType = "living";
    let u: MeasurementUnit = "ft";
    let rL: number = ROOM_DEFAULTS.living.lengthFt;
    let rW: number = ROOM_DEFAULTS.living.widthFt;
    let lLayout: LivingLayout = "front-legs";
    let bSize: BedroomBedSize = "queen";
    let bPlacement: BedroomPlacement = "under-two-thirds";
    let dSeats: DiningSeats = 6;
    let cFurn: CustomFurnitureSizes = {};

    try {
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        const urlRoom = urlParams.get("room") as RoomType;
        const urlUnit = urlParams.get("unit") as MeasurementUnit;
        const urlW = parseFloat(urlParams.get("rw") || "");
        const urlL = parseFloat(urlParams.get("rl") || "");
        const urlLayout = urlParams.get("layout");

        if (urlRoom && ROOM_DEFAULTS[urlRoom]) rType = urlRoom;
        if (urlUnit && ["ft", "cm", "m"].includes(urlUnit)) u = urlUnit;
        if (!isNaN(urlW) && urlW > 0) rW = urlW;
        if (!isNaN(urlL) && urlL > 0) rL = urlL;
        if (urlLayout && ["front-legs", "all-on", "coffee-table"].includes(urlLayout)) {
          lLayout = urlLayout as LivingLayout;
        }

        if (!urlRoom) {
          const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (stored) {
            const p: StoredRoomPreferences = JSON.parse(stored);
            if (p.roomType) rType = p.roomType;
            if (p.unit) u = p.unit;
            if (p.roomLength && p.roomLength > 0) rL = p.roomLength;
            if (p.roomWidth && p.roomWidth > 0) rW = p.roomWidth;
            if (p.livingLayout) lLayout = p.livingLayout;
            if (p.bedSize) bSize = p.bedSize;
            if (p.bedroomPlacement) bPlacement = p.bedroomPlacement;
            if (p.diningSeats) dSeats = p.diningSeats;
            if (p.customFurniture) cFurn = p.customFurniture;
          }
        }
      }
    } catch {
      // Safe fallback
    }

    return { rType, u, rL, rW, lLayout, bSize, bPlacement, dSeats, cFurn };
  }, []);

  // Form State: 3 Progressive Steps
  const [roomType, setRoomType] = useState<RoomType>(() => initialPrefs.rType);
  const [unit, setUnit] = useState<MeasurementUnit>(() => initialPrefs.u);
  const [roomLength, setRoomLength] = useState<number>(() => initialPrefs.rL);
  const [roomWidth, setRoomWidth] = useState<number>(() => initialPrefs.rW);

  // Layout questions
  const [livingLayout, setLivingLayout] = useState<LivingLayout>(() => initialPrefs.lLayout);
  const [includeSideChairs, setIncludeSideChairs] = useState<boolean>(false);

  const [bedSize, setBedSize] = useState<BedroomBedSize>(() => initialPrefs.bSize);
  const [bedroomPlacement, setBedroomPlacement] = useState<BedroomPlacement>(() => initialPrefs.bPlacement);

  const [diningSeats, setDiningSeats] = useState<DiningSeats>(() => initialPrefs.dSeats);
  const [diningTableShape, setDiningTableShape] = useState<DiningTableShape>("rectangle");

  // Collapsible custom furniture dimensions
  const [showCustomFurniture, setShowCustomFurniture] = useState(false);
  const [customFurniture, setCustomFurniture] = useState<CustomFurnitureSizes>(() => initialPrefs.cFurn);

  // Active selected tier chip ("best" | "cozy" | "statement")
  const [selectedTier, setSelectedTier] = useState<RugFitTier>("best");

  // Selection feedback toast
  const [appliedFeedback, setAppliedFeedback] = useState<string | null>(null);

  // Persist state to URL and localStorage
  const saveState = useCallback(
    (updates: Partial<StoredRoomPreferences>) => {
      try {
        const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
        const parsed = existing ? JSON.parse(existing) : DEFAULT_PREFERENCES;
        const updated = { ...parsed, ...updates };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));

        // Update URL query params without reload
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          if (updated.roomType) url.searchParams.set("room", updated.roomType);
          if (updated.unit) url.searchParams.set("unit", updated.unit);
          if (updated.roomWidth) url.searchParams.set("rw", String(updated.roomWidth));
          if (updated.roomLength) url.searchParams.set("rl", String(updated.roomLength));
          if (updated.livingLayout) url.searchParams.set("layout", updated.livingLayout);
          window.history.replaceState({}, "", url.toString());
        }
      } catch {
        // Safe fallback
      }
    },
    []
  );

  // Track size guide viewed when scrolled into view
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasTrackedOpen.current) {
          hasTrackedOpen.current = true;
          trackSizeGuideEvent("size_guide_opened", {
            product_id: productId,
            product_name: productName,
            room_type: roomType,
          });
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [productId, productName, roomType]);

  // Handle Room Type Change
  const handleRoomTypeChange = (newType: RoomType) => {
    setRoomType(newType);
    const def = ROOM_DEFAULTS[newType];
    const newL =
      unit === "ft"
        ? def.lengthFt
        : unit === "m"
        ? Number((def.lengthFt * 0.3048).toFixed(2))
        : Math.round(def.lengthFt * 30.48);
    const newW =
      unit === "ft"
        ? def.widthFt
        : unit === "m"
        ? Number((def.widthFt * 0.3048).toFixed(2))
        : Math.round(def.widthFt * 30.48);

    setRoomLength(newL);
    setRoomWidth(newW);
    setSelectedTier("best");

    saveState({
      roomType: newType,
      roomLength: newL,
      roomWidth: newW,
    });

    trackSizeGuideEvent("room_size_entered", {
      product_id: productId,
      product_name: productName,
      room_type: newType,
      room_length: newL,
      room_width: newW,
      unit,
    });
  };

  // Handle Unit Toggle
  const handleUnitToggle = (newUnit: MeasurementUnit) => {
    if (newUnit === unit) return;

    const curLCm = toCm(roomLength, unit);
    const curWCm = toCm(roomWidth, unit);

    const convertedL = fromCm(curLCm, newUnit);
    const convertedW = fromCm(curWCm, newUnit);

    setUnit(newUnit);
    setRoomLength(convertedL);
    setRoomWidth(convertedW);

    saveState({
      unit: newUnit,
      roomLength: convertedL,
      roomWidth: convertedW,
    });
  };

  // Combine custom furniture options with layout checkboxes
  const effectiveCustomFurniture = useMemo<CustomFurnitureSizes>(() => {
    return {
      ...customFurniture,
      includeSideChairs: livingLayout === "all-on" ? includeSideChairs : false,
      tableShape: diningTableShape,
    };
  }, [customFurniture, livingLayout, includeSideChairs, diningTableShape]);

  // Run pure recommendation calculation
  const recommendationResult = useMemo(() => {
    return calculateRoomRugRecommendation({
      roomType,
      roomLength,
      roomWidth,
      unit,
      livingLayout,
      bedSize,
      bedroomPlacement,
      diningSeats,
      diningTableShape,
      availableSizes: parsedProductSizes,
      customFurniture: effectiveCustomFurniture,
    });
  }, [
    roomType,
    roomLength,
    roomWidth,
    unit,
    livingLayout,
    bedSize,
    bedroomPlacement,
    diningSeats,
    diningTableShape,
    parsedProductSizes,
    effectiveCustomFurniture,
  ]);

  // Active recommendation based on selected tier chip
  const activeRecommendation = useMemo<SizeRecommendation | null>(() => {
    if (recommendationResult.noFit) {
      return recommendationResult.allRecommendations[0] || null;
    }
    if (selectedTier === "cozy" && recommendationResult.cozyFit) {
      return recommendationResult.cozyFit;
    }
    if (selectedTier === "statement" && recommendationResult.statementFit) {
      return recommendationResult.statementFit;
    }
    return recommendationResult.bestFit;
  }, [recommendationResult, selectedTier]);

  // Action: "Use this size"
  const handleUseSize = () => {
    if (!activeRecommendation) return;

    trackSizeGuideEvent("use_size_clicked", {
      product_id: productId,
      product_name: productName,
      selected_size: activeRecommendation.size_ft,
      shape: activeRecommendation.shape,
      tier: selectedTier,
      room_type: roomType,
    });

    if (onSelectSize) {
      onSelectSize({
        isCustom: false,
        shape: activeRecommendation.shape,
        size_ft: activeRecommendation.size_ft,
        size_cm: activeRecommendation.size_cm,
      });
    }

    // Sync to URL params ?shape=&size=
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("shape", activeRecommendation.shape);
      url.searchParams.set("size", activeRecommendation.size_ft);
      window.history.replaceState({}, "", url.toString());
    }

    setAppliedFeedback(
      `Selected ${activeRecommendation.size_ft} ft (${activeRecommendation.size_cm} cm) — Applied to buying box`
    );

    const buyBoxAnchor =
      document.getElementById("pdp-size-selector-anchor") ||
      document.getElementById("product-purchase-box") ||
      document.querySelector('[data-section="purchase-box"]');

    if (buyBoxAnchor) {
      buyBoxAnchor.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      window.scrollTo({ top: 380, behavior: "smooth" });
    }

    setTimeout(() => {
      setAppliedFeedback(null);
    }, 4000);
  };

  // WhatsApp Quote Link
  const whatsAppQuoteUrl = useMemo(() => {
    const sizeStr = activeRecommendation
      ? `${activeRecommendation.size_ft} ft (${activeRecommendation.size_cm} cm) ${activeRecommendation.shape}`
      : recommendationResult.customSuggestion
      ? `Bespoke Custom Size ${recommendationResult.customSuggestion.suggestedWidthFt}×${recommendationResult.customSuggestion.suggestedLengthFt} ft (${recommendationResult.customSuggestion.suggestedWidthCm}×${recommendationResult.customSuggestion.suggestedLengthCm} cm)`
      : "Bespoke Custom Sizing";

    const roomTitle = ROOM_DEFAULTS[roomType].label;
    const roomDimsStr = `${roomWidth} × ${roomLength} ${unit}`;

    const text = `Hi Knotiq Rugs, I am looking at "${productName}" (${productSlug}). My ${roomTitle} is ${roomDimsStr}. The Room Size Guide recommended ${sizeStr}. Could you please share a formal quote and delivery timeline?`;

    return `https://wa.me/971544829117?text=${encodeURIComponent(text)}`;
  }, [
    activeRecommendation,
    recommendationResult,
    productName,
    productSlug,
    roomType,
    roomWidth,
    roomLength,
    unit,
  ]);

  // Custom Inquiry Link
  const customInquiryUrl = useMemo(() => {
    const params = new URLSearchParams({
      productId,
      productName,
      productSlug,
      roomType,
      roomWidth: String(roomWidth),
      roomLength: String(roomLength),
      unit,
      recommendedSize: activeRecommendation ? activeRecommendation.size_ft : "Custom",
    });
    return `/customize-inquiry?${params.toString()}`;
  }, [productId, productName, productSlug, roomType, roomWidth, roomLength, unit, activeRecommendation]);

  // Clean room type list for pill selector
  const roomTypes: { id: RoomType; label: string }[] = [
    { id: "living", label: isAr ? "غرفة المعيشة" : "Living Room" },
    { id: "bedroom", label: isAr ? "غرفة النوم" : "Bedroom" },
    { id: "dining", label: isAr ? "غرفة الطعام" : "Dining Room" },
    { id: "hallway", label: isAr ? "الممر والمداخل" : "Hallway / Entry" },
    { id: "office", label: isAr ? "المكتب المنزلي" : "Office" },
    { id: "kids", label: isAr ? "غرفة الأطفال" : "Kids / Nursery" },
  ];

  return (
    <section
      ref={rootRef}
      id="room-size-guide-section"
      aria-label="Room Size Guide and Proportions Visualizer"
      className={`border-t border-line/80 pt-16 pb-12 transition-colors ${className}`}
    >
      <div className="space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-accent-navy/10 text-accent-navy text-xs font-medium tracking-wide uppercase mb-3">
              <Compass className="w-3.5 h-3.5" />
              <span>{isAr ? "دليل المقاسات المعماري" : "Architectural Sizing Studio"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-ink tracking-tight font-normal">
              {isAr ? "دليل مقاسات الغرف التفاعلي" : "Room Sizing Guide & Placement"}
            </h2>
            <p className="text-sm text-ink-muted mt-1.5 max-w-2xl font-light leading-relaxed">
              {isAr
                ? "أدخل مقاسات غرفتك لمعاينة كيفية تناسق كل مقاس يدوي مع مساحتك وأثاثك بمقياس هندسي دقيق مع هوامش تنفسية شفافة."
                : "Enter your room dimensions to see which handcrafted rug size fits best, rendered to exact architectural scale with zero guesswork and transparent checks."}
            </p>
          </div>

          {/* Unit Toggle Buttons */}
          <div className="flex items-center gap-1 bg-surface-raised p-1 rounded-xs border border-line self-start md:self-auto">
            <span className="text-[11px] font-medium text-ink-muted px-2 uppercase tracking-wider">
              {isAr ? "الوحدة:" : "Unit:"}
            </span>
            {(["ft", "cm", "m"] as MeasurementUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => handleUnitToggle(u)}
                className={`px-3 py-1 text-xs font-semibold rounded-2xs transition-all cursor-pointer ${
                  unit === u
                    ? "bg-ink text-bg shadow-2xs"
                    : "text-ink-muted hover:text-ink hover:bg-bg/50"
                }`}
                aria-pressed={unit === u}
              >
                {u.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Step 1: Room Type Selector Pills */}
        <div className="overflow-x-auto pb-2 scrollbar-none">
          <div className="flex gap-2 min-w-max">
            {roomTypes.map((rt) => {
              const isActive = roomType === rt.id;
              return (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => handleRoomTypeChange(rt.id)}
                  className={`px-4 py-2.5 rounded-xs text-xs font-medium transition-all flex items-center gap-2 border cursor-pointer ${
                    isActive
                      ? "bg-accent-navy text-white border-accent-navy shadow-xs ring-1 ring-accent-navy"
                      : "bg-surface text-ink-muted border-line hover:border-ink/30 hover:text-ink"
                  }`}
                  aria-pressed={isActive}
                >
                  <span>{rt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-surface border border-line rounded-xs p-5 sm:p-7 shadow-2xs">
          {/* Left Column: Progressive Inputs (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Step 2: Dimensions */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-serif text-lg text-ink font-medium">
                  {isAr ? "1. أبعاد الغرفة" : "1. Room Dimensions"}
                </h3>
                <span className="text-[11px] text-ink-muted">Step 1 of 2</span>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed font-light">
                {ROOM_DEFAULTS[roomType].description}
              </p>
            </div>

            {/* Inline validation error if any */}
            {recommendationResult.validationError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xs flex items-center gap-2 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{recommendationResult.validationError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="guide-room-length"
                  className="block text-xs font-medium text-ink mb-1.5"
                >
                  {isAr ? "الطول" : "Length"} ({unit})
                </label>
                <div className="relative">
                  <input
                    id="guide-room-length"
                    type="number"
                    step={unit === "m" ? "0.1" : "0.5"}
                    min={unit === "m" ? "1.0" : unit === "ft" ? "3" : "100"}
                    max={unit === "m" ? "30" : unit === "ft" ? "98" : "3000"}
                    value={roomLength || ""}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setRoomLength(val);
                      saveState({ roomLength: val });
                    }}
                    className="w-full px-3 py-2 text-sm bg-bg border border-line rounded-xs text-ink focus:outline-hidden focus:border-accent-navy focus:ring-1 focus:ring-accent-navy font-mono"
                    placeholder={String(ROOM_DEFAULTS[roomType].lengthFt)}
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-ink-muted pointer-events-none">
                    {unit}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="guide-room-width"
                  className="block text-xs font-medium text-ink mb-1.5"
                >
                  {isAr ? "العرض" : "Width"} ({unit})
                </label>
                <div className="relative">
                  <input
                    id="guide-room-width"
                    type="number"
                    step={unit === "m" ? "0.1" : "0.5"}
                    min={unit === "m" ? "0.8" : unit === "ft" ? "2.5" : "75"}
                    max={unit === "m" ? "30" : unit === "ft" ? "98" : "3000"}
                    value={roomWidth || ""}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setRoomWidth(val);
                      saveState({ roomWidth: val });
                    }}
                    className="w-full px-3 py-2 text-sm bg-bg border border-line rounded-xs text-ink focus:outline-hidden focus:border-accent-navy focus:ring-1 focus:ring-accent-navy font-mono"
                    placeholder={String(ROOM_DEFAULTS[roomType].widthFt)}
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-ink-muted pointer-events-none">
                    {unit}
                  </span>
                </div>
              </div>
            </div>

            {/* Step 3: Layout Selection */}
            <div className="pt-2 border-t border-line/60 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg text-ink font-medium">
                  {isAr ? "2. الترتيب المعماري للأثاث" : "2. Furniture Arrangement"}
                </h3>
                <span className="text-[11px] text-ink-muted">Step 2 of 2</span>
              </div>

              {/* Living Layout Options */}
              {roomType === "living" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      {
                        id: "front-legs",
                        label: "Front legs on rug (Recommended)",
                        desc: "Anchors seating area with balanced floor reveal on all sides",
                      },
                      {
                        id: "all-on",
                        label: "All furniture on rug",
                        desc: "Grand salon arrangement; entire seating suite sits on the weave",
                      },
                      {
                        id: "coffee-table",
                        label: "Coffee table only",
                        desc: "Floating center accent for compact conversation spaces",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setLivingLayout(opt.id as LivingLayout);
                          saveState({ livingLayout: opt.id as LivingLayout });
                        }}
                        className={`text-left px-3.5 py-2.5 rounded-xs text-xs border transition-all cursor-pointer ${
                          livingLayout === opt.id
                            ? "bg-bg border-accent-navy text-ink shadow-2xs ring-1 ring-accent-navy"
                            : "bg-surface-raised border-line text-ink-muted hover:text-ink hover:border-ink/30"
                        }`}
                      >
                        <div className="font-semibold text-ink">{opt.label}</div>
                        <div className="text-[11px] text-ink-muted font-light mt-0.5">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>

                  {livingLayout === "all-on" && (
                    <label className="flex items-center gap-2.5 text-xs text-ink cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={includeSideChairs}
                        onChange={(e) => setIncludeSideChairs(e.target.checked)}
                        className="rounded-2xs border-line text-accent-navy focus:ring-accent-navy"
                      />
                      <span>Include accent side chairs on rug (+200 cm width)</span>
                    </label>
                  )}
                </div>
              )}

              {/* Bedroom Layout Options */}
              {roomType === "bedroom" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1.5">
                      {isAr ? "مقاس السرير" : "Bed Size"}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "single", label: "Single" },
                        { id: "double", label: "Double" },
                        { id: "queen", label: "Queen" },
                        { id: "king", label: "King (180)" },
                        { id: "us-king", label: "US King" },
                        { id: "super-king", label: "Super King" },
                      ].map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setBedSize(b.id as BedroomBedSize);
                            saveState({ bedSize: b.id as BedroomBedSize });
                          }}
                          className={`py-2 px-1 text-center text-xs font-medium rounded-xs border transition-all cursor-pointer ${
                            bedSize === b.id
                              ? "bg-bg border-accent-navy text-ink shadow-2xs font-semibold ring-1 ring-accent-navy"
                              : "bg-surface-raised border-line text-ink-muted hover:text-ink"
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink mb-1.5">
                      {isAr ? "طريقة وضع السجاد" : "Rug Placement"}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "under-two-thirds", label: "Under 2/3 of Bed" },
                        { id: "under-bed", label: "Under Whole Bed" },
                        { id: "beside-bed", label: "Bedside Runners" },
                      ].map((bp) => (
                        <button
                          key={bp.id}
                          type="button"
                          onClick={() => {
                            setBedroomPlacement(bp.id as BedroomPlacement);
                            saveState({ bedroomPlacement: bp.id as BedroomPlacement });
                          }}
                          className={`py-2 px-1 text-center text-xs font-medium rounded-xs border transition-all cursor-pointer ${
                            bedroomPlacement === bp.id
                              ? "bg-bg border-accent-navy text-ink shadow-2xs font-semibold ring-1 ring-accent-navy"
                              : "bg-surface-raised border-line text-ink-muted hover:text-ink"
                          }`}
                        >
                          {bp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Dining Layout Options */}
              {roomType === "dining" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1.5">
                      {isAr ? "سعة طاولة الطعام" : "Dining Table Capacity"}
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {([4, 6, 8, 10] as DiningSeats[]).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setDiningSeats(s);
                            saveState({ diningSeats: s });
                          }}
                          className={`py-2.5 px-2 text-center text-xs font-medium rounded-xs border transition-all cursor-pointer ${
                            diningSeats === s
                              ? "bg-bg border-accent-navy text-ink shadow-2xs font-semibold ring-1 ring-accent-navy"
                              : "bg-surface-raised border-line text-ink-muted hover:text-ink"
                          }`}
                        >
                          {s} Seats
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink mb-1.5">
                      {isAr ? "شكل الطاولة" : "Table Shape"}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "rectangle", label: "Rectangle / Oval" },
                        { id: "round", label: "Round" },
                      ].map((sh) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() => {
                            setDiningTableShape(sh.id as DiningTableShape);
                            saveState({ diningTableShape: sh.id as DiningTableShape });
                          }}
                          className={`py-2 px-2 text-center text-xs font-medium rounded-xs border transition-all cursor-pointer ${
                            diningTableShape === sh.id
                              ? "bg-bg border-accent-navy text-ink shadow-2xs font-semibold ring-1 ring-accent-navy"
                              : "bg-surface-raised border-line text-ink-muted hover:text-ink"
                          }`}
                        >
                          {sh.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Collapsible "Customize furniture sizes" */}
              <div className="pt-2 border-t border-line/60">
                <button
                  type="button"
                  onClick={() => setShowCustomFurniture(!showCustomFurniture)}
                  className="flex items-center justify-between w-full text-xs font-medium text-ink-muted hover:text-ink py-1 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-accent-navy" />
                    <span>Customize Furniture Dimensions (Optional)</span>
                  </span>
                  {showCustomFurniture ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showCustomFurniture && (
                  <div className="mt-3 p-3 bg-bg rounded-xs border border-line space-y-3 animate-in fade-in duration-200">
                    <p className="text-[11px] text-ink-muted leading-relaxed">
                      Override standard atelier furniture defaults (in cm):
                    </p>

                    {roomType === "living" && (
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] text-ink-muted mb-1">
                            Sofa Width (cm)
                          </label>
                          <input
                            type="number"
                            value={customFurniture.sofaWidth ?? DEFAULT_FURNITURE_SPECS.living.sofaWidth}
                            onChange={(e) =>
                              setCustomFurniture({
                                ...customFurniture,
                                sofaWidth: parseFloat(e.target.value) || 220,
                              })
                            }
                            className="w-full px-2 py-1 bg-surface border border-line rounded-2xs font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-ink-muted mb-1">
                            Coffee Table Width (cm)
                          </label>
                          <input
                            type="number"
                            value={customFurniture.coffeeTableWidth ?? DEFAULT_FURNITURE_SPECS.living.coffeeTableWidth}
                            onChange={(e) =>
                              setCustomFurniture({
                                ...customFurniture,
                                coffeeTableWidth: parseFloat(e.target.value) || 120,
                              })
                            }
                            className="w-full px-2 py-1 bg-surface border border-line rounded-2xs font-mono text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {roomType === "bedroom" && (
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] text-ink-muted mb-1">
                            Bed Width (cm)
                          </label>
                          <input
                            type="number"
                            value={customFurniture.bedWidth ?? DEFAULT_FURNITURE_SPECS.bedroom[bedSize]?.width ?? 160}
                            onChange={(e) =>
                              setCustomFurniture({
                                ...customFurniture,
                                bedWidth: parseFloat(e.target.value) || 160,
                              })
                            }
                            className="w-full px-2 py-1 bg-surface border border-line rounded-2xs font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-ink-muted mb-1">
                            Nightstand Width (cm)
                          </label>
                          <input
                            type="number"
                            value={customFurniture.nightstandWidth ?? 50}
                            onChange={(e) =>
                              setCustomFurniture({
                                ...customFurniture,
                                nightstandWidth: parseFloat(e.target.value) || 50,
                              })
                            }
                            className="w-full px-2 py-1 bg-surface border border-line rounded-2xs font-mono text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {roomType === "dining" && (
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] text-ink-muted mb-1">
                            Table Length (cm)
                          </label>
                          <input
                            type="number"
                            value={customFurniture.tableLength ?? (diningSeats === 8 ? 220 : 180)}
                            onChange={(e) =>
                              setCustomFurniture({
                                ...customFurniture,
                                tableLength: parseFloat(e.target.value) || 180,
                              })
                            }
                            className="w-full px-2 py-1 bg-surface border border-line rounded-2xs font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-ink-muted mb-1">
                            Table Width (cm)
                          </label>
                          <input
                            type="number"
                            value={customFurniture.tableWidth ?? 90}
                            onChange={(e) =>
                              setCustomFurniture({
                                ...customFurniture,
                                tableWidth: parseFloat(e.target.value) || 90,
                              })
                            }
                            className="w-full px-2 py-1 bg-surface border border-line rounded-2xs font-mono text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Architectural Rule Checklist */}
            {activeRecommendation && (
              <div className="p-4 bg-bg rounded-xs border border-line space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-accent-terracotta" />
                    <span>Architectural Rule Verification</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      activeRecommendation.grade === "Perfect"
                        ? "bg-emerald-100 text-emerald-800"
                        : activeRecommendation.grade === "Good"
                        ? "bg-blue-100 text-blue-800"
                        : activeRecommendation.grade === "Tight"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {activeRecommendation.grade}
                  </span>
                </div>

                <p className="text-xs text-ink-muted leading-relaxed font-light">
                  {activeRecommendation.whyThisSize}
                </p>

                <div className="space-y-2 pt-2 border-t border-line/60">
                  {activeRecommendation.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2">
                        {item.status === "pass" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : item.status === "warn" ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className="text-ink font-medium">{item.label}</span>
                          <span className="text-[11px] text-ink-muted block font-light">
                            Target: {item.target}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-ink shrink-0">
                        {item.actual}
                      </span>
                    </div>
                  ))}
                </div>

                {activeRecommendation.pileNote && (
                  <div className="p-2.5 bg-surface rounded-xs border border-line text-[11px] text-ink-muted flex items-start gap-2">
                    <span className="font-bold text-accent-navy shrink-0">Note:</span>
                    <span>{activeRecommendation.pileNote}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Visualizer Canvas + Dynamic Chips + Action CTAs (7 Cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Sizing Option Chips: Cozy / Best Fit / Statement */}
            {!recommendationResult.noFit && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div
                  className="flex items-center gap-2"
                  role="tablist"
                  aria-label="Rug proportion options"
                >
                  {recommendationResult.cozyFit && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedTier === "cozy"}
                      onClick={() => setSelectedTier("cozy")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedTier === "cozy"
                          ? "bg-accent-navy text-white shadow-xs font-semibold"
                          : "bg-surface-raised text-ink-muted hover:text-ink border border-line"
                      }`}
                    >
                      <span>Cozy ({recommendationResult.cozyFit.size_ft} ft)</span>
                    </button>
                  )}

                  {recommendationResult.bestFit && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedTier === "best"}
                      onClick={() => setSelectedTier("best")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedTier === "best"
                          ? "bg-accent-navy text-white shadow-xs font-semibold"
                          : "bg-surface-raised text-ink-muted hover:text-ink border border-line"
                      }`}
                    >
                      <Sparkles className="w-3 h-3 text-accent-terracotta" />
                      <span>Best Fit ({recommendationResult.bestFit.size_ft} ft)</span>
                    </button>
                  )}

                  {recommendationResult.statementFit && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedTier === "statement"}
                      onClick={() => setSelectedTier("statement")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedTier === "statement"
                          ? "bg-accent-navy text-white shadow-xs font-semibold"
                          : "bg-surface-raised text-ink-muted hover:text-ink border border-line"
                      }`}
                    >
                      <span>Statement ({recommendationResult.statementFit.size_ft} ft)</span>
                    </button>
                  )}
                </div>

                <div className="text-[11px] text-ink-muted flex items-center gap-1">
                  <Ruler className="w-3.5 h-3.5 text-accent-terracotta" />
                  <span>Drawn strictly to scale</span>
                </div>
              </div>
            )}

            {/* Visualizer Canvas Area */}
            <div className="relative bg-bg rounded-xs border border-line p-3 sm:p-5 flex flex-col items-center justify-center min-h-[360px]">
              {recommendationResult.noFit ? (
                /* No-fit message: Never call anything Best Fit when it fails MIN need */
                <div className="text-center p-6 max-w-md space-y-4">
                  <div className="w-12 h-12 rounded-full bg-accent-terracotta/10 text-accent-terracotta mx-auto flex items-center justify-center">
                    <Maximize2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-serif text-lg font-medium text-ink">
                    Bespoke Custom Size Recommended
                  </h4>
                  <p className="text-xs text-ink-muted leading-relaxed font-light">
                    {recommendationResult.noFitReason}
                  </p>
                  {recommendationResult.customSuggestion && (
                    <div className="p-3 bg-surface rounded-xs border border-line text-xs font-medium text-ink">
                      {recommendationResult.customSuggestion.reason}
                    </div>
                  )}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href={whatsAppQuoteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Request This Custom Size on WhatsApp</span>
                    </a>
                    <Link
                      href={customInquiryUrl}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink hover:bg-accent-navy text-bg text-xs font-semibold transition-colors shadow-xs"
                    >
                      <span>Custom Sizing Inquiry</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                /* Strictly To-Scale SVG */
                <RoomVisualizerSvg
                  roomType={roomType}
                  roomLengthCm={recommendationResult.roomLengthCm}
                  roomWidthCm={recommendationResult.roomWidthCm}
                  recommendation={activeRecommendation}
                  productImageUrl={productImageUrl}
                  productName={productName}
                  livingLayout={livingLayout}
                  bedSize={bedSize}
                  bedroomPlacement={bedroomPlacement}
                  diningSeats={diningSeats}
                  diningTableShape={diningTableShape}
                  customFurniture={effectiveCustomFurniture}
                />
              )}

              {/* Live ARIA announcement region */}
              <div className="sr-only" aria-live="polite">
                {activeRecommendation
                  ? `Recommended size for ${ROOM_DEFAULTS[roomType].label} is ${activeRecommendation.size_ft} ft (${activeRecommendation.size_cm} cm). Leaving ${activeRecommendation.clearanceWidthCm} cm bare floor along width.`
                  : "No standard size fits your custom room layout."}
              </div>
            </div>

            {/* Action Bar (Use this size + WhatsApp quote + Custom size) */}
            {!recommendationResult.noFit && activeRecommendation && (
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {/* Primary CTA: Use this size */}
                  <button
                    type="button"
                    onClick={handleUseSize}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xs bg-ink hover:bg-accent-navy text-bg text-xs font-semibold transition-all shadow-xs cursor-pointer"
                  >
                    <Check className="w-4 h-4 text-accent-terracotta" />
                    <span>
                      Use This Size ({activeRecommendation.size_ft} ft / {activeRecommendation.size_cm} cm)
                    </span>
                  </button>

                  {/* Secondary CTA: WhatsApp Quote */}
                  <a
                    href={whatsAppQuoteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackSizeGuideEvent("quote_clicked", {
                        product_id: productId,
                        product_name: productName,
                        selected_size: activeRecommendation.size_ft,
                        room_type: roomType,
                      });
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xs border border-line bg-surface hover:bg-surface-raised text-ink text-xs font-medium transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Request WhatsApp Quote</span>
                  </a>
                </div>

                {/* Feedback Toast */}
                {appliedFeedback && (
                  <div className="text-center text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 py-2 px-3 rounded-xs animate-in fade-in duration-200">
                    {appliedFeedback} ✓
                  </div>
                )}

                {/* Custom Size link fallback */}
                <div className="text-center pt-1 text-xs text-ink-muted">
                  <span>Need an exact wall-to-wall cut or custom proportions? </span>
                  <Link
                    href={customInquiryUrl}
                    className="text-accent-navy font-semibold hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Request bespoke room dimensions</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Crawlable HTML Size Table for SEO & Accessibility */}
        <div className="bg-surface border border-line rounded-xs p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <h3 className="font-serif text-lg sm:text-xl text-ink font-medium">
                {isAr
                  ? "جدول المقاسات القياسية والمناسبات المعمارية"
                  : "Standard Atelier Dimensions & Architectural Scale"}
              </h3>
              <p className="text-xs text-ink-muted font-light mt-0.5">
                Every authentic Knotiq rug is hand-knotted to exact imperial and metric dimensions:
              </p>
            </div>
            <Link
              href="/size-guide"
              className="text-xs text-accent-navy font-semibold hover:underline shrink-0"
            >
              Full Sizing Guide & Diagrams →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-line text-ink-muted uppercase tracking-wider font-semibold text-[10.5px]">
                  <th className="py-2.5 px-3">Shape</th>
                  <th className="py-2.5 px-3">Imperial Size (ft)</th>
                  <th className="py-2.5 px-3">Metric Size (cm)</th>
                  <th className="py-2.5 px-3">Architectural Placement</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 font-light text-ink">
                {parsedProductSizes.slice(0, 10).map((sz, idx) => {
                  let idealPlacement = "Living conversation area, bedroom suite, or dining room";
                  if (sz.isRound) idealPlacement = "Dining round tables, nursery, architectural foyer";
                  else if (sz.isRunner) idealPlacement = "Hallway corridor, gallery, bedside comfort";
                  else if (sz.lengthFt <= 5) idealPlacement = "Accent space, entryway, reading nook";
                  else if (sz.lengthFt <= 8) idealPlacement = "Compact living room, queen bed";
                  else if (sz.lengthFt <= 10) idealPlacement = "Standard 3-seater living room, king bed";
                  else idealPlacement = "Grand salon, formal 8–10 dining table, open architectural suite";

                  const isCurrent =
                    activeRecommendation?.size_ft === sz.size_ft ||
                    (selectedSize && !selectedSize.isCustom && selectedSize.size_ft === sz.size_ft);

                  return (
                    <tr
                      key={`${sz.shape}_${sz.size_ft}_${idx}`}
                      className={`hover:bg-bg/60 transition-colors ${
                        isCurrent ? "bg-accent-navy/5 font-medium" : ""
                      }`}
                    >
                      <td className="py-3 px-3 font-medium text-ink">{sz.shape}</td>
                      <td className="py-3 px-3 font-mono font-semibold">{sz.size_ft} ft</td>
                      <td className="py-3 px-3 text-ink-muted font-mono">{sz.size_cm} cm</td>
                      <td className="py-3 px-3 text-ink-muted">{idealPlacement}</td>
                      <td className="py-3 px-3 text-right">
                        {onSelectSize && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSize({
                                isCustom: false,
                                shape: sz.shape,
                                size_ft: sz.size_ft,
                                size_cm: sz.size_cm,
                              });
                              setAppliedFeedback(`Selected ${sz.size_ft} ft`);
                              window.scrollTo({ top: 380, behavior: "smooth" });
                            }}
                            className="text-accent-navy hover:text-accent-terracotta font-semibold text-[11px] underline cursor-pointer"
                          >
                            Select
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pt-2 text-xs text-ink-muted flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-line/60">
            <span>
              <strong>Bespoke Dimensions:</strong> Handcrafted to your exact architectural floor plan up to 20 × 30 ft (600 × 900 cm) seamless width.
            </span>
            <Link
              href={customInquiryUrl}
              className="text-accent-navy font-semibold hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>Custom Size Inquiry →</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
