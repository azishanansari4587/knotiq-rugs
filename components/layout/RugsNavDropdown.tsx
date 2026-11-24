"use client";

import React, { useState, useEffect } from "react";
import { Link } from "@/lib/i18n/navigation";
import Image from "next/image";
import { ArrowRight, Compass, ShieldCheck, Ruler, ArrowUpRight } from "lucide-react";
import { getCategories } from "@/actions/category";
import { RUG_FILTER_SHAPE_SIZES } from "@/lib/rug-sizes";
import { useTranslations } from "@/lib/i18n/context";

interface RugsNavDropdownProps {
  onClose?: () => void;
}

// Fallback rug categories (weaves)
const DEFAULT_WEAVE_CATEGORIES = [
  {
    name: "Hand-Knotted Rugs",
    slug: "hand-knotted-rugs",
    badge: "Heirloom",
  },
  {
    name: "Hand-Tufted Rugs",
    slug: "hand-tufted-rugs",
    badge: "Plush",
  },
  {
    name: "Hand-Loom Rugs",
    slug: "hand-loom-rugs",
  },
  {
    name: "Flat-Weave Rugs",
    slug: "flat-weave-rugs",
  },
  {
    name: "Hand-Hooked Rugs",
    slug: "hand-hooked-rugs",
  },
];

// Curated styles
const FILTER_STYLES = [
  "Contemporary",
  "Traditional",
  "Transitional",
  "Modern Abstract",
  "Bohemian",
  "Vintage Minimal",
  "Shag & Textured",
  "Solid & Ribbed",
];

// Curated fibers
const FILTER_MATERIALS = [
  { name: "100% New Zealand Wool", value: "Wool" },
  { name: "Organic Jute & Hemp", value: "Jute" },
  { name: "Pure Cotton Flatweaves", value: "Cotton" },
  { name: "Silk Touch & Bamboo Viscose", value: "Viscose" },
  { name: "Performance Blends", value: "Polypropylene" },
];

const STYLE_KEY_MAP: Record<string, string> = {
  "Contemporary": "contemporary",
  "Traditional": "traditional",
  "Transitional": "transitional",
  "Modern Abstract": "modernAbstract",
  "Bohemian": "bohemian",
  "Vintage Minimal": "vintageMinimal",
  "Shag & Textured": "shagTextured",
  "Solid & Ribbed": "solidRibbed",
};

const FIBER_KEY_MAP: Record<string, string> = {
  "Wool": "wool",
  "Jute": "jute",
  "Cotton": "cotton",
  "Viscose": "viscose",
  "Polypropylene": "blends",
};

const WEAVE_KEY_MAP: Record<string, string> = {
  "hand-knotted-rugs": "handKnotted",
  "hand-tufted-rugs": "handTufted",
  "hand-loom-rugs": "handLoom",
  "flat-weave-rugs": "flatWeave",
  "hand-hooked-rugs": "handHooked",
};

export default function RugsNavDropdown({ onClose }: RugsNavDropdownProps) {
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [weaves, setWeaves] = useState<any[]>(DEFAULT_WEAVE_CATEGORIES);

  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const data = await getCategories();
        if (isMounted && data && data.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const rugCats = data.filter((c: any) =>
            c.name.toLowerCase().includes("rug") ||
            c.slug.toLowerCase().includes("rug")
          );
          if (rugCats.length > 0) {
            setWeaves(rugCats);
          }
        }
      } catch (err) {
        console.error("Failed to load rug categories for nav:", err);
      }
    }
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="w-full bg-bg text-ink border-t border-b border-line shadow-xl transition-all">
      {/* Main Mega Menu Columns */}
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-8">
        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          
          {/* Column 1: CONSTRUCTION / WEAVE */}
          <div className="col-span-2">
            <div className="pb-2.5 mb-3.5 border-b border-line flex items-center justify-between">
              <h4 className="text-eyebrow text-ink">
                {tNav("construction.title")}
              </h4>
            </div>
            <ul className="space-y-2">
              {weaves.slice(0, 5).map((category) => (
                <li key={category.slug || category.name}>
                  <Link
                    href={`/category/${category.slug}`}
                    onClick={onClose}
                    className="group flex items-center justify-between text-[13px] text-ink-muted hover:text-ink font-normal py-0.5 transition-colors"
                  >
                    <span className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200">
                      {WEAVE_KEY_MAP[category.slug] ? tNav(`construction.${WEAVE_KEY_MAP[category.slug]}`) : category.name}
                    </span>
                    {category.badge && (
                      <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded-xs bg-surface text-ink-muted border border-line group-hover:text-ink transition-colors">
                        {category.badge === "Heirloom" ? tNav("construction.heirloomBadge") : category.badge === "Plush" ? tNav("construction.plushBadge") : category.badge}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  href="/rugs"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-navy hover:underline transition-colors"
                >
                  <span>{tCommon("viewAll")} {tNav("rugs")}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: STYLE */}
          <div className="col-span-2">
            <div className="pb-2.5 mb-3.5 border-b border-line">
              <h4 className="text-eyebrow text-ink">
                {tNav("style.title")}
              </h4>
            </div>
            <ul className="space-y-1.5">
              {FILTER_STYLES.map((style) => (
                <li key={style}>
                  <Link
                    href={`/rugs?style=${encodeURIComponent(style)}`}
                    onClick={onClose}
                    className="group block text-[13px] text-ink-muted hover:text-ink font-normal py-0.5 transition-colors"
                  >
                    <span className="inline-block group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200">
                      {STYLE_KEY_MAP[style] ? tNav(`style.${STYLE_KEY_MAP[style]}`) : style}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: SHAPE & SIZE */}
          <div className="col-span-3">
            <div className="pb-2.5 mb-3.5 border-b border-line">
              <h4 className="text-eyebrow text-ink">
                {tNav("sizes.title")}
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Rectangular */}
              <div>
                <h5 className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-2 font-sans">
                  Standard Room
                </h5>
                <ul className="space-y-1.5">
                  {RUG_FILTER_SHAPE_SIZES[0].sizes.map((item) => (
                    <li key={item.value}>
                      <Link
                        href={`/rugs?size=${encodeURIComponent(item.value)}`}
                        onClick={onClose}
                        className="group flex items-baseline text-[13px] text-ink-muted hover:text-ink font-normal py-0.5 transition-colors"
                      >
                        <span className="inline-flex items-baseline group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform duration-200 tabular-nums">
                          <span className="text-ink font-medium">
                            {item.ft}
                          </span>
                          <span className="text-[11px] text-ink-muted ms-1.5 whitespace-nowrap">
                            ({item.cm})
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bespoke Custom */}
              <div className="flex flex-col justify-between">
                <div>
                  <h5 className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-2 font-sans">
                    Round &amp; Runner
                  </h5>
                  <ul className="space-y-1.5">
                    {RUG_FILTER_SHAPE_SIZES[1].sizes.map((item) => (
                      <li key={item.value}>
                        <Link
                          href={`/rugs?size=${encodeURIComponent(item.value)}`}
                          onClick={onClose}
                          className="group flex items-baseline text-[13px] text-ink-muted hover:text-ink font-normal py-0.5 transition-colors"
                        >
                          <span className="inline-flex items-baseline group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform duration-200 tabular-nums">
                            <span className="text-ink font-medium">
                              {item.ft}
                            </span>
                            <span className="text-[11px] text-ink-muted ms-1.5 whitespace-nowrap">
                              ({item.cm})
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 mt-3 border-t border-line">
                  <h5 className="text-[11px] font-semibold text-ink uppercase tracking-wider mb-1 font-sans">
                    Bespoke Commission
                  </h5>
                  <Link
                    href="/customize-inquiry"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent-navy hover:underline transition-colors"
                  >
                    <span>{tNav("construction.customSizing")}</span>
                    <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: FIBER & PALETTE */}
          <div className="col-span-2">
            <div className="pb-2.5 mb-3.5 border-b border-line">
              <h4 className="text-eyebrow text-ink">
                {tNav("fiber.title")}
              </h4>
            </div>
            <ul className="space-y-1.5">
              {FILTER_MATERIALS.map((mat) => (
                <li key={mat.value}>
                  <Link
                    href={`/rugs?material=${encodeURIComponent(mat.value)}`}
                    onClick={onClose}
                    className="group block text-[13px] text-ink-muted hover:text-ink font-normal py-0.5 transition-colors"
                  >
                    <span className="inline-block group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200">
                      {FIBER_KEY_MAP[mat.value] ? tNav(`fiber.${FIBER_KEY_MAP[mat.value]}`) : mat.name}
                    </span>
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  href="/about"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-navy hover:underline transition-colors"
                >
                  <span>Wool &amp; Fiber Guide</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: EDITORIAL SHOWCASE */}
          <div className="col-span-3">
            <Link
              href="/category/hand-knotted-rugs"
              onClick={onClose}
              className="group flex flex-col justify-between p-4 rounded-xs bg-surface border border-line transition-all duration-300 h-full hover:border-ink"
            >
              <div>
                <div className="relative w-full aspect-[16/10] rounded-xs overflow-hidden mb-3 bg-stone-200">
                  <Image
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=700&auto=format&fit=crop"
                    alt="Illustrative hand-knotted interior styling"
                    fill
                    sizes="280px"
                    className="object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 start-2.5 text-[10px] font-semibold uppercase tracking-wider bg-surface-dark/90 text-ink-on-dark px-2 py-0.5 rounded-xs">
                    Heirloom Craft
                  </span>
                </div>
                <span className="text-eyebrow text-ink-muted">
                  Featured Curation
                </span>
                <h5 className="font-serif text-lg font-medium text-ink transition-colors mt-0.5 leading-snug">
                  The Hand-Knotted Edit
                </h5>
                <p className="text-[12px] text-ink-muted font-normal mt-1 line-clamp-2 leading-relaxed font-sans">
                  Tied knot-by-knot in Bhadohi. Up to 300 knots per square inch with pure New Zealand wool and botanical dyes.
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-line flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent-navy group-hover:underline transition-colors">
                  Explore Hand-Knotted
                  <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                </span>
                <span className="text-[11px] text-ink-muted">
                  Direct from Looms
                </span>
              </div>
            </Link>
          </div>

        </div>
      </div>

      {/* Benefits Ribbon */}
      <div className="bg-surface border-t border-line py-3 px-6 lg:px-12">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-6 lg:gap-8">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-ink" />
              <span>{tNav("announcements.0")}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-ink" />
              <span>{tNav("announcements.1")}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Ruler className="w-3.5 h-3.5 text-ink" />
              <span>{tNav("announcements.2")}</span>
            </span>
          </div>

          <Link
            href="/rugs"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-accent-navy transition-colors"
          >
            <span>{tCommon("viewAll")} {tNav("rugs")}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}
