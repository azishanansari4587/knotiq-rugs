"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Ruler, Palette, Sparkles } from "lucide-react";

export default function CustomRugCtaBand() {
  return (
    <section className="py-20 lg:py-24 bg-[#14120E] text-white relative overflow-hidden border-t border-stone-800">
      {/* Background Architectural Accent Lines */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-900/10 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Narrative Column */}
          <div className="lg:col-span-7">
            <span className="text-eyebrow text-accent-gold block mb-3 font-sans">
              Bespoke Rug Atelier &bull; Made to Order
            </span>

            <h2 className="text-display-2 font-serif text-white font-medium leading-[1.12] mb-4">
              Custom Commissions Tailored to Your Exact Architectural Scale
            </h2>

            <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed mb-8 max-w-xl">
              From private residential penthouses to boutique hospitality spaces, our master weavers collaborate with architects, interior designers, and homeowners to weave bespoke dimensions, hand-dyed palettes, and intricate silhouettes.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="/customize-inquiry"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 bg-white hover:bg-stone-200 text-ink font-medium text-xs uppercase tracking-wider rounded-xs transition-colors shadow-sm"
              >
                <span>Start a custom inquiry</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="https://wa.me/919935402092?text=Hello%20Knotiq%20Rugs,%20I%20would%20like%20to%20discuss%20a%20custom%20rug%20commission."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-12 px-7 border border-white/30 hover:border-white text-white font-medium text-xs uppercase tracking-wider rounded-xs transition-colors bg-white/5"
              >
                Inquire via WhatsApp
              </a>
            </div>
          </div>

          {/* Right 3 Bespoke Pillars Grid */}
          <div className="lg:col-span-5 space-y-4">
            
            <div className="p-5 sm:p-6 rounded-xs bg-stone-900/60 border border-stone-800">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xs bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-accent-gold">
                  <Ruler className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-white font-serif text-lg font-medium mb-1">
                    Exact Dimensions &amp; Freeform Silhouettes
                  </h3>
                  <p className="text-stone-400 text-xs sm:text-sm font-light leading-relaxed">
                    Custom scale up to 20 &times; 30 ft (6 &times; 9 m), runners, perfect circular shapes, and organic contours tailored to your floor plan.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-xs bg-stone-900/60 border border-stone-800">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xs bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-accent-gold">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-white font-serif text-lg font-medium mb-1">
                    600+ Natural Shade Pom Matching
                  </h3>
                  <p className="text-stone-400 text-xs sm:text-sm font-light leading-relaxed">
                    Color-tune your weave to fabric swatches, paint decks, or Pantone palettes with plant-based botanical and chrome-tested dyes.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-xs bg-stone-900/60 border border-stone-800">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xs bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-accent-gold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-white font-serif text-lg font-medium mb-1">
                    Studio Strike-Off Sample Approval
                  </h3>
                  <p className="text-stone-400 text-xs sm:text-sm font-light leading-relaxed">
                    Receive a physical hand-knotted 1 &times; 1 ft strike-off swatch for touch, pile density, and lighting verification before loom warping.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
