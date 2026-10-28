"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Sparkles, 
  Sun, 
  Droplets, 
  RotateCcw, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle,
  AlertTriangle,
  ArrowRight,
  PhoneCall,
  Scissors
} from "lucide-react";
import { CONSTRUCTION_CARE_DATA, STAIN_SOS_GUIDE } from "@/lib/care-data";
import { siteConfig } from "@/lib/siteConfig";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export default function CareGuidePage() {
  const constructionKeys = Object.keys(CONSTRUCTION_CARE_DATA);
  const [selectedConstruction, setSelectedConstruction] = useState<string>("hand-knotted");

  const currentCare = CONSTRUCTION_CARE_DATA[selectedConstruction] || CONSTRUCTION_CARE_DATA["hand-knotted"];

  const whatsappCareUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hello Knotiq Rugs, I need advice regarding rug care and stain treatment for my handmade rug."
  )}`;

  return (
    <div className="min-h-screen bg-bg text-ink selection:bg-surface-raised">
      
      {/* =========================================================================
          1. HERO SECTION
          ========================================================================= */}
      <section className="relative h-[65vh] min-h-[460px] w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="https://res.cloudinary.com/dp5e3rgbl/image/upload/v1774041443/catalogues/gjr1wan7bjbjy978rg76.jpg?q=85&w=1920&auto=format&fit=crop" 
            alt="Handcrafted artisan rug washing and sun-drying in Bhadohi"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-ink/65 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-ink/20 to-transparent z-10" />
        </div>
        
        <div className="relative z-20 text-center px-6 max-w-4xl pt-24">
          <span className="text-accent-gold font-medium tracking-[0.25em] uppercase text-xs mb-4 block">
            Atelier Maintenance & Preservation
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif text-white mb-5 leading-tight font-medium tracking-tight">
            Preserving The Legacy Of Your Rug
          </h1>
          <p className="text-white/80 text-sm sm:text-base md:text-lg font-light max-w-2xl mx-auto leading-relaxed">
            Every Knotiq rug is woven to outlive trends and endure for generations. 
            Follow our master weavers&apos; care rituals to nurture the luster, lanolin, and structural integrity of your weave.
          </p>
        </div>
      </section>

      {/* --- BREADCRUMBS --- */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-8 pb-2">
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            { name: "Care Guide" },
          ]}
          renderJsonLd={true}
        />
      </div>

      {/* =========================================================================
          2. THE 4 GOLDEN RULES OF RUG CARE
          ========================================================================= */}
      <section className="py-20 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto border-b border-line">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-eyebrow text-accent-terracotta">Essential Protocols</span>
          <h2 className="text-display-2 font-serif text-ink font-medium">The Four Golden Rules</h2>
          <p className="text-body text-ink-muted">
            Fundamental preservation principles recommended by our Bhadohi master artisans for all natural fibers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Sparkles,
              title: "Suction-Only Vacuuming",
              desc: "Vacuum once weekly using cylinder suction without rotating beater bars. Always glide in the direction of the pile nap, never over the hand-tied fringes.",
            },
            {
              icon: RotateCcw,
              title: "Regular 180° Rotation",
              desc: "Rotate your rug 180 degrees every six months to distribute foot traffic and natural light evenly, preventing localized wear and fading.",
            },
            {
              icon: Droplets,
              title: "Immediate Blotting",
              desc: "Act within seconds on liquid spills. Blot firmly with a clean, dry un-dyed cotton towel. Never scrub, which ruptures natural wool cuticles.",
            },
            {
              icon: Sun,
              title: "Filtered Sunlight",
              desc: "While our Swiss-formulated dyes offer superior fastness, prolonged harsh UV exposure can warm natural pigments. Use sheer drapes or UV window films.",
            },
          ].map((rule, index) => (
            <div
              key={index}
              className="bg-surface border border-line rounded-xs p-8 flex flex-col justify-between hover:border-ink/40 transition-colors shadow-xs"
            >
              <div>
                <div className="w-12 h-12 rounded-xs bg-bg border border-line flex items-center justify-center mb-6 text-accent-navy">
                  <rule.icon className="w-5 h-5 text-accent-navy" />
                </div>
                <h3 className="font-serif text-xl font-medium mb-2.5 text-ink">
                  {rule.title}
                </h3>
                <p className="text-ink-muted text-xs sm:text-sm leading-relaxed font-light">
                  {rule.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          3. PER-CONSTRUCTION CARE TABS (Deep Technical Guidelines)
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="text-eyebrow text-accent-gold">Construction-Specific Care</span>
          <h2 className="text-display-2 font-serif text-ink font-medium">Tailored Care By Weave Type</h2>
          <p className="text-body text-ink-muted">
            Because a hand-knotted Tibetan weave behaves differently from a reversible dhurrie or pure silk blend, each discipline requires distinct handling.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
          {constructionKeys.map((key) => {
            const item = CONSTRUCTION_CARE_DATA[key];
            const isActive = selectedConstruction === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedConstruction(key)}
                className={`px-5 py-3 text-xs uppercase tracking-wider font-medium rounded-xs transition-all cursor-pointer border ${
                  isActive
                    ? "bg-accent-navy text-white border-accent-navy shadow-sm"
                    : "bg-surface border-line text-ink hover:border-ink/40 hover:bg-bg"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        {/* Active Construction Detail Panel */}
        <div className="bg-surface border border-line rounded-xs p-8 sm:p-12 shadow-sm">
          <div className="max-w-4xl mx-auto space-y-10">
            
            {/* Header info */}
            <div className="border-b border-line pb-6">
              <span className="text-[11px] uppercase tracking-widest text-accent-terracotta font-medium block mb-1">
                {currentCare.subtitle}
              </span>
              <h3 className="font-serif text-2xl sm:text-4xl text-ink font-medium mb-3">
                {currentCare.name} Maintenance Protocol
              </h3>
              <p className="text-ink-muted text-sm sm:text-base font-light leading-relaxed">
                {currentCare.description}
              </p>
            </div>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-5 bg-bg border border-line rounded-xs">
                <span className="text-[11px] uppercase tracking-wider text-ink-muted block mb-1 font-medium">
                  Vacuum Frequency
                </span>
                <p className="text-xs sm:text-sm text-ink font-medium mb-2">
                  {currentCare.vacuumFrequency}
                </p>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light">
                  {currentCare.vacuumInstructions}
                </p>
              </div>

              <div className="p-5 bg-bg border border-line rounded-xs">
                <span className="text-[11px] uppercase tracking-wider text-ink-muted block mb-1 font-medium">
                  Deep Washing Method
                </span>
                <p className="text-xs sm:text-sm text-ink font-medium mb-2">
                  Professional Immersion / Specialist
                </p>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light">
                  {currentCare.cleaningMethod}
                </p>
              </div>

              <div className="p-5 bg-bg border border-line rounded-xs sm:col-span-2 lg:col-span-1">
                <span className="text-[11px] uppercase tracking-wider text-ink-muted block mb-1 font-medium">
                  Shedding &amp; Nap Settling
                </span>
                <p className="text-xs sm:text-sm text-ink font-medium mb-2">
                  Fiber Character
                </p>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light">
                  {currentCare.sheddingNotice}
                </p>
              </div>
            </div>

            {/* Dos and Don'ts Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              {/* DOs */}
              <div className="p-6 bg-emerald-50/40 border border-emerald-200/80 rounded-xs">
                <h4 className="font-serif text-lg text-emerald-950 font-medium mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span>Recommended Practices</span>
                </h4>
                <ul className="space-y-3">
                  {currentCare.dos.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-emerald-900 leading-relaxed font-light">
                      <span className="text-emerald-700 mt-1 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* DONTs */}
              <div className="p-6 bg-red-50/40 border border-red-200/80 rounded-xs">
                <h4 className="font-serif text-lg text-red-950 font-medium mb-4 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-700" />
                  <span>Actions to Avoid</span>
                </h4>
                <ul className="space-y-3">
                  {currentCare.donts.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-red-900 leading-relaxed font-light">
                      <span className="text-red-700 mt-1 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          4. EMERGENCY STAIN SOS GUIDE
          ========================================================================= */}
      <section className="bg-surface-dark text-ink-on-dark py-20 sm:py-28 px-6 sm:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            
            {/* Left Photo & Warning */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-eyebrow text-accent-gold">Accidental Spills</span>
              <h2 className="font-serif text-3xl sm:text-5xl text-white font-medium tracking-tight leading-tight">
                Emergency Stain First Aid
              </h2>
              <p className="text-ink-muted-on-dark text-sm sm:text-base font-light leading-relaxed">
                When accidents happen, time is your greatest asset. Natural wool fibers have a microscopic coat of natural lanolin wax that repels moisture for several minutes before absorption begins.
              </p>

              <div className="relative aspect-[4/3] w-full rounded-xs overflow-hidden border border-white/10 shadow-xl">
                <Image 
                  src="https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790879558/3_bihki9.jpg?w=1000&auto=format&fit=crop"
                  alt="Artisan inspecting delicate hand-knotted pile during wet finishing in Bhadohi"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>

              <div className="p-4 bg-white/5 border border-white/10 rounded-xs flex items-start gap-3 text-xs text-ink-muted-on-dark">
                <AlertTriangle className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
                <p>
                  <strong className="text-white">Golden Precaution:</strong> Always test any solution on an inconspicuous edge or corner first. For antique heirlooms or pure mulberry silk, professional intervention is strongly advised.
                </p>
              </div>
            </div>

            {/* Right: Step-by-Step Spill Solutions */}
            <div className="lg:col-span-7 space-y-4">
              {STAIN_SOS_GUIDE.map((sos, i) => (
                <div 
                  key={i} 
                  className="p-6 bg-white/5 border border-white/10 rounded-xs hover:border-white/20 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-serif text-lg sm:text-xl text-white font-medium flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sos.color }} />
                      <span>{sos.stain}</span>
                    </h3>
                  </div>

                  <div className="space-y-2 text-xs sm:text-sm text-ink-muted-on-dark font-light leading-relaxed pl-5">
                    <p><strong>Step 1:</strong> {sos.step1}</p>
                    <p><strong>Step 2:</strong> {sos.step2}</p>
                    <p><strong>Step 3:</strong> {sos.step3}</p>
                    {sos.warning && (
                      <p className="text-[11px] text-accent-gold pt-1">
                        <em>{sos.warning}</em>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          5. CONCIERGE HELP STRIP
          ========================================================================= */}
      <section className="py-16 sm:py-20 px-6 sm:px-8 lg:px-12 bg-bg border-t border-line">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <span className="text-eyebrow text-accent-terracotta">Personal Atelier Assistance</span>
          <h2 className="font-serif text-2xl sm:text-4xl text-ink font-medium tracking-tight">
            Unsure How To Treat A Rare Spill?
          </h2>
          <p className="text-ink-muted text-sm sm:text-base font-light max-w-xl mx-auto leading-relaxed">
            Send a photograph of the stain and your rug&apos;s construction to our concierge team. Our master finishers will advise you on the exact treatment before you take action.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={whatsappCareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-12 px-7 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors shadow-sm"
            >
              <span>Consult Concierge On WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 h-12 px-7 border border-line bg-surface hover:bg-ink hover:text-white text-ink text-xs font-medium uppercase tracking-wider rounded-xs transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Contact Atelier Team</span>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}