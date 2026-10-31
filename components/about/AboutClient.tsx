"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MessageCircle, ShieldCheck, Sparkles, HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils";
import ShopByRoom from "@/components/home/ShopByRoom";
import { siteConfig } from "@/lib/siteConfig";

const WHATSAPP_URL = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
  "Hello Knotiq Rugs Atelier, I would like to learn more about your heritage and bespoke commissions."
)}`;

const FACTS = [
  { value: "Bhadohi", label: "Artisan Weaving Cluster" },
  { value: "6", label: "Traditional Weaving Disciplines" },
  { value: "50+", label: "Countries Shipped Worldwide" },
  { value: "100%", label: "Direct Loom Provenance" },
];

const FAMILY = {
  heading: "A family of generational weavers from Bhadohi.",
  paragraphs: [
    "Knotiq Rugs was born in Bhadohi, India's historic carpet capital, rooted in a family that has lived alongside the rhythm of traditional looms for generations. Growing up with the scent of spun New Zealand wool and the cadence of the weaver's comb, rugmaking was never an industry to us — it was our family language.",
    "What began as a quiet family workshop in Bhadohi has evolved into a global luxury atelier with international concierge coordination in Dubai. Yet our core remains untouched: we know our master artisans by name, inspect every knot and selvedge with our own hands, and treat each commissioned carpet as an heirloom destined for your home.",
    "Today, Knotiq Rugs creates hand-knotted, hand-tufted, handloom, and bespoke architectural rugs for discerning homeowners, interior design studios, and luxury hospitality destinations across the world.",
  ],
  image: "https://res.cloudinary.com/ibqqiajv/video/upload/v1792487475/KnotiqRugs/videos/sirdrwivm2d7yke4isgn.mp4?w=1200&auto=format&fit=crop",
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
    image: "https://res.cloudinary.com/ibqqiajv/image/upload/v1792486515/KnotiqRugs/general/1_i6tqos.jpg?w=1200&auto=format&fit=crop",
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

export default function AboutClient() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="bg-bg text-ink selection:bg-surface-raised min-h-screen w-full max-w-full">
      {/* HERO SECTION */}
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

      {/* INTRO STATEMENT */}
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

      {/* FAMILY & ATELIER STORY */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-surface/40 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="relative aspect-4/5 sm:aspect-square w-full">
            <div className="hidden sm:block absolute inset-0 border border-line translate-x-3 translate-y-3 rounded-xs pointer-events-none" />
            <div className="relative w-full h-full bg-surface-raised overflow-hidden rounded-xs border border-line shadow-lg">
              {/* <Image
                src={FAMILY.image}
                alt={FAMILY.imageAlt}
                fill
                className="object-cover"
              /> */}
              <video
                src={FAMILY.image}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
                aria-label={FAMILY.imageAlt}
              />
            </div>
            {/* {FAMILY.caption && (
              <p className="text-[11px] text-ink-muted italic pt-3 text-center">
                {FAMILY.caption}
              </p>
            )} */}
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

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <Link
                href="/craftsmanship"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-ink hover:text-accent-terracotta transition-colors group"
              >
                <span>Explore Weaving Techniques</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <span className="text-line">&bull;</span>
              <Link
                href="/artisans"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-ink hover:text-accent-terracotta transition-colors group"
              >
                <span>Meet the Weavers</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS STRIP */}
      <section className="py-16 sm:py-24 bg-surface border-y border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {FACTS.map((fact, index) => (
              <div key={index} className="text-center space-y-2">
                <span className="font-serif text-4xl sm:text-5xl lg:text-6xl text-ink font-light block tracking-tight">
                  {fact.value}
                </span>
                <span className="text-xs uppercase tracking-wider text-ink-muted font-medium block">
                  {fact.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RUG DISCIPLINES */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-bg">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20 space-y-4">
            <span className="text-eyebrow text-accent-terracotta">Weaving Disciplines</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink tracking-tight font-medium">
              Six Traditions. One Atelier.
            </h2>
            <p className="text-ink-muted font-light text-base sm:text-lg leading-relaxed">
              Every room demands a distinct structural texture. From museum-grade hand-knotted heirlooms to flat-woven dhurries, our Bhadohi looms master six authentic weaving disciplines.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {RUG_TYPES.map((type, index) => (
              <div
                key={index}
                className="bg-surface p-8 sm:p-10 rounded-xs border border-line flex flex-col justify-between hover:border-ink/30 transition-all duration-300 group"
              >
                <div className="space-y-4">
                  <span className="text-[11px] uppercase tracking-wider text-accent-terracotta font-medium block">
                    {type.subtitle}
                  </span>
                  <h3 className="font-serif text-2xl text-ink font-medium tracking-tight group-hover:text-accent-terracotta transition-colors">
                    {type.title}
                  </h3>
                  <p className="text-ink-muted font-light text-sm leading-relaxed">
                    {type.desc}
                  </p>
                </div>
                <div className="pt-8">
                  <Link
                    href={`/category/${type.title.toLowerCase().replace(/\s+/g, "-")}-rugs`}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-ink group-hover:translate-x-1 transition-all"
                  >
                    <span>View Rugs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS TIMELINE */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-surface/50 border-t border-line">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-eyebrow text-ink-muted">Master Craft</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink tracking-tight font-medium">
              From Raw Fleece to Timeless Art
            </h2>
            <p className="text-ink-muted font-light text-base sm:text-lg leading-relaxed">
              Four fundamental phases that define authentic Bhadohi loom craft.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              {PROCESS_STEPS.map((step, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={cn(
                    "w-full text-left p-6 rounded-xs border transition-all cursor-pointer",
                    activeStep === idx
                      ? "bg-surface border-ink shadow-xs"
                      : "bg-transparent border-line/60 hover:border-line hover:bg-surface/30"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <span className="font-serif text-2xl text-accent-terracotta font-light">
                      {step.number}
                    </span>
                    <div>
                      <h4 className="font-serif text-lg text-ink font-medium">
                        {step.title}
                      </h4>
                      <p className="text-xs text-ink-muted font-light mt-1 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="relative aspect-4/3 w-full rounded-xs overflow-hidden border border-line bg-surface">
              <Image
                src={PROCESS_STEPS[activeStep].image}
                alt={PROCESS_STEPS[activeStep].title}
                fill
                className="object-cover transition-opacity duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ETHOS & VALUES */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-bg border-t border-line">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-eyebrow text-accent-terracotta">Our Principles</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink tracking-tight font-medium">
              Integrity Woven into Every Thread
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div key={idx} className="p-8 bg-surface border border-line rounded-xs space-y-4">
                  <Icon className="w-6 h-6 text-accent-terracotta" />
                  <h3 className="font-serif text-xl text-ink font-medium">{val.title}</h3>
                  <p className="text-sm text-ink-muted font-light leading-relaxed">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-12 bg-ink text-bg">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <span className="text-accent-terracotta text-xs uppercase tracking-[0.25em] font-medium block">
            Bespoke Commissions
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

      <ShopByRoom />
    </div>
  );
}

