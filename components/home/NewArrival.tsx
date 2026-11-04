"use client";

import React, { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useTranslations } from "@/lib/i18n/context";

interface ArrivalItem {
  id: number | string;
  title: string;
  description: string;
  link: string;
  image: string;
  hoverImage?: string;
  price?: number | string;
}

interface NewArrivalsProps {
  items: ArrivalItem[];
}

const NewArrivals: React.FC<NewArrivalsProps> = ({ items }) => {
  const tHome = useTranslations("home");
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

  if (!items || items.length === 0) return null;

  return (
    <section className="py-20 lg:py-24 bg-surface border-t border-line overflow-hidden w-full max-w-full">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 w-full max-w-full">

        {/* 1. Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
          <div className="max-w-xl">
            <span className="text-eyebrow text-ink-muted block mb-2 font-sans">
              {tHome("newArrivals.eyebrow")}
            </span>
            <h2 className="text-display-2 font-serif text-ink font-medium leading-tight">
              {tHome("newArrivals.title")}
            </h2>
            <p className="mt-2.5 text-body text-ink-muted max-w-md">
              {tHome("newArrivals.subtitle")}
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="hidden lg:flex gap-3">
            <button
              onClick={() => scroll("left")}
              className="w-11 h-11 rounded-xs border border-line bg-bg flex items-center justify-center transition-colors hover:bg-ink hover:text-white hover:border-ink cursor-pointer"
              aria-label="Scroll new arrivals left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => scroll("right")}
              className="w-11 h-11 rounded-xs border border-line bg-bg flex items-center justify-center transition-colors hover:bg-ink hover:text-white hover:border-ink cursor-pointer"
              aria-label="Scroll new arrivals right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Slider Container */}
        <div className="relative group/slider w-full max-w-full min-w-0">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-6 snap-x snap-mandatory w-full max-w-full"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {items.map((item) => (
              <Link
                key={item.id}
                href={item.link}
                className="group relative shrink-0 snap-start w-[80vw] sm:w-[48vw] md:w-80 lg:w-87.5 rounded-xs overflow-hidden border border-line bg-bg"
              >
                {/* Image Container - Aspect 4/5 */}
                <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
                  <Image
                    src={getOptimizedImageUrl(item.image, { width: 800 })}
                    alt={item.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 80vw, (max-width: 768px) 48vw, 350px"
                    quality={80}
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-65 group-hover:opacity-75 transition-opacity duration-300" />
                  
                  {/* Subtle Badge */}
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-ink text-[10px] font-medium px-2 py-0.5 rounded-xs uppercase tracking-wider shadow-xs">
                    New Arrival
                  </div>
                </div>

                {/* Text Content Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white z-10">
                  <h3 className="text-lg md:text-xl font-serif font-medium mb-1 tracking-wide line-clamp-1 group-hover:text-stone-200 transition-colors">
                    {item.title}
                  </h3>
                  
                  <p className="text-stone-200 text-xs line-clamp-1 mb-3 font-normal">
                    {item.description}
                  </p>
                  
                  {/* Reveal View Action */}
                  <div className="flex items-center gap-1.5 pt-3 border-t border-white/20 text-[11px] font-medium tracking-wider uppercase text-white group-hover:text-stone-300 transition-colors">
                    <span>View rug</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile Navigation Hint (Hidden on desktop pointer devices) */}
        <div className="flex flex-col items-center justify-center mt-4 lg:hidden">
          <p className="text-ink-muted text-xs mb-4">Swipe to explore &rarr;</p>
          <Link
            href="/rugs"
            className="inline-flex items-center justify-center h-11 px-7 border border-line bg-bg text-ink text-xs font-medium uppercase tracking-wider rounded-xs hover:bg-ink hover:text-white transition-colors"
          >
            View all arrivals
          </Link>
        </div>

      </div>
    </section>
  );
};

export default NewArrivals;