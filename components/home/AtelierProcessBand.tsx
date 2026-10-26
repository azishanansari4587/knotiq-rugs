"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ShieldCheck, Sparkles, Feather, Sun } from "lucide-react";

interface ProcessStep {
  step: string;
  title: string;
  description: string;
  icon: typeof Feather;
  image: string; // poster / fallback until the video loads
  video?: string; // TODO: paste Cloudinary .mp4 URL for this step
}

const steps: ProcessStep[] = [
  {
    step: "01",
    title: "Hand-Carding & Spinning",
    description: "Raw New Zealand highland fleece is hand-combed and spun onto wooden charkhas, preserving natural wool lanolin for exceptional durability and soft hand-feel.",
    icon: Feather,
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop",
  },
  {
    step: "02",
    title: "Upright Loom Knotting",
    description: "Master artisans tie individual knots across vertical cotton warps at densities up to 300 KPSI, following intricate naksha graphs preserved across generations.",
    icon: Sparkles,
    image: "https://images.pexels.com/photos/27553546/pexels-photo-27553546.jpeg",
  },
  {
    step: "03",
    title: "Hand Shearing & Relief Carving",
    description: "Using curved steel shears, master craftsmen sculpt pile depths and bevel motifs by hand to produce tactile shadows and architectural dimension.",
    icon: ShieldCheck,
    image: "https://images.unsplash.com/photo-1596178065887-1198b6148b2b?q=80&w=800&auto=format&fit=crop",
  },
  {
    step: "04",
    title: "Herbal Washing & Sun-Drying",
    description: "Each rug receives multiple natural washes with gentle soaps, followed by natural sun-drying in open Bhadohi courtyards to temper yarn and impart antique luster.",
    icon: Sun,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
  },
];

// Muted, looping, inline video that only plays while on screen (and never for reduced-motion users).
function StepMedia({ item }: { item: ProcessStep }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.25 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Image
        src={item.image}
        alt={item.video ? "" : item.title}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        className="object-cover"
        loading="lazy"
      />
      {item.video && (
        <video
          ref={ref}
          src={item.video}
          poster={item.image}
          muted
          loop
          playsInline
          preload="none"
          aria-label={item.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
        />
      )}
    </>
  );
}

export default function AtelierProcessBand() {
  return (
    <section className="py-20 lg:py-28 bg-surface border-t border-line">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-eyebrow text-ink-muted block mb-2.5 font-sans">
            Authentic Atelier Provenance
          </span>
          <h2 className="text-display-2 font-serif text-ink font-medium leading-tight mb-3">
            The Journey from Fibre to Floor
          </h2>
          <p className="text-body text-ink-muted">
            Four meticulous phases of handcrafted integrity. No synthetic glues, no tufting guns, and no machine shortcuts.
          </p>
        </div>

        {/* 4 Process Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item) => (
            <div
              key={item.step}
              className="group bg-bg rounded-xs border border-line overflow-hidden flex flex-col justify-between"
            >
              {/* Image with Step Badge */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-200">
                <StepMedia item={item} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                
                {/* Step Marker */}
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-ink text-[11px] font-mono px-2 py-0.5 rounded-xs">
                  {item.step}
                </div>
              </div>

              {/* Text Description */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg font-medium text-ink mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-stone-600 text-xs sm:text-sm font-light leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Accreditation Footer Strip */}
        <div className="mt-14 pt-8 border-t border-line grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <span className="block font-serif text-xl sm:text-2xl text-ink font-medium">Bhadohi, India</span>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">GI Tagged Weaving Hub</span>
          </div>
          <div>
            <span className="block font-serif text-xl sm:text-2xl text-ink font-medium">100% Traceable</span>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">New Zealand Fleece</span>
          </div>
          <div>
            <span className="block font-serif text-xl sm:text-2xl text-ink font-medium">Fair Trade Loom</span>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">Ethical Artisan Wages</span>
          </div>
          <div>
            <span className="block font-serif text-xl sm:text-2xl text-ink font-medium">Insured Transit</span>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">Doorstep Worldwide</span>
          </div>
        </div>

      </div>
    </section>
  );
}
