"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MessageCircle, ShieldCheck, Sparkles, Award, Globe, HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils";
import ShopByRoom from "@/components/home/ShopByRoom";
import { siteConfig } from "@/lib/siteConfig";

const WHATSAPP_URL = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
  "Hello Knotiq Rugs Atelier, I would like to learn more about your heritage and bespoke commissions."
)}`;

const FACTS = [
  { value: "2005", label: "Artisan Heritage Founded" },
  { value: "6", label: "Traditional Weaving Disciplines" },
  { value: "45+", label: "Countries Shipped Worldwide" },
  { value: "200+", label: "Generational Master Weavers" },
];

// NOTE: High-resolution atelier loom master portrait used in place of WhatsApp-compressed photo.
// Flagged for dedicated studio family/artisan reshoot.
const FAMILY = {
  heading: "A family of generational weavers from Bhadohi.",
  paragraphs: [
    "Knotiq Rugs was born in Bhadohi, India's historic carpet capital, rooted in a family that has lived alongside the rhythm of traditional looms for generations. Growing up with the scent of spun New Zealand wool and the cadence of the weaver's comb, rugmaking was never an industry to us — it was our family language.",
    "What began as a quiet family workshop in Bhadohi has evolved into a global luxury atelier with international concierge coordination in Dubai. Yet our core remains untouched: we know our master artisans by name, inspect every knot and selvedge with our own hands, and treat each commissioned carpet as an heirloom destined for your home.",
    "Today, Knotiq Rugs creates hand-knotted, hand-tufted, handloom, and bespoke architectural rugs for discerning homeowners, interior design studios, and luxury hospitality destinations across the world.",
  ],
  image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790879558/4_b94uqn.jpg?w=1200&auto=format&fit=crop",
  imageAlt: "Master weavers at upright looms in Bhadohi atelier (Archival portrait; flagged for studio reshoot)",
  caption: "Master weavers at upright timber looms, Bhadohi atelier (Archival portrait — flagged for dedicated studio reshoot)",
};

const RUG_TYPES = [
  {
    title: "Hand-Knotted",
    subtitle: "Heirloom Standard",
    desc: "Every individual knot tied by hand on vertical timber looms. 60 to 300+ knots per square inch, offering unmatched longevity and generational value.",
  },
  {
    title: "Hand-Tufted",
    subtitle: "Textural Luxury",
    desc: "Dense, plush pile punched through organic cotton canvas. Ideal for sculpted three-dimensional relief, vibrant color transitions, and modern interiors.",
  },
  {
    title: "Hand-Hooked",
    subtitle: "Organic Loop Texture",
    desc: "Uncut yarn loops hooked meticulously through a woven foundation. Rich in tactile warmth, durable resilience, and understated architectural texture.",
  },
  {
    title: "Flat-weave",
    subtitle: "Reversible Minimalism",
    desc: "Pile-free, reversible, and lightweight. Hand-interlaced warp and weft creating crisp geometric clarity for high-traffic galleries and sunrooms.",
  },
  {
    title: "Hand-loom",
    subtitle: "Quiet Sophistication",
    desc: "Woven on traditional shuttle looms. Characterized by subtle striated loops, tip-sheared finishes, and serene earthy tonalities.",
  },
  {
    title: "Power Loom",
    subtitle: "Precision at Scale",
    desc: "Engineered consistency with high-density durability for extensive commercial footprints, hospitality projects, and volume requirements.",
  },
];

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Noble Fibre Selection",
    image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486514/KnotiqRugs/general/2_w6jlpt.jpg?w=1200&auto=format&fit=crop",
    desc: "We exclusively source premium long-staple New Zealand wool, organic mulberry silk, and indigenous highland wool, tailored to pile resilience and tactile softness.",
  },
  {
    number: "02",
    title: "Eco Dyeing & CAD Graphing",
    image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790879558/1_i6tqos.jpg?w=1200&auto=format&fit=crop",
    desc: "Yarn is pot-dyed with certified low-impact Swiss pigment formulations to match precise Pantone references, while master draughtsmen draft knot-by-knot naksha graphs.",
  },
  {
    number: "03",
    title: "Artisanal Loom Weaving",
    image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486506/KnotiqRugs/general/IMG-20260806-WA0115.jpg_ecggfg.jpg?w=1200&auto=format&fit=crop",
    desc: "Our master weavers work knot-by-knot across wooden upright looms, tying up to 10,000 knots each day with rhythmic precision passed down through generations.",
  },
  {
    number: "04",
    title: "Washing, Shearing & Dispatch",
    image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792492611/KnotiqRugs/products/ntoj4cr6hwzqxid5lqbc.jpg?w=1200&auto=format&fit=crop",
    desc: "Herbal mountain washing, natural sun-drying, precise hand-shearing, and millimeter edge binding before insured global courier dispatch to your doorstep.",
  },
];

const VALUES = [
  {
    icon: HeartHandshake,
    title: "Artisan Welfare & Ethical Looms",
    desc: "Our weavers are the soul of Knotiq. We enforce zero tolerance for child labor, maintain safe, dignified ateliers, and pay premium wages that sustain generational craft.",
  },
  {
    icon: ShieldCheck,
    title: "Direct From the Makers",
    desc: "Zero intermediate wholesalers, showroom markups, or third-party exporters. You communicate directly with the atelier that weaves and inspects your rug.",
  },
  {
    icon: Sparkles,
    title: "Bespoke Without Compromise",
    desc: "From custom color palettes and strike-off yarn swatches to grand palace proportions up to 30 feet seamless width, every detail is tailored to your vision.",
  },
];

export default function AboutPage() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="bg-bg text-ink selection:bg-surface-raised min-h-screen w-full max-w-full overflow-x-clip">
      {/* =========================================================================
          HERO SECTION
          ========================================================================= */}
      <section className="relative h-[85vh] sm:h-screen w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://res.cloudinary.com/ibqqiajv/image/upload/v1792493568/KnotiqRugs/general/gjr1wan7bjbjy978rg76.webp?q=80&w=1920&auto=format&fit=crop"
            alt="Knotiq Rugs Traditional Weaving Loom in Bhadohi"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-ink/50 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-ink/20 to-transparent z-10" />
        </div>

        <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-24">
          <span className="text-white/80 text-xs uppercase tracking-[0.3em] font-medium mb-6">
            Bhadohi &bull; Uttar Pradesh &bull; India
          </span>
          <h1 className="text-white text-3xl sm:text-6xl lg:text-7xl font-serif font-normal leading-[1.1] max-w-4xl tracking-tight mb-6 break-words">
            Woven by generational hands, <br />
            <span className="italic font-light text-white/90">made for timeless homes.</span>
          </h1>
          <p className="text-white/80 text-sm sm:text-base font-light max-w-xl mx-auto leading-relaxed">
            The story of Knotiq Rugs: authentic loom-direct craft from the carpet capital of South Asia to international residences worldwide.
          </p>
        </div>
      </section>

      {/* =========================================================================
          INTRO STATEMENT
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-bg border-b border-line overflow-hidden">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="w-px h-16 bg-line mx-auto" />
          <span className="text-eyebrow text-accent-terracotta">Generational Provenance</span>
          <p className="font-serif text-2xl sm:text-4xl text-ink leading-snug tracking-tight font-medium">
            Knotiq Rugs is a master manufacturer of{" "}
            <span className="italic font-light text-ink-muted">
              hand-knotted, hand-tufted, flat-weave, and handloom carpets
            </span>
            , crafted in the heart of Bhadohi, India.
          </p>
          <p className="text-ink-muted font-light text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Behind every knot is a community of artisans, a quiet timber loom, and centuries of textile mastery passed down through family hands.
          </p>
        </div>
      </section>

      {/* =========================================================================
          FAMILY & ATELIER STORY
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-surface/40 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="relative aspect-[4/5] sm:aspect-square w-full">
            <div className="hidden sm:block absolute inset-0 border border-line translate-x-3 translate-y-3 rounded-xs pointer-events-none" />
            <div className="relative w-full h-full bg-surface-raised overflow-hidden rounded-xs border border-line shadow-lg">
              <Image
                src={FAMILY.image}
                alt={FAMILY.imageAlt}
                fill
                className="object-cover"
              />
            </div>
            {FAMILY.caption && (
              <p className="text-[11px] text-ink-muted italic pt-3 text-center">
                {FAMILY.caption}
              </p>
            )}
          </div>

          <div className="space-y-6">
            <span className="text-eyebrow text-ink-muted">Our Heritage</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink leading-tight tracking-tight font-medium">
              {FAMILY.heading}
            </h2>
            <div className="space-y-5 text-ink-muted font-light text-base sm:text-lg leading-relaxed">
              {FAMILY.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <div className="pt-4 flex items-center gap-6">
              <Link
                href="/craftsmanship"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-medium text-ink hover:text-accent-terracotta transition-colors border-b border-ink hover:border-accent-terracotta pb-1"
              >
                <span>Explore The Craft</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/trade"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-medium text-ink-muted hover:text-ink transition-colors pb-1"
              >
                <span>Trade Program</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FACTS STRIP
          ========================================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-12 bg-bg border-y border-line overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
          {FACTS.map((fact) => (
            <div key={fact.label} className="space-y-1.5 sm:space-y-2">
              <div className="font-serif text-3xl sm:text-5xl font-medium text-ink tracking-tight">
                {fact.value}
              </div>
              <div className="text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest text-ink-muted font-medium break-words">
                {fact.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SIX WEAVING DISCIPLINES
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-surface/30 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <span className="text-eyebrow text-accent-terracotta block mb-2">Our Craft Portfolio</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink font-medium tracking-tight mb-4">
              Six Weaving Disciplines, One Dedicated Atelier
            </h2>
            <p className="text-sm sm:text-base text-ink-muted font-light leading-relaxed">
              Every rug construction demands unique muscle memory, tension control, and finishing craft. We house all six techniques under our own master supervision.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {RUG_TYPES.map((type) => (
              <div
                key={type.title}
                className="bg-bg border border-line rounded-xs p-6 sm:p-8 hover:border-ink/40 transition-all duration-300 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-widest font-medium text-accent-terracotta block mb-1">
                    {type.subtitle}
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-ink mb-3 font-medium">
                    {type.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
                    {type.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          PROCESS: FIBRE TO FLOOR
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-bg border-t border-line overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 sm:mb-14">
            <span className="text-eyebrow text-ink-muted block mb-2">The Making</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink font-medium tracking-tight">
              From Raw Fleece to Your Floor
            </h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-2">
              {PROCESS_STEPS.map((step, index) => (
                <button
                  key={step.number}
                  onClick={() => setActiveStep(index)}
                  className={cn(
                    "w-full text-left p-4 sm:p-6 border-l-2 transition-all duration-300 rounded-r-xs cursor-pointer",
                    activeStep === index
                      ? "border-accent-navy bg-surface"
                      : "border-line hover:border-ink-muted/50 bg-transparent"
                  )}
                >
                  <span
                    className={cn(
                      "text-[10px] font-semibold uppercase tracking-widest block mb-1",
                      activeStep === index ? "text-accent-terracotta" : "text-ink-muted"
                    )}
                  >
                    Step {step.number}
                  </span>
                  <h4
                    className={cn(
                      "font-serif text-lg sm:text-2xl",
                      activeStep === index ? "text-ink font-medium" : "text-ink-muted"
                    )}
                  >
                    {step.title}
                  </h4>
                  {activeStep === index && (
                    <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed mt-2.5">
                      {step.desc}
                    </p>
                  )}
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 relative h-[340px] sm:h-[460px] lg:h-[520px] w-full bg-surface-raised overflow-hidden rounded-xs border border-line shadow-lg">
              {PROCESS_STEPS.map((step, index) => (
                <div
                  key={step.number}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700",
                    activeStep === index ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                  )}
                >
                  <Image
                    src={step.image}
                    alt={step.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-5 sm:p-10">
                    <span className="text-[10px] uppercase tracking-widest text-white/70 block mb-1">
                      Step {step.number} &bull; Technical Milestone
                    </span>
                    <p className="text-white text-sm sm:text-lg font-light max-w-xl leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CORE VALUES
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-surface/40 border-t border-line overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-eyebrow text-ink-muted block mb-2">Our Commitments</span>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink font-medium tracking-tight">
              The Guiding Principles of Knotiq
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 text-left">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="bg-bg border border-line rounded-xs p-6 sm:p-8 shadow-xs space-y-4"
                >
                  <div className="w-11 h-11 rounded-xs bg-surface border border-line flex items-center justify-center text-accent-navy">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl text-ink font-medium">
                    {value.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
                    {value.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          CALL TO ACTION (REFINED LUXURY BANNER)
          ========================================================================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 bg-accent-navy text-bg text-center border-t border-line overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="text-[11px] uppercase tracking-[0.25em] text-accent-terracotta font-medium block">
            Bespoke Commission & Concierge
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-bg font-normal tracking-tight leading-tight">
            Let us weave your vision into reality.
          </h2>
          <p className="text-bg/80 font-light text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Share your room dimensions, color palette, or architectural sketches. Our Bhadohi atelier will prepare tailored CAD renderings, yarn strike-offs, and factory-direct quotations.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-4 w-full max-w-md sm:max-w-none mx-auto">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 bg-bg text-ink px-6 sm:px-8 py-3.5 rounded-xs text-xs uppercase tracking-wider font-medium hover:bg-surface transition-colors cursor-pointer w-full sm:w-auto"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Consult Atelier WhatsApp</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 border border-bg/40 text-bg px-6 sm:px-8 py-3.5 rounded-xs text-xs uppercase tracking-wider font-medium hover:bg-bg/10 transition-colors w-full sm:w-auto"
            >
              <span>Submit Project Inquiry</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* Room Showcase & Lookbook CTA */}
      <ShopByRoom />
    </div>
  );
}