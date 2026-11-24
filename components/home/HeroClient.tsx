"use client";

import React, { useMemo, useCallback } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useTranslations } from "@/lib/i18n/context";

interface HeroClientProps {
  data: {
    images: string | string[] | null;
    backgroundImage: string | null;
    label?: string;
    title?: string;
    description?: string;
    shopLink?: string;
    aboutLink?: string;
    buttonText?: string;
    buttonEnabled?: boolean;
  };
}

export default function HeroClient({ data }: HeroClientProps) {
  const tHome = useTranslations("home");
  // 1. Embla Carousel Configuration
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      duration: 45,
    },
    [Autoplay({ delay: 8000, stopOnInteraction: true })]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  // 2. Curated High-Res Hero Images
  const displayImages = useMemo(() => {
    let imgs: string[] = [];
    if (data.images) {
      if (Array.isArray(data.images)) {
        imgs = data.images;
      } else if (typeof data.images === "string") {
        try {
          const parsed = JSON.parse(data.images);
          if (Array.isArray(parsed)) imgs = parsed;
        } catch {
          imgs = [data.images];
        }
      }
    }
    if (imgs.length === 0 && data.backgroundImage) {
      imgs = [data.backgroundImage];
    }
    // High-resolution fallback interior scene
    if (imgs.length === 0) {
      imgs = [
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=85&w=2000&auto=format&fit=crop",
      ];
    }
    return imgs;
  }, [data.images, data.backgroundImage]);

  return (
    <section className="relative h-[85vh] min-h-[580px] sm:h-[90vh] md:h-screen w-full overflow-hidden bg-surface-dark group">
      {/* BACKGROUND PHOTOGRAPHY LAYER */}
      <div className="absolute inset-0 select-none">
        {displayImages.length > 1 ? (
          <div className="h-full w-full" ref={emblaRef}>
            <div className="flex h-full w-full touch-pan-y cursor-grab active:cursor-grabbing">
              {displayImages.map((src, index) => (
                <div className="relative flex-[0_0_100%] min-w-0 h-full w-full" key={index}>
                  <Image
                    src={getOptimizedImageUrl(src, { width: 2000, quality: 85 })}
                    alt={
                      src.includes("images.unsplash.com")
                        ? "Illustrative luxury interior styling with area rug"
                        : `Knotiq Rugs handcrafted rug interior - slide ${index + 1}`
                    }
                    fill
                    sizes="100vw"
                    className="object-cover object-center"
                    priority={index === 0}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                  {/* Subtle architectural vignette overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/35" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative h-full w-full">
            <Image
              src={getOptimizedImageUrl(displayImages[0], { width: 2000, quality: 85 })}
              alt="Knotiq Rugs handcrafted luxury rug interior in Bhadohi"
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority
              fetchPriority="high"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/35" />
          </div>
        )}
      </div>

      {/* ARROW CONTROLS (Hidden on small touch, visible on desktop hover) */}
      {displayImages.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 hidden md:flex items-center justify-center rounded-xs border border-white/20 bg-black/30 backdrop-blur-sm text-white hover:bg-white hover:text-ink transition-all opacity-0 group-hover:opacity-100 duration-300 cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 hidden md:flex items-center justify-center rounded-xs border border-white/20 bg-black/30 backdrop-blur-sm text-white hover:bg-white hover:text-ink transition-all opacity-0 group-hover:opacity-100 duration-300 cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* BRAND CONTENT LAYER (Always rendered, center-aligned editorial) */}
      <div className="relative h-full flex flex-col items-center justify-end pb-24 sm:pb-28 md:justify-center md:pb-0 text-center px-6 z-10">
        <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
          
          {/* Eyebrow */}
          <span className="text-eyebrow text-accent-gold tracking-[0.2em] block drop-shadow-sm font-sans">
            {tHome("hero.eyebrow")}
          </span>

          {/* Single Brand H1 Line */}
          <h1 className="text-white text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-medium leading-[1.12] tracking-tight drop-shadow-md text-balance">
            {tHome("hero.title")}
          </h1>

          {/* Sub-copy (Concise, max 18 words) */}
          <p className="text-stone-200 text-sm sm:text-base md:text-lg max-w-2xl font-normal leading-relaxed drop-shadow-sm mx-auto font-sans text-pretty">
            {tHome("hero.subtitle")}
          </p>

          {/* CTAs: 1 Primary + 1 Secondary */}
          <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/rugs"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-7 bg-white hover:bg-stone-100 text-ink font-medium text-sm rounded-xs transition-colors shadow-md"
            >
              <span>{tHome("hero.exploreCta")}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>

            <Link
              href="/customize-inquiry"
              className="w-full sm:w-auto inline-flex items-center justify-center h-12 px-7 bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/40 text-white font-medium text-sm rounded-xs transition-colors"
            >
              {tHome("hero.bespokeCta")}
            </Link>
          </div>

          {/* Trade link below dual CTAs */}
          <div className="pt-2">
            <Link
              href="/trade"
              className="inline-flex items-center gap-1.5 text-xs text-stone-300 hover:text-white transition-colors underline underline-offset-4 decoration-stone-400/60 hover:decoration-white font-sans py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold focus-visible:ring-offset-2 focus-visible:ring-offset-black/50 rounded-xs"
            >
              <span>{tHome("hero.tradeLink")}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>

      {/* DOTS INDICATOR (Slider Only) */}
      {displayImages.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2.5 z-20">
          {displayImages.map((_, i) => (
            <button
              key={i}
              onClick={() => emblaApi && emblaApi.scrollTo(i)}
              className="w-2 h-2 rounded-full bg-white/40 hover:bg-white transition-colors"
              aria-label={`Go to hero slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}