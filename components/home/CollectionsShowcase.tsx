"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useTranslations } from "@/lib/i18n/context";

interface CollectionProps {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  description: string | null;
}

interface CollectionsShowcaseProps {
  collections: CollectionProps[];
}

export default function CollectionsShowcase({ collections }: CollectionsShowcaseProps) {
  const tHome = useTranslations("home");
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

  // Helper to remove redundant repetition of the word "Collection" from tile labels
  const getCleanCollectionName = (name: string): string => {
    return name
      .replace(/\s+collections?$/i, "")
      .replace(/collection/i, "")
      .trim();
  };

  return (
    <section className="py-16 sm:py-24 bg-surface border-b border-line overflow-hidden w-full max-w-full">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 w-full max-w-full">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 sm:mb-14 gap-4">
          <div className="max-w-xl">
            <span className="text-eyebrow text-ink-muted block mb-2">
              {tHome("collections.eyebrow")}
            </span>
            <h2 className="text-display-2 font-serif text-ink leading-tight">
              {tHome("collections.title")}
            </h2>
            <p className="text-body text-ink-muted mt-2">
              {tHome("collections.subtitle")}
            </p>
          </div>
          
          {/* Arrow Buttons (Desktop) */}
          <div className="hidden lg:flex gap-2.5">
            <button
              onClick={() => scroll("left")}
              className="w-11 h-11 rounded-xs border border-line bg-bg hover:border-ink hover:bg-surface-raised flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Previous collection"
            >
              <ArrowLeft className="w-4 h-4 text-ink" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="w-11 h-11 rounded-xs border border-line bg-bg hover:border-ink hover:bg-surface-raised flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Next collection"
            >
              <ArrowRight className="w-4 h-4 text-ink" />
            </button>
          </div>
        </div>

        {/* Scrollable Container with 4:5 Aspect Ratios */}
        <div className="relative w-full max-w-full min-w-0">
          <div
            ref={scrollRef}
            className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory w-full max-w-full"
          >
            {collections.map((collection) => {
              const displayName = getCleanCollectionName(collection.name);

              return (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className="group relative shrink-0 snap-start w-[68vw] sm:w-[42vw] md:w-[320px] lg:w-[340px] block rounded-xs overflow-hidden border border-line bg-surface transition-all duration-300 hover:shadow-md"
                >
                  {/* Image Container with 4:5 Aspect Ratio */}
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone-200">
                    {collection.imageUrl ? (
                      <Image
                        src={getOptimizedImageUrl(collection.imageUrl, { width: 700, quality: 80 })}
                        alt={collection.name}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 68vw, (max-width: 1024px) 42vw, 340px"
                        className="object-cover transition-transform duration-700 group-hover:scale-103"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-ink-muted italic font-serif">
                        Atelier Curation
                      </div>
                    )}
                    
                    {/* Consistent Luxury Vignette */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent group-hover:from-black/90 transition-colors duration-300" />
                  </div>

                  {/* Clean Content Overlay (Stripped redundant "Collection" repetition) */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white z-10">
                    <h3 className="text-xl sm:text-2xl font-serif font-medium text-white mb-2 leading-snug">
                      {displayName}
                    </h3>
                    
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/90 group-hover:text-white transition-colors">
                      <span>Explore collection</span>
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