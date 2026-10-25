"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  X,
  MessageCircle,
  Mail,
  Phone,
  Link as LinkIcon,
  Check,
  ChevronDown,
  Layers,
  Sparkles,
  Maximize2,
  Compass,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export interface FaqItem {
  id: string;
  slug: string;
  question: string;
  answer: string;
  category: "ordering" | "craft" | "care" | "trade";
}

export const FAQ_DATA: FaqItem[] = [
  {
    id: "order-placement",
    slug: "how-do-i-place-an-order",
    category: "ordering",
    question: "How do I place an inquiry or commission an artisan rug?",
    answer:
      "Because every Knotiq piece is an authentic handcrafted work, our catalog operates on a bespoke Price on Request basis. You can add rugs to your Quote List directly from our catalog or PDP, or submit your dimensions and references via our Atelier Customizer. Our dedicated concierge team prepares strike-off proposals, thread counts, and commercial quotation within 24 to 48 hours.",
  },
  {
    id: "custom-capabilities",
    slug: "custom-sizes-colours-designs",
    category: "ordering",
    question: "Do you offer custom sizes, colours, and bespoke architectural shapes?",
    answer:
      "Yes. Bespoke fabrication is our core atelier expertise. We craft custom dimensions up to 22 feet (6.7 meters) seamless width, custom organic/curved contours, and colorway lab-dips matched precisely to ARS, Pantone TCX, or physical designer fabric swatches. We provide digital CAD blueprints and physical yarn pompom strike-offs prior to loom warping.",
  },
  {
    id: "production-lead-times",
    slug: "production-and-shipping-timelines",
    category: "ordering",
    question: "How long does production and international freight take?",
    answer:
      "Production timeline depends on construction density. Hand-tufted architectural rugs typically complete in 3 to 5 weeks. Hand-loom and flat-weave pieces require 4 to 6 weeks. Master hand-knotted heirlooms (60–200+ KPSI) require 8 to 14 weeks depending on knot count and square footage. All orders ship with insured door-to-door express air delivery (5–7 business days) with full tracking and customs clearance.",
  },
  {
    id: "craft-types",
    slug: "weaving-crafts-manufactured",
    category: "craft",
    question: "What distinct weaving crafts do you manufacture in Bhadohi?",
    answer:
      "We strictly produce five authentic handmade traditions: 1) Hand-Knotted vertical loom weaves for heirloom longevity; 2) Hand-Tufted dense architectural piles; 3) Hand-Loom textured pit-loom weaves; 4) Reversible Flat-Weaves (Dhurries) with zero pile for high-traffic contract areas; and 5) Hand-Hooked loop-pile relief rugs. We do not manufacture machine-printed or synthetic power loom floorcoverings.",
  },
  {
    id: "materials-selection",
    slug: "fiber-and-material-standards",
    category: "craft",
    question: "What fibers and materials are used in Knotiq carpets?",
    answer:
      "We source 100% long-staple New Zealand virgin wool, pure mulberry filament silk, high-luster botanical bamboo silk, natural Belgian flax linen, and organic raw jute. For outdoor or high-moisture hospitality verandas, we weave durable eco-recycled PET fibers. All dyestuffs are certified azo-free and heavy-metal compliant.",
  },
  {
    id: "sample-swatches",
    slug: "sample-swatches-and-strike-offs",
    category: "ordering",
    question: "Can I review physical material samples before placing a full commission?",
    answer:
      "Yes. We offer refundable 12×12 inch (30×30 cm) material and construction sample swatches for $25 USD, with worldwide DHL express dispatch. The sample fee is credited 100% against your subsequent rug commission. For registered trade professionals, we offer curated finish sample boxes.",
  },
  {
    id: "care-and-shedding",
    slug: "rug-care-and-initial-shedding",
    category: "care",
    question: "How do I maintain my handmade rug, and is initial shedding normal?",
    answer:
      "Regular vacuuming with suction only (disengage rotating beater bars) is recommended. New wool rugs naturally shed minor excess surface fibers for the first 4 to 8 weeks as virgin staple fibers settle; this does not compromise carpet density. For spills, blot immediately with an un-dyed absorbent towel—never scrub. Refer to our interactive Care Guide for per-construction maintenance protocols.",
  },
  {
    id: "trade-and-wholesale",
    slug: "trade-and-designer-pricing",
    category: "trade",
    question: "Do you offer trade discounts for interior designers and hospitality specifiers?",
    answer:
      "Yes. Our Trade Program provides verified interior designers, architectural studios, and hospitality procurement directors with tiered trade pricing, dedicated project managers, expedited sampling, custom CAD rendering, and consolidated container logistics. Applications are verified within 24 to 48 hours via /trade/apply.",
  },
  {
    id: "return-policy",
    slug: "returns-and-damage-policy",
    category: "ordering",
    question: "What is your policy regarding returns and transit damage?",
    answer:
      "Because custom and bespoke commissions are woven to individual architectural dimensions and colorways, bespoke orders are non-refundable once production commences. However, all shipments are comprehensively insured against transit damage. If any item arrives damaged or deviates from your approved strike-off CAD, report it to our concierge within 7 days of delivery with photos for prompt atelier resolution or remake.",
  },
  {
    id: "international-shipping",
    slug: "international-destinations-and-duties",
    category: "ordering",
    question: "Which countries do you ship to, and how are import duties handled?",
    answer:
      "We ship to over 45 countries across North America, Europe, the GCC, and Asia-Pacific. We offer standard DDP (Delivered Duty Paid) service upon request for seamless delivery where all customs tariffs and brokerage fees are handled in advance, eliminating surprise customs holds.",
  },
];

export default function FAQClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeAccordion, setActiveAccordion] = useState<string>("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Sync hash on mount or when changed
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      const match = FAQ_DATA.find((item) => item.slug === hash);
      if (match) {
        setActiveAccordion(match.id);
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }
  }, []);

  const handleCopyDeepLink = (slug: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/faq#${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    });
  };

  const filteredFaqs = useMemo(() => {
    return FAQ_DATA.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      if (!query) return matchesCategory;

      const matchesSearch =
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="w-full">
      {/* Search and Category Filter Bar */}
      <section className="bg-white border-b border-stone-200 py-8 px-5 sm:px-8 shadow-xs">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Live Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g. custom sizes, shipping lead times, shedding, trade discounts)..."
              className="w-full pl-12 pr-10 py-3.5 bg-stone-50 border border-stone-300 rounded-lg text-stone-900 placeholder-stone-400 text-sm md:text-base focus:outline-hidden focus:ring-2 focus:ring-[#11142A] focus:border-transparent transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: "All Questions" },
              { id: "ordering", label: "Ordering & Delivery" },
              { id: "craft", label: "Crafts & Fibers" },
              { id: "care", label: "Care & Maintenance" },
              { id: "trade", label: "Trade & Bespoke" },
              { id: "guide", label: "Buying Guide ↓" },
            ].map((tab) => {
              if (tab.id === "guide") {
                return (
                  <a
                    key={tab.id}
                    href="#buying-guide"
                    className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium border border-stone-300 text-stone-700 bg-stone-100 hover:bg-stone-200 transition"
                  >
                    {tab.label}
                  </a>
                );
              }
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition ${
                    isActive
                      ? "bg-[#11142A] text-white shadow-xs"
                      : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Grid: Aside concierge box + FAQ accordions */}
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sidebar Concierge Desk */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 order-2 lg:order-1">
            <div className="bg-white p-6 sm:p-8 border border-stone-200 shadow-sm rounded-xl space-y-6">
              <div>
                <span className="text-[11px] font-bold tracking-widest uppercase text-stone-400 block mb-1">
                  Atelier Concierge
                </span>
                <h3 className="font-serif text-2xl text-stone-900">
                  Require Dedicated Guidance?
                </h3>
                <p className="text-stone-600 text-sm mt-2 leading-relaxed">
                  Have an architect blueprint, CAD rendering, or specific commercial contract question? Speak directly with our advisory desk.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href="https://wa.me/971582549695?text=Hi%2C%20I%20have%20a%20question%20about%20Knotiq%20Rugs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 p-3 rounded-lg border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition group"
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-stone-900 group-hover:text-emerald-800">
                      WhatsApp Concierge
                    </span>
                    <span className="text-xs text-stone-500">Instant answers 7 days/week</span>
                  </div>
                </a>

                <a
                  href="mailto:info@knotiqrugs.com"
                  className="flex items-center gap-3.5 p-3 rounded-lg border border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition group"
                >
                  <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-800 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-stone-900">
                      Email Atelier Support
                    </span>
                    <span className="text-xs text-stone-500">info@knotiqrugs.com &middot; within 24h</span>
                  </div>
                </a>

                <a
                  href="tel:+971582549695"
                  className="flex items-center gap-3.5 p-3 rounded-lg border border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition group"
                >
                  <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-800 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-stone-900">
                      Call Commercial Desk
                    </span>
                    <span className="text-xs text-stone-500">
                      Mon–Fri 9am – 6pm GST (UTC+4)
                    </span>
                  </div>
                </a>
              </div>

              <div className="pt-4 border-t border-stone-200">
                <Link
                  href="/customize-inquiry"
                  className="block w-full py-3 text-center bg-[#11142A] text-white font-medium text-xs tracking-wider uppercase rounded-sm hover:bg-neutral-800 transition"
                >
                  Start Custom Inquiry
                </Link>
              </div>
            </div>
          </aside>

          {/* Right Accordions */}
          <div className="lg:col-span-8 order-1 lg:order-2 space-y-6">
            {filteredFaqs.length === 0 ? (
              <div className="p-10 text-center bg-white border border-stone-200 rounded-xl space-y-3">
                <p className="text-stone-700 font-medium">
                  No matching questions found for &ldquo;{searchQuery}&rdquo;.
                </p>
                <p className="text-sm text-stone-500">
                  Try searching for another topic or speak directly with our WhatsApp concierge.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                  className="text-xs font-semibold text-stone-900 underline mt-2"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <Accordion
                type="single"
                collapsible
                value={activeAccordion}
                onValueChange={setActiveAccordion}
                className="w-full space-y-4"
              >
                {filteredFaqs.map((faq) => (
                  <AccordionItem
                    key={faq.id}
                    value={faq.id}
                    id={faq.slug}
                    className="bg-white border border-stone-200 rounded-xl px-5 sm:px-6 shadow-2xs scroll-mt-32 overflow-hidden transition hover:border-stone-300"
                  >
                    <AccordionTrigger className="hover:no-underline py-5 text-left group">
                      <div className="flex items-center justify-between w-full pr-4">
                        <span className="font-serif text-base sm:text-lg text-stone-900 group-hover:text-stone-700 transition">
                          {faq.question}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleCopyDeepLink(faq.slug, e)}
                          title="Copy direct link to this question"
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-stone-400 hover:text-stone-800 transition shrink-0 ml-2"
                          aria-label={`Copy link for ${faq.question}`}
                        >
                          {copiedSlug === faq.slug ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <LinkIcon className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-stone-600 leading-relaxed text-sm sm:text-base pb-6 pt-1 border-t border-stone-100">
                      <p>{faq.answer}</p>
                      <div className="mt-4 pt-3 flex items-center justify-between text-xs text-stone-400 border-t border-stone-50">
                        <span className="uppercase tracking-wider">
                          Section: {faq.category}
                        </span>
                        <a
                          href={`#${faq.slug}`}
                          onClick={(e) => handleCopyDeepLink(faq.slug, e)}
                          className="hover:underline flex items-center gap-1 text-stone-500 hover:text-stone-900"
                        >
                          <span>{copiedSlug === faq.slug ? "Copied!" : "Share Link"}</span>
                        </a>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>
        </div>

        {/* Section: Comprehensive Buying & Spec Guide */}
        <section
          id="buying-guide"
          className="mt-20 pt-16 border-t border-stone-200 space-y-12 scroll-mt-24"
        >
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold tracking-[0.2em] text-stone-400 uppercase block">
              Atelier Resource
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl text-stone-900">
              The Comprehensive Rug Buying &amp; Spec Guide
            </h2>
            <p className="text-stone-600 text-base sm:text-lg leading-relaxed">
              Choosing the right carpet requires balancing foot traffic, pile density, room architecture, and material properties. Use our atelier guide below to specify with confidence.
            </p>
          </div>

          {/* Guide Grid: 4 pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 1. Sizing & Room Placement */}
            <div className="bg-white p-8 border border-stone-200 rounded-xl space-y-4 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900">
                <Maximize2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl text-stone-900">
                1. Sizing &amp; Room Scale
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                A common design mistake is selecting an undersized rug that floats disconnectedly. A properly scaled rug anchors the seating layout:
              </p>
              <ul className="text-xs sm:text-sm text-stone-700 space-y-2 list-disc pl-5">
                <li>
                  <strong>Living Rooms:</strong> Either all furniture legs rest on the rug, or at least the front legs of sofas and accent chairs sit 8–10 inches inside the border. Standard: 8×10 ft (240×300 cm) or 9×12 ft (270×360 cm).
                </li>
                <li>
                  <strong>Dining Rooms:</strong> The rug should extend at least 24–30 inches beyond the table perimeter on all sides so chairs stay completely on the pile when pulled out.
                </li>
                <li>
                  <strong>Bedrooms:</strong> For Queen/King beds, orient the rug perpendicular to the bed with 24–36 inches extending on both sides and past the foot of the bed.
                </li>
              </ul>
            </div>

            {/* 2. Fiber & Material Comparison */}
            <div className="bg-white p-8 border border-stone-200 rounded-xl space-y-4 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl text-stone-900">
                2. Fibers &amp; Material Selection
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Fiber determines longevity, stain resistance, and tactile sheen:
              </p>
              <ul className="text-xs sm:text-sm text-stone-700 space-y-2 list-disc pl-5">
                <li>
                  <strong>New Zealand Virgin Wool:</strong> Highest resilience and natural lanolin barrier against stains. Outstanding acoustic absorption and long-term durability for high-traffic zones.
                </li>
                <li>
                  <strong>Mulberry Filament Silk:</strong> Museum-grade sheen and ultra-fine knot definition. Best suited for master suites, formal drawing rooms, and low-traffic galleries.
                </li>
                <li>
                  <strong>Bamboo Silk &amp; Viscose:</strong> Soft luminous sheen mimicking silk at an accessible price point; ideal for modern color gradation in dry residential areas.
                </li>
                <li>
                  <strong>Belgian Linen &amp; Jute:</strong> Organic earthy texture, highly durable, zero-pile natural breathing floorcoverings.
                </li>
              </ul>
            </div>

            {/* 3. Weaving Craft Breakdown */}
            <div className="bg-white p-8 border border-stone-200 rounded-xl space-y-4 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl text-stone-900">
                3. Weaving Craft Breakdown
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Understanding the 5 constructions ensures the right performance level:
              </p>
              <ul className="text-xs sm:text-sm text-stone-700 space-y-2 list-disc pl-5">
                <li>
                  <strong>Hand-Knotted:</strong> Knot-by-knot tied on vertical looms. 50+ year lifespan. Truly an appreciating family heirloom.
                </li>
                <li>
                  <strong>Hand-Tufted:</strong> Dense pile with latex/cotton secondary backing. Sculpted relief, fast turnaround, exceptional value for luxury residences.
                </li>
                <li>
                  <strong>Hand-Loom:</strong> Warp and weft interlaced rhythmically on frame looms. Modern micro-textures, ribbed linear geometry.
                </li>
                <li>
                  <strong>Flat-Weave (Dhurrie):</strong> Reversible, zero pile, easy to clean, highly suited for dining areas and hotel hallways.
                </li>
              </ul>
            </div>

            {/* 4. Decision Matrix: How to Choose */}
            <div className="bg-white p-8 border border-stone-200 rounded-xl space-y-4 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl text-stone-900">
                4. Selection Decision Matrix
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Quick rules of thumb for your project specifications:
              </p>
              <div className="space-y-3 text-xs sm:text-sm text-stone-700">
                <div className="p-3 bg-stone-50 rounded-md">
                  <span className="font-semibold block text-stone-900">
                    High Traffic &amp; Pets:
                  </span>
                  Specify 100% New Zealand Wool in Hand-Knotted or Flat-Weave. Avoid high-percentage viscose.
                </div>
                <div className="p-3 bg-stone-50 rounded-md">
                  <span className="font-semibold block text-stone-900">
                    Formal Luxury &amp; Luster:
                  </span>
                  Specify Wool-Silk blend (70% Wool, 30% Silk) or pure Silk in Hand-Knotted 100+ KPSI.
                </div>
                <div className="p-3 bg-stone-50 rounded-md">
                  <span className="font-semibold block text-stone-900">
                    Bespoke Speed (Under 5 Weeks):
                  </span>
                  Specify Hand-Tufted or Hand-Loom in custom dimensions.
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
