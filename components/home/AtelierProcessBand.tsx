"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ShieldCheck, Sparkles, Feather, Sun } from "lucide-react";
import { useTranslations } from "@/lib/i18n/context";

interface ProcessStep {
  step: string;
  title: string;
  description: string;
  icon: typeof Feather;
  image: string; // poster / fallback until the video loads
  video?: string; // Cloudinary .mp4 (q_auto,w_720,ac_none)
  videoWebm?: string; // Cloudinary .webm (q_auto,w_720,ac_none)
}

// Process media definitions
const stepMedia = [
  {
    image: "https://res.cloudinary.com/ibqqiajv/video/upload/so_1,q_auto,f_auto,w_800/v1793083910/VID20260512112242_1.jpg",
    video: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793083910/VID20260512112242_1.mp4",
    videoWebm: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793083910/VID20260512112242_1.webm",
  },
  {
    image: "https://res.cloudinary.com/ibqqiajv/video/upload/so_1,q_auto,f_auto,w_800/v1793083913/VID20260819173754.jpg",
    video: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793083914/VID20260501155014.mp4",
    videoWebm: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793083914/VID20260501155014.webm",
  },
  {
    image: "https://res.cloudinary.com/ibqqiajv/video/upload/so_1,q_auto,f_auto,w_800/v1793083914/VID20260501155014.jpg",
    video: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793083913/VID20260819173754.mp4",
    videoWebm: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793083913/VID20260819173754.webm",
  },
  {
    image: "https://res.cloudinary.com/ibqqiajv/video/upload/so_1,q_auto,f_auto,w_800/v1793084288/VID20260304153055.jpg",
    video: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793084288/VID20260304153055.mp4",
    videoWebm: "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_720,ac_none/v1793084288/VID20260304153055.webm",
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
          poster={item.image}
          muted
          loop
          playsInline
          preload="none"
          aria-label={item.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
        >
          {item.videoWebm && <source src={item.videoWebm} type="video/webm" />}
          <source src={item.video} type="video/mp4" />
        </video>
      )}
    </>
  );
}

export default function AtelierProcessBand() {
  const tHome = useTranslations("home");

  const steps: ProcessStep[] = [
    {
      step: "01",
      title: tHome("atelierProcess.step1Title"),
      description: tHome("atelierProcess.step1Desc"),
      icon: Feather,
      ...stepMedia[0],
    },
    {
      step: "02",
      title: tHome("atelierProcess.step2Title"),
      description: tHome("atelierProcess.step2Desc"),
      icon: Sparkles,
      ...stepMedia[1],
    },
    {
      step: "03",
      title: tHome("atelierProcess.step3Title"),
      description: tHome("atelierProcess.step3Desc"),
      icon: ShieldCheck,
      ...stepMedia[2],
    },
    {
      step: "04",
      title: tHome("atelierProcess.step4Title"),
      description: tHome("atelierProcess.step4Desc"),
      icon: Sun,
      ...stepMedia[3],
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-surface border-t border-line">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-eyebrow text-ink-muted block mb-2.5 font-sans">
            {tHome("atelierProcess.eyebrow")}
          </span>
          <h2 className="text-display-2 font-serif text-ink font-medium leading-tight mb-3">
            {tHome("atelierProcess.title")}
          </h2>
          <p className="text-body text-ink-muted">
            Hand-knotted rugs are tied knot-by-knot entirely by hand; hand-tufted and hand-loom creations are crafted in dedicated collections with construction transparently detailed on every product page.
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
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">Historic Carpet Region</span>
          </div>
          <div>
            <span className="block font-serif text-xl sm:text-2xl text-ink font-medium">Natural Fibres</span>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">Wool, Silk &amp; Jute Blends</span>
          </div>
          <div>
            <span className="block font-serif text-xl sm:text-2xl text-ink font-medium">Artisan Network</span>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">Fair Piece-Rate Weaving</span>
          </div>
          <div>
            <span className="block font-serif text-xl sm:text-2xl text-ink font-medium">Express Worldwide</span>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted mt-1 block">DAP Courier Delivery</span>
          </div>
        </div>
      </div>
    </section>
  );
}
