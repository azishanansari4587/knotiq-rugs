"use client";

import React, { useRef } from "react";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react"; // Icons updated
import Image from "next/image";
import Link from "next/link";
import { getOptimizedImageUrl } from "@/lib/image-utils";

interface ArrivalItem {
  id: number | string;
  title: string;
  description: string;
  link: string;
  image: string;
  hoverImage?: string; // Optional rakha hai agar use na ho
  price?: number | string; // Price add kar sakte ho agar data mein hai
}

interface NewArrivalsProps {
  items: ArrivalItem[];
}

const NewArrivals: React.FC<NewArrivalsProps> = ({ items }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll Logic (Consistent with other components)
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
    <section className="py-18 ">
      <div className="max-w-350 mx-auto px-6 lg:px-12">

        {/* ==========================
            1. HEADER SECTION
           ========================== */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div className="max-w-xl">
            <span className="text-amber-700 text-xs font-bold tracking-[0.2em] uppercase mb-2 block">
              Fresh From The Loom
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
              New Arrivals
            </h2>
            <p className="mt-3 text-stone-600 font-light max-w-md">
              Discover our latest masterpieces, freshly knotted and ready to adorn your home.
            </p>
          </div>

          {/* NAVIGATION BUTTONS (Magnetic Style) */}
          <div className="hidden lg:flex gap-4">
            <button
              onClick={() => scroll("left")}
              className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl cursor-pointer"
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:-translate-x-1" />
            </button>

            <button
              onClick={() => scroll("right")}
              className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl cursor-pointer"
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
            {items.map((item) => (
              <Link
                key={item.id}
                href={item.link}
                className="group relative shrink-0 snap-start w-[85vw] sm:w-[45vw] md:w-87.5 lg:w-100"
              >
                {/* Image Container - Aspect [3/4] */}
                <div className="relative aspect-3/4 overflow-hidden rounded-lg bg-stone-200">
                  <Image
                    src={getOptimizedImageUrl(item.image, { width: 800 })}
                    alt={item.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 85vw, (max-width: 768px) 45vw, (max-width: 1024px) 350px, 400px"
                    quality={75}
                    className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />

                  {/* Inner Border (Luxury Touch) */}
                  <div className="absolute inset-4 border border-white/20 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity duration-700 scale-95 group-hover:scale-100 pointer-events-none" />
                  
                  {/* New Badge (Optional) */}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur text-stone-900 text-[10px] font-bold px-3 py-1 rounded-sm uppercase tracking-widest shadow-sm">
                    New
                  </div>
                </div>

                {/* Text Content Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="text-2xl font-serif font-medium mb-1 tracking-wide">
                    {item.title}
                  </h3>
                  
                  {/* Description or Price */}
                  <p className="text-stone-300 text-sm line-clamp-1 mb-4 opacity-90 font-light">
                    {item.description}
                  </p>
                  
                  {/* Reveal View Button */}
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0 border-t border-white/20 pt-4">
                    <span className="text-xs font-bold tracking-[0.2em] uppercase text-amber-200">
                      View Product
                    </span>
                    <ShoppingBag className="w-4 h-4 text-amber-200" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile / Tablet Navigation Hint */}
        <div className="flex flex-col items-center justify-center mt-6 lg:hidden">
            <p className="text-stone-600 text-sm animate-pulse motion-reduce:animate-none mb-4">Swipe to explore &rarr;</p>
             {/* Mobile View All Button */}
            <Link
            href="/rugs"
            className="min-h-11 inline-flex items-center gap-2 px-8 py-3 border border-stone-300 rounded-full text-stone-700 font-medium hover:bg-stone-900 hover:text-white transition-all duration-300 text-xs uppercase tracking-widest"
          >
            View All Arrivals
          </Link>
        </div>

      </div>
    </section>
  );
};

export default NewArrivals;