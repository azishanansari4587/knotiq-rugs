"use client";

import React from "react";
import { Link } from "@/lib/i18n/navigation";
import { ArrowRight, Ruler, Palette, Sparkles } from "lucide-react";
import { useTranslations } from "@/lib/i18n/context";

export default function CustomRugCtaBand() {
  const tHome = useTranslations("home");
  return (
    <section className="py-20 lg:py-24 bg-[#14120E] text-white relative overflow-hidden border-t border-stone-800">
      {/* Background Architectural Accent Lines */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-900/10 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Narrative Column */}
          <div className="lg:col-span-7">
            <span className="text-eyebrow text-accent-gold block mb-3 font-sans">
              {tHome("customCta.eyebrow")}
            </span>

            <h2 className="text-display-2 font-serif text-white font-medium leading-[1.12] mb-4">
              {tHome("customCta.title")}
            </h2>

            <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed mb-8 max-w-xl">
              {tHome("customCta.description")}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="/customize-inquiry"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 bg-white hover:bg-stone-200 text-ink font-medium text-xs uppercase tracking-wider rounded-xs transition-colors shadow-sm"
              >
                <span>{tHome("customCta.cta")}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>

              <a
                href="https://wa.me/971544829117?text=Hello%20Knotiq%20Rugs,%20I%20would%20like%20to%20discuss%20a%20custom%20rug%20commission."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-12 px-7 border border-white/30 hover:border-white text-white font-medium text-xs uppercase tracking-wider rounded-xs transition-colors bg-white/5"
              >
                {tHome("customCta.whatsappCta") || "Inquire via WhatsApp"}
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
                    {tHome("customCta.pillar1Title")}
                  </h3>
                  <p className="text-stone-300 text-xs sm:text-sm font-light leading-relaxed">
                    {tHome("customCta.pillar1Desc")}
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
                    {tHome("customCta.pillar2Title")}
                  </h3>
                  <p className="text-stone-300 text-xs sm:text-sm font-light leading-relaxed">
                    {tHome("customCta.pillar2Desc")}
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
                  <p className="text-stone-300 text-xs sm:text-sm font-light leading-relaxed">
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
