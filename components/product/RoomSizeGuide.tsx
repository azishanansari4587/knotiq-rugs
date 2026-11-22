"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Ruler,
  Check,
  ArrowRight,
  Sparkles,
  MessageCircle,
  Maximize2,
  Compass,
  Layers,
  ChevronRight,
  Info,
  HelpCircle,
} from "lucide-react";
import {
  RoomType,
  MeasurementUnit,
  LivingLayout,
  BedroomBedSize,
  BedroomPlacement,
  DiningSeats,
  RugFitTier,
  SizeRecommendation,
  StoredRoomPreferences,
  ParsedRugSize,
} from "@/lib/size-guide/types";
import {
  ROOM_DEFAULTS,
  DEFAULT_PREFERENCES,
  parseRugSize,
  calculateRoomRugRecommendation,
  formatDim,
  toCm,
  fromCm,
} from "@/lib/size-guide/recommendation";
import { trackSizeGuideEvent } from "@/lib/size-guide/analytics";
import RoomVisualizerSvg from "./RoomVisualizerSvg";
import { Shape, SelectedRugSize, normalizeAvailableShapes, getVariantsForShape, RUG_SIZES } from "@/lib/rug-sizes";
import { useLocale } from "@/lib/i18n/context";

const LOCAL_STORAGE_KEY = "knotiq_room_size_guide_prefs_v1";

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
  productSlug,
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

  // Parse available shapes and catalog sizes for this product
  const normalizedShapes = useMemo(
    () => normalizeAvailableShapes(rawAvailableShapes),
    [rawAvailableShapes]
  );

  const parsedProductSizes = useMemo<ParsedRugSize[]>(() => {
    const list: ParsedRugSize[] = [];
    const addedKeys = new Set<string>();

    // 1. From product.variants (actual DB offerings)
    if (Array.isArray(variants) && variants.length > 0) {
      for (const v of variants) {
        if (!v || !v.size) continue;
        const vShape: Shape = v.shape && normalizedShapes.includes(v.shape) ? v.shape : normalizedShapes[0] || "Rectangle";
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

    // 2. Fallback to standard atelier sizes for normalized shapes if variants are empty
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

  // Form State
  const [roomType, setRoomType] = useState<RoomType>("living");
  const [unit, setUnit] = useState<MeasurementUnit>("ft");
  const [roomLength, setRoomLength] = useState<number>(ROOM_DEFAULTS.living.lengthFt);
  const [roomWidth, setRoomWidth] = useState<number>(ROOM_DEFAULTS.living.widthFt);
  const [livingLayout, setLivingLayout] = useState<LivingLayout>("front-legs");
  const [bedSize, setBedSize] = useState<BedroomBedSize>("queen");
  const [bedroomPlacement, setBedroomPlacement] = useState<BedroomPlacement>("under-bed");
  const [diningSeats, setDiningSeats] = useState<DiningSeats>(6);

  // Active selected tier chip ("best" | "cozy" | "statement")
  const [selectedTier, setSelectedTier] = useState<RugFitTier>("best");

  // Selection feedback notification
  const [appliedFeedback, setAppliedFeedback] = useState<string | null>(null);

  // Restore preferences from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const p: StoredRoomPreferences = JSON.parse(stored);
        if (p.roomType) setRoomType(p.roomType);
        if (p.unit) setUnit(p.unit);
        if (p.roomLength && p.roomLength > 0) setRoomLength(p.roomLength);
        if (p.roomWidth && p.roomWidth > 0) setRoomWidth(p.roomWidth);
        if (p.livingLayout) setLivingLayout(p.livingLayout);
        if (p.bedSize) setBedSize(p.bedSize);
        if (p.bedroomPlacement) setBedroomPlacement(p.bedroomPlacement);
        if (p.diningSeats) setDiningSeats(p.diningSeats);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  // Persist preferences to localStorage when values change
  const savePreferences = useCallback(
    (prefs: Partial<StoredRoomPreferences>) => {
      try {
        const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
        const parsed = existing ? JSON.parse(existing) : DEFAULT_PREFERENCES;
        const updated = { ...parsed, ...prefs };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore localStorage errors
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

  // Handle room type change
  const handleRoomTypeChange = (newType: RoomType) => {
    setRoomType(newType);
    const def = ROOM_DEFAULTS[newType];
    const newL = unit === "ft" ? def.lengthFt : unit === "m" ? Number((def.lengthFt * 0.3048).toFixed(2)) : Math.round(def.lengthFt * 30.48);
    const newW = unit === "ft" ? def.widthFt : unit === "m" ? Number((def.widthFt * 0.3048).toFixed(2)) : Math.round(def.widthFt * 30.48);

    setRoomLength(newL);
    setRoomWidth(newW);
    setSelectedTier("best");

    savePreferences({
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

  // Handle unit switch
  const handleUnitToggle = (newUnit: MeasurementUnit) => {
    if (newUnit === unit) return;

    // Convert current values to cm first, then to new unit
    const curLCm = toCm(roomLength, unit);
    const curWCm = toCm(roomWidth, unit);

    const convertedL = fromCm(curLCm, newUnit);
    const convertedW = fromCm(curWCm, newUnit);

    setUnit(newUnit);
    setRoomLength(convertedL);
    setRoomWidth(convertedW);

    savePreferences({
      unit: newUnit,
      roomLength: convertedL,
      roomWidth: convertedW,
    });
  };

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
      availableSizes: parsedProductSizes,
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
    parsedProductSizes,
  ]);

  // Fire analytics when a recommendation is generated
  useEffect(() => {
    if (recommendationResult.bestFit) {
      trackSizeGuideEvent("size_recommended", {
        product_id: productId,
        product_name: productName,
        room_type: roomType,
        recommended_size: recommendationResult.bestFit.size_ft,
        tier: selectedTier,
      });
    }
  }, [recommendationResult, productId, productName, roomType, selectedTier]);

  // Active recommendation based on selected tier chip
  const activeRecommendation = useMemo<SizeRecommendation | null>(() => {
    if (recommendationResult.noFit) return null;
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

    setAppliedFeedback(`Selected ${activeRecommendation.size_ft} ft (${activeRecommendation.size_cm} cm)`);

    // Smoothly scroll up to the product buying box / size selector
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
      : "Bespoke Custom Size";

    const roomTitle = ROOM_DEFAULTS[roomType].label;
    const roomDimsStr = `${roomWidth} × ${roomLength} ${unit}`;

    const text = `Hi Knotiq Rugs, I am looking at "${productName}". My ${roomTitle} is ${roomDimsStr}. The Room Size Guide recommended ${sizeStr}. Could you please share a formal quote and delivery timeline?`;

    return `https://wa.me/971544829117?text=${encodeURIComponent(text)}`;
  }, [activeRecommendation, productName, roomType, roomWidth, roomLength, unit]);

  // Custom Inquiry Link
  const customInquiryUrl = useMemo(() => {
    const params = new URLSearchParams({
      productId,
      productName,
      roomType,
      roomWidth: String(roomWidth),
      roomLength: String(roomLength),
      unit,
      recommendedSize: activeRecommendation ? activeRecommendation.size_ft : "Custom",
    });
    return `/customize-inquiry?${params.toString()}`;
  }, [productId, productName, roomType, roomWidth, roomLength, unit, activeRecommendation]);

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
              <span>{isAr ? "دليل المقاسات المعماري" : "Atelier Sizing Studio"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-ink tracking-tight font-normal">
              {isAr ? "دليل مقاسات الغرف التفاعلي" : "Room Sizing Guide & Placement"}
            </h2>
            <p className="text-sm text-ink-muted mt-1.5 max-w-2xl font-light leading-relaxed">
              {isAr
                ? "أدخل مقاسات غرفتك لمعاينة كيفية تناسق كل مقاس يدوي مع مساحتك وأثاثك بمقياس هندسي دقيق."
                : "Enter your room dimensions to see which handcrafted rug size fits best, rendered to exact architectural scale with recommended bare-floor breathing room."}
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
                className={`px-3 py-1 text-xs font-semibold rounded-2xs transition-all ${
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

        {/* Room Type Selector Pills */}
        <div className="overflow-x-auto pb-2 scrollbar-none">
          <div className="flex gap-2 min-w-max">
            {roomTypes.map((rt) => {
              const isActive = roomType === rt.id;
              return (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => handleRoomTypeChange(rt.id)}
                  className={`px-4 py-2.5 rounded-xs text-xs font-medium transition-all flex items-center gap-2 border ${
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

        {/* Main Interactive Studio Grid (Controls + Visualizer) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-surface border border-line rounded-xs p-5 sm:p-7 shadow-2xs">
          {/* Left Column: Room Dimension Inputs & Layout Controls (4 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h3 className="font-serif text-lg text-ink font-medium mb-1">
                {isAr ? "1. حدد أبعاد الغرفة" : "1. Room Dimensions"}
              </h3>
              <p className="text-xs text-ink-muted leading-relaxed font-light">
                {ROOM_DEFAULTS[roomType].description}
              </p>
            </div>

            {/* Length & Width Number Inputs */}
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
                    min={unit === "m" ? "1.5" : unit === "ft" ? "5" : "150"}
                    max={unit === "m" ? "18" : unit === "ft" ? "60" : "1800"}
                    value={roomLength || ""}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setRoomLength(val);
                      savePreferences({ roomLength: val });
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
                    min={unit === "m" ? "1.2" : unit === "ft" ? "3" : "100"}
                    max={unit === "m" ? "15" : unit === "ft" ? "50" : "1500"}
                    value={roomWidth || ""}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setRoomWidth(val);
                      savePreferences({ roomWidth: val });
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

            {/* Contextual Furniture Layout Pickers */}
            {roomType === "living" && (
              <div className="space-y-2 pt-2 border-t border-line/60">
                <label className="block text-xs font-medium text-ink">
                  {isAr ? "ترتيب أثاث المعيشة" : "Living Room Furniture Arrangement"}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: "front-legs", label: "Front legs on rug (Recommended)", desc: "Balanced grounding, most popular residential layout" },
                    { id: "all-on", label: "All furniture on rug", desc: "Grand, expansive statement for open spaces" },
                    { id: "coffee-table", label: "Coffee table only", desc: "Floating compact accent for intimate seating" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setLivingLayout(opt.id as LivingLayout);
                        savePreferences({ livingLayout: opt.id as LivingLayout });
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-xs text-xs border transition-all ${
                        livingLayout === opt.id
                          ? "bg-bg border-accent-navy text-ink shadow-2xs ring-1 ring-accent-navy"
                          : "bg-surface-raised border-line text-ink-muted hover:text-ink hover:border-ink/30"
                      }`}
                    >
                      <div className="font-semibold">{opt.label}</div>
                      <div className="text-[11px] text-ink-muted font-light mt-0.5">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {roomType === "bedroom" && (
              <div className="space-y-4 pt-2 border-t border-line/60">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">
                    {isAr ? "مقاس السرير" : "Bed Size"}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["king", "queen", "single"] as BedroomBedSize[]).map((bs) => (
                      <button
                        key={bs}
                        type="button"
                        onClick={() => {
                          setBedSize(bs);
                          savePreferences({ bedSize: bs });
                        }}
                        className={`py-2 px-2 text-center text-xs font-medium rounded-xs border capitalize transition-all ${
                          bedSize === bs
                            ? "bg-bg border-accent-navy text-ink shadow-2xs font-semibold ring-1 ring-accent-navy"
                            : "bg-surface-raised border-line text-ink-muted hover:text-ink"
                        }`}
                      >
                        {bs}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">
                    {isAr ? "طريقة وضع السجاد" : "Rug Placement"}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "under-bed", label: "Under Bed (2/3)" },
                      { id: "beside-bed", label: "Bedside Runners" },
                    ].map((bp) => (
                      <button
                        key={bp.id}
                        type="button"
                        onClick={() => {
                          setBedroomPlacement(bp.id as BedroomPlacement);
                          savePreferences({ bedroomPlacement: bp.id as BedroomPlacement });
                        }}
                        className={`py-2 px-2 text-center text-xs font-medium rounded-xs border transition-all ${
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

            {roomType === "dining" && (
              <div className="space-y-2 pt-2 border-t border-line/60">
                <label className="block text-xs font-medium text-ink mb-1.5">
                  {isAr ? "سعة طاولة الطعام" : "Dining Table Capacity"}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([4, 6, 8] as DiningSeats[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setDiningSeats(s);
                        savePreferences({ diningSeats: s });
                      }}
                      className={`py-2.5 px-2 text-center text-xs font-medium rounded-xs border transition-all ${
                        diningSeats === s
                          ? "bg-bg border-accent-navy text-ink shadow-2xs font-semibold ring-1 ring-accent-navy"
                          : "bg-surface-raised border-line text-ink-muted hover:text-ink"
                      }`}
                    >
                      {s} Seater
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-ink-muted font-light pt-1">
                  Ensures at least 24 inches (60 cm) perimeter extension so chair legs stay on the rug when seated.
                </p>
              </div>
            )}

            {/* Recommendation Proportions Summary Cards */}
            {!recommendationResult.noFit && activeRecommendation && (
              <div className="p-4 bg-bg rounded-xs border border-line space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-accent-navy">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-accent-terracotta" />
                    <span>{activeRecommendation.tierLabel} Fit Guidance</span>
                  </span>
                  <span className="text-ink-muted font-normal">
                    Score: {activeRecommendation.matchScore}/100
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed font-light">
                  {activeRecommendation.placementNote}
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-line/60">
                  <div>
                    <span className="text-ink-muted block">Bare Floor Border (Length):</span>
                    <span className="font-semibold text-ink">{activeRecommendation.clearanceLengthFt}</span>
                  </div>
                  <div>
                    <span className="text-ink-muted block">Bare Floor Border (Width):</span>
                    <span className="font-semibold text-ink">{activeRecommendation.clearanceWidthFt}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Visualizer SVG + Sizing Tabs + Actions (7 Cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Sizing Tier Tabs: Best Fit / Cozy / Statement */}
            {!recommendationResult.noFit && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div className="flex items-center gap-2" role="tablist" aria-label="Rug proportion options">
                  {recommendationResult.bestFit && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedTier === "best"}
                      onClick={() => setSelectedTier("best")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                        selectedTier === "best"
                          ? "bg-accent-navy text-white shadow-xs font-semibold"
                          : "bg-surface-raised text-ink-muted hover:text-ink border border-line"
                      }`}
                    >
                      <Sparkles className="w-3 h-3 text-accent-terracotta" />
                      <span>Best Fit ({recommendationResult.bestFit.size_ft} ft)</span>
                    </button>
                  )}

                  {recommendationResult.cozyFit && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedTier === "cozy"}
                      onClick={() => setSelectedTier("cozy")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                        selectedTier === "cozy"
                          ? "bg-accent-navy text-white shadow-xs font-semibold"
                          : "bg-surface-raised text-ink-muted hover:text-ink border border-line"
                      }`}
                    >
                      <span>Cozy ({recommendationResult.cozyFit.size_ft} ft)</span>
                    </button>
                  )}

                  {recommendationResult.statementFit && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedTier === "statement"}
                      onClick={() => setSelectedTier("statement")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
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
            <div className="relative bg-bg rounded-xs border border-line p-3 sm:p-5 flex flex-col items-center justify-center min-h-[340px]">
              {recommendationResult.noFit ? (
                /* No-fit fallback message with custom size quote CTA */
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
                  <div className="pt-2">
                    <Link
                      href={customInquiryUrl}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink hover:bg-accent-navy text-bg text-xs font-semibold transition-colors shadow-xs"
                    >
                      <span>Request Custom Sizing Quote</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                /* Interactive To-Scale SVG */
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
                />
              )}

              {/* Live ARIA announcement region */}
              <div className="sr-only" aria-live="polite">
                {activeRecommendation
                  ? `Recommended size for ${ROOM_DEFAULTS[roomType].label} is ${activeRecommendation.size_ft} ft (${activeRecommendation.size_cm} cm). Leaving ${activeRecommendation.clearanceWidthCm} cm of bare floor.`
                  : "No standard size fits your custom room dimensions."}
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
                      Use This Size ({activeRecommendation.size_ft} ft)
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
                    {appliedFeedback} — Scrolled to product selector above ✓
                  </div>
                )}

                {/* Custom Size link fallback */}
                <div className="text-center pt-1 text-xs text-ink-muted">
                  <span>Need an exact wall-to-wall or bespoke cut? </span>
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
                {isAr ? "جدول المقاسات القياسية والمناسبات المعمارية" : "Standard Atelier Dimensions & Room Proportions"}
              </h3>
              <p className="text-xs text-ink-muted font-light mt-0.5">
                Every authentic Knotiq rug is woven to strict imperial and metric tolerances. Inspect standard scale pairings below:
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
                  <th className="py-2.5 px-3">Ideal Placement</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 font-light text-ink">
                {parsedProductSizes.slice(0, 10).map((sz, idx) => {
                  let idealPlacement = "Living conversation area, bedroom, or dining suite";
                  if (sz.isRound) idealPlacement = "Dining round tables, nursery, foyer statement";
                  else if (sz.isRunner) idealPlacement = "Hallway, corridor, kitchen gallery, bedside";
                  else if (sz.lengthFt <= 5) idealPlacement = "Accent space, entryway, bedside comfort";
                  else if (sz.lengthFt <= 8) idealPlacement = "Compact living room, queen bed (under foot)";
                  else if (sz.lengthFt <= 10) idealPlacement = "Standard 3-seater living room, queen/king bed";
                  else idealPlacement = "Grand salon, formal 8+ dining table, open architectural layout";

                  const isCurrent = activeRecommendation?.size_ft === sz.size_ft;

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
              <strong>Bespoke Dimensions:</strong> Handcrafted to your exact floor plan up to 30 ft (900 cm) seamless width.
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
