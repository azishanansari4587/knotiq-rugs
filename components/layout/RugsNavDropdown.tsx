"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Compass, ShieldCheck, Ruler, ArrowUpRight } from "lucide-react";
import { getCategories } from "@/actions/category";
import { RUG_FILTER_SHAPE_SIZES } from "@/lib/rug-sizes";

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

// Exact Styles from FilterSidebar (filterOptions.styles)
const FILTER_STYLES = [
  "Contemporary",
  "Traditional",
  "Transitional",
  "Modern",
  "Bohemian",
  "Vintage",
  "Shag",
  "Indoor/Outdoor",
  "Machine Washable",
];

// Popular Materials from FilterSidebar (filterOptions.materials)
const FILTER_MATERIALS = [
  { name: "100% Wool", value: "Wool" },
  { name: "Wool Blend", value: "Wool Blend" },
  { name: "Natural Jute", value: "Jute" },
  { name: "Pure Cotton", value: "Cotton" },
  { name: "Viscose & Silk Touch", value: "Viscose" },
  { name: "Performance Fibers", value: "Polypropylene" },
];

export default function RugsNavDropdown({ onClose }: RugsNavDropdownProps) {
  const [weaves, setWeaves] = useState<any[]>(DEFAULT_WEAVE_CATEGORIES);

  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const data = await getCategories();
        if (isMounted && data && data.length > 0) {
          const rugCats = data.filter(
            (c: any) =>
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
    <div className="w-full bg-white text-stone-900 border-t border-b border-stone-200/90 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.14)] transition-all">
      {/* Main Mega Menu Columns */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-9">
        <div className="grid grid-cols-12 gap-7 lg:gap-9">
          
          {/* Column 1: SHOP BY WEAVE (Construction) */}
          <div className="col-span-2">
            <div className="pb-2.5 mb-3.5 border-b border-stone-100 flex items-center justify-between">
              <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-stone-900 font-sans">
                Shop By Weave
              </h4>
            </div>
            <ul className="space-y-2">
              {weaves.slice(0, 5).map((category) => (
                <li key={category.slug || category.name}>
                  <Link
                    href={`/category/${category.slug}`}
                    onClick={onClose}
                    className="group flex items-center justify-between text-[13px] text-stone-600 hover:text-stone-950 font-normal py-0.5 transition-colors"
                  >
                    <span className="group-hover:translate-x-1 transition-transform duration-200">
                      {category.name.replace(/ Rugs?$/i, "")} Rugs
                    </span>
                    {category.badge && (
                      <span className="text-[9px] font-medium tracking-wider uppercase px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200 group-hover:bg-amber-50 group-hover:text-amber-800 group-hover:border-amber-200 transition-colors">
                        {category.badge}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  href="/rugs"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 hover:text-amber-800 underline underline-offset-4 transition-colors"
                >
                  View All Rugs
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: SHOP BY STYLE (Directly from FilterSidebar) */}
          <div className="col-span-2">
            <div className="pb-2.5 mb-3.5 border-b border-stone-100">
              <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-stone-900 font-sans">
                Shop By Style
              </h4>
            </div>
            <ul className="space-y-1.5">
              {FILTER_STYLES.map((style) => (
                <li key={style}>
                  <Link
                    href={`/rugs?style=${encodeURIComponent(style)}`}
                    onClick={onClose}
                    className="group block text-[13px] text-stone-600 hover:text-stone-950 font-normal py-0.5 transition-colors"
                  >
                    <span className="inline-block group-hover:translate-x-1 transition-transform duration-200">
                      {style}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: SHOP BY SHAPE & SIZE (Directly from FilterSidebar) */}
          <div className="col-span-3">
            <div className="pb-2.5 mb-3.5 border-b border-stone-100">
              <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-stone-900 font-sans">
                Shape &amp; Size
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Group 1: Rectangular */}
              <div>
                <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
                  {RUG_FILTER_SHAPE_SIZES[0].shape}
                </h5>
                <ul className="space-y-1.5">
                  {RUG_FILTER_SHAPE_SIZES[0].sizes.map((item) => (
                    <li key={item.value}>
                      <Link
                        href={`/rugs?size=${encodeURIComponent(item.value)}`}
                        onClick={onClose}
                        className="group flex items-baseline text-[13px] text-stone-600 hover:text-stone-950 font-normal py-0.5 transition-colors"
                      >
                        <span className="inline-flex items-baseline group-hover:translate-x-0.5 transition-transform duration-200">
                          <span className="text-stone-700 group-hover:text-stone-950 font-medium">
                            {item.ft}
                          </span>
                          <span className="text-[11px] text-stone-400 group-hover:text-stone-600 font-normal ml-1.5 whitespace-nowrap">
                            ({item.cm})
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Group 2: Round & Custom */}
              <div className="flex flex-col justify-between">
                <div>
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
                    {RUG_FILTER_SHAPE_SIZES[1].shape}
                  </h5>
                  <ul className="space-y-1.5">
                    {RUG_FILTER_SHAPE_SIZES[1].sizes.map((item) => (
                      <li key={item.value}>
                        <Link
                          href={`/rugs?size=${encodeURIComponent(item.value)}`}
                          onClick={onClose}
                          className="group flex items-baseline text-[13px] text-stone-600 hover:text-stone-950 font-normal py-0.5 transition-colors"
                        >
                          <span className="inline-flex items-baseline group-hover:translate-x-0.5 transition-transform duration-200">
                            <span className="text-stone-700 group-hover:text-stone-950 font-medium">
                              {item.ft}
                            </span>
                            <span className="text-[11px] text-stone-400 group-hover:text-stone-600 font-normal ml-1.5 whitespace-nowrap">
                              ({item.cm})
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 mt-3 border-t border-stone-100">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                    Bespoke
                  </h5>
                  <Link
                    href="/customize-inquiry"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-stone-900 hover:text-amber-800 underline underline-offset-4 transition-colors"
                  >
                    Custom Sizing
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: SHOP BY MATERIAL (From FilterSidebar) */}
          <div className="col-span-2">
            <div className="pb-2.5 mb-3.5 border-b border-stone-100">
              <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-stone-900 font-sans">
                Material &amp; Fiber
              </h4>
            </div>
            <ul className="space-y-1.5">
              {FILTER_MATERIALS.map((mat) => (
                <li key={mat.value}>
                  <Link
                    href={`/rugs?material=${encodeURIComponent(mat.value)}`}
                    onClick={onClose}
                    className="group block text-[13px] text-stone-600 hover:text-stone-950 font-normal py-0.5 transition-colors"
                  >
                    <span className="inline-block group-hover:translate-x-1 transition-transform duration-200">
                      {mat.name}
                    </span>
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  href="/about"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 hover:text-amber-800 underline underline-offset-4 transition-colors"
                >
                  Fibre Guide
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: EDITORIAL SHOWCASE (Loloi Visual Spotlight Card) */}
          <div className="col-span-3">
            <Link
              href="/category/hand-knotted-rugs"
              onClick={onClose}
              className="group flex flex-col justify-between p-4 rounded-xl bg-stone-50 hover:bg-stone-100/90 border border-stone-200/70 transition-all duration-300 h-full"
            >
              <div>
                <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden mb-3.5 bg-stone-200">
                  <Image
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=700&auto=format&fit=crop"
                    alt="Hand-Knotted Rug Collection"
                    fill
                    sizes="280px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 left-2.5 text-[9px] font-semibold uppercase tracking-widest bg-stone-900/85 backdrop-blur-xs text-white px-2 py-0.5 rounded">
                    Heirloom
                  </span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                  Featured Curation
                </span>
                <h5 className="font-serif text-base font-semibold text-stone-900 group-hover:text-amber-800 transition-colors mt-0.5 leading-snug">
                  The Hand-Knotted Edit
                </h5>
                <p className="text-[12px] text-stone-500 font-light mt-1 line-clamp-2 leading-relaxed">
                  Tied knot-by-knot in Bhadohi. Up to 300 knots/sq. inch with pure wool &amp; silk.
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-stone-200/60 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-stone-900 group-hover:text-amber-800 transition-colors">
                  Explore Hand-Knotted
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
                <span className="text-[10px] font-medium text-stone-400">
                  Direct from Looms
                </span>
              </div>
            </Link>
          </div>

        </div>
      </div>

      {/* Bottom Quiet-Luxury Benefits Ribbon (Like Loloi / Luxury Rug Brands) */}
      <div className="bg-[#FAF9F5] border-t border-stone-200/70 py-3 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[12px] text-stone-600">
          <div className="flex flex-wrap items-center gap-6 lg:gap-10">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-stone-900" />
              <span>Complimentary Insured Worldwide Delivery</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-stone-900" />
              <span>Direct From Bhadohi Master Looms &bull; Fair Trade</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Ruler className="w-3.5 h-3.5 text-stone-900" />
              <span>Any Custom Size or Palette Upon Request</span>
            </span>
          </div>

          <Link
            href="/rugs"
            onClick={onClose}
            className="group inline-flex items-center gap-2 text-[12px] font-semibold text-stone-900 hover:text-amber-800 transition-colors"
          >
            <span>Explore All Handcrafted Rugs</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
