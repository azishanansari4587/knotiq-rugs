"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowRight as ArrowIcon } from "lucide-react"; // ArrowIcon for card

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
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll Logic (Same as Category Grid)
  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="py-18 bg-stone-50">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        {/* ==========================
            1. HEADER SECTION
           ========================== */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div className="max-w-xl">
            <span className="text-amber-600 text-xs font-bold tracking-[0.2em] uppercase mb-2 block animate-in fade-in slide-in-from-bottom-2">
              Timeless Craftsmanship
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
              Explore Our Collections
            </h2>
          </div>
          
          {/* NAVIGATION BUTTONS (Magnetic Style) */}
          <div className="hidden md:flex gap-4">
            <button
              onClick={() => scroll("left")}
              className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl"
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:-translate-x-1" />
            </button>

            <button
              onClick={() => scroll("right")}
              className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl"
              aria-label="Scroll right"
            >
              <ArrowRight className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* ==========================
            2. SLIDER CONTAINER
           ========================== */}
        <div className="relative group/slider">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-10 snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {collections.map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                // Width same as Category Grid for consistency
                className="group relative shrink-0 snap-start w-[85vw] sm:w-[45vw] md:w-[350px] lg:w-[400px]"
              >
                {/* Image Container - Aspect [3/4] (Portrait) */}
                <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-stone-200">
                  {collection.imageUrl ? (
                    <Image
                      src={collection.imageUrl}
                      alt={collection.name}
                      fill
                      sizes="(max-width: 768px) 85vw, (max-width: 1200px) 40vw, 33vw"
                      className="object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-stone-400 italic font-serif">
                       Image Coming Soon
                    </div>
                  )}
                  
                  {/* Gradients & Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                  
                  {/* Inner Border (Luxury Touch) */}
                  <div className="absolute inset-4 border border-white/20 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity duration-700 scale-95 group-hover:scale-100" />
                </div>

                {/* Text Content Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="text-3xl font-serif font-medium mb-2 tracking-wide">
                    {collection.name}
                  </h3>
                  
                  {/* Reveal Explore Button */}
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                    <span className="text-xs font-bold tracking-[0.2em] uppercase text-amber-200">
                      View Collection
                    </span>
                    <ArrowIcon className="w-4 h-4 text-amber-200" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile Hint */}
        <div className="flex md:hidden justify-center mt-4 text-stone-400 text-sm animate-pulse">
           <span>Swipe to explore &rarr;</span>
        </div>

      </div>
    </section>
  );
}