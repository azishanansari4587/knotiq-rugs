"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react"; 
import Link from "next/link";
import { getOptimizedImageUrl } from "@/lib/image-utils";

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

const CategoryGrid: React.FC<CategoryGridProps> = ({ categories }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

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
      <div className="max-w-350 mx-auto px-6 lg:px-12">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div className="max-w-xl">
            <span className="text-amber-700 text-xs font-bold tracking-[0.2em] uppercase mb-2 block">
              Curated Collections
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
              Shop by Category
            </h2>
          </div>
          
          {/* 🔥 ATTRACTIVE NAVIGATION BUTTONS */}
          <div className="hidden lg:flex gap-4">
            
            {/* Left Button */}
            <button
              onClick={() => scroll("left")}
              className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl cursor-pointer"
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:-translate-x-1" />
            </button>

            {/* Right Button */}
            <button
              onClick={() => scroll("right")}
              className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl cursor-pointer"
              aria-label="Scroll right"
            >
              <ArrowRight className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:translate-x-1" />
            </button>

          </div>
        </div>

        {/* Scrollable Container */}
        <div className="relative group/slider">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-10 snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="group relative shrink-0 snap-start w-[65vw] sm:w-[45vw] md:w-[350px] lg:w-[400px]"
              >
                {/* Image Container */}
                <div className="relative aspect-5/4 overflow-hidden rounded-lg bg-stone-200">
                  <Image
                    src={getOptimizedImageUrl(category.imageUrl, { width: 800 })}
                    alt={category.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 65vw, (max-width: 768px) 45vw, (max-width: 1024px) 350px, 400px"
                    quality={75}
                    className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                  
                  {/* Gradients & Overlays */}
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                  <div className="absolute inset-4 border border-white/20 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity duration-700 scale-95 group-hover:scale-100" />
                </div>

                {/* Text Content */}
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 text-white translate-y-0 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="text-xl md:text-3xl font-serif font-medium mb-1 md:mb-2 tracking-wide">
                    {category.name}
                  </h3>
                  
                  <div className="flex items-center gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-500">
                    <span className="text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase text-amber-200">
                      Explore
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-200" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile / Tablet Navigation Hint */}
        <div className="flex lg:hidden justify-center mt-4 text-stone-600 text-sm animate-pulse motion-reduce:animate-none">
           <span>Swipe to explore &rarr;</span>
        </div>

      </div>
    </section>
  );
};

export default CategoryGrid;