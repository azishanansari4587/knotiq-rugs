"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react"; 
import { Link } from "@/lib/i18n/navigation";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useTranslations } from "@/lib/i18n/context";

interface Category {
  id: string;
  name: string;
  imageUrl: string;
  slug: string;
  description?: string;
}

interface CategoryGridProps {
  categories: Category[];
}

const WEAVE_NAME_MAP: Record<string, string> = {
  "hand-knotted-rugs": "handKnotted",
  "hand-tufted-rugs": "handTufted",
  "hand-loom-rugs": "handLoom",
  "flat-weave-rugs": "flatWeave",
};

export default function CategoryGrid({ categories }: CategoryGridProps) {
  const tHome = useTranslations("home");
  const tNav = useTranslations("nav");
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 360;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Curate 4 core construction weaves
  const constructionCategories = categories.length > 0 ? categories.slice(0, 4) : [
    {
      id: "1",
      name: "Hand-Knotted Rugs",
      slug: "hand-knotted-rugs",
      imageUrl: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "2",
      name: "Hand-Tufted Rugs",
      slug: "hand-tufted-rugs",
      imageUrl: "https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "3",
      name: "Hand-Loom Rugs",
      slug: "hand-loom-rugs",
      imageUrl: "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "4",
      name: "Flat-Weave Rugs",
      slug: "flat-weave-rugs",
      imageUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=800&auto=format&fit=crop",
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-bg border-b border-line overflow-hidden w-full max-w-full">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 w-full max-w-full">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 sm:mb-14 gap-4">
          <div className="max-w-xl">
            <span className="text-eyebrow text-ink-muted block mb-2">
              {tHome("categories.eyebrow")}
            </span>
            <h2 className="text-display-2 font-serif text-ink leading-tight">
              {tHome("categories.title")}
            </h2>
            <p className="text-body text-ink-muted mt-2">
              {tHome("categories.subtitle")}
            </p>
          </div>
          
          {/* Arrow Navigation (Desktop only) */}
          <div className="hidden lg:flex gap-2.5">
            <button
              onClick={() => scroll("left")}
              className="w-11 h-11 rounded-xs border border-line bg-surface hover:border-ink hover:bg-surface-raised flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Previous construction"
            >
              <ArrowLeft className="w-4 h-4 text-ink" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="w-11 h-11 rounded-xs border border-line bg-surface hover:border-ink hover:bg-surface-raised flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Next construction"
            >
              <ArrowRight className="w-4 h-4 text-ink" />
            </button>
          </div>
        </div>

        {/* 4-Column Grid on Desktop / Smooth snap scroll on mobile */}
        <div className="relative w-full max-w-full min-w-0">
          <div
            ref={scrollRef}
            className="flex lg:grid lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory w-full max-w-full"
          >
            {constructionCategories.map((category) => {
              const key = WEAVE_NAME_MAP[category.slug];
              const cleanTitle = key ? tNav(`construction.${key}`) : category.name;

              return (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="group relative shrink-0 snap-start w-[72vw] sm:w-[45vw] lg:w-auto block rounded-xs overflow-hidden border border-line bg-surface transition-all duration-300 hover:shadow-md"
                >
                  {/* Image Container with 4:5 Aspect Ratio */}
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone-200">
                    <Image
                      src={getOptimizedImageUrl(category.imageUrl, { width: 800, quality: 80 })}
                      alt={cleanTitle}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 72vw, (max-width: 1024px) 45vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-103"
                    />
                    
                    {/* Consistent Luxury Vignette */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent group-hover:from-black/90 transition-colors duration-300" />
                  </div>

                  {/* Clean Text Content (Single Title, One Subtle Arrow) */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white z-10">
                    <h3 className="text-xl sm:text-2xl font-serif font-medium text-white mb-2 leading-snug">
                      {cleanTitle}
                    </h3>
                    
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/90 group-hover:text-white transition-colors">
                      <span>Explore craft</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}