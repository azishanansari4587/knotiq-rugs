import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Building2,
  Sparkles,
  Truck,
  CheckCircle2,
  FileCheck,
  Layers,
  Scale,
  Lock,
  Globe2,
  Mail,
} from "lucide-react";
import { IconBrandWhatsapp as WhatsApp } from "@tabler/icons-react";
import { tradeConfig } from "@/lib/tradeConfig";
import { siteConfig } from "@/lib/siteConfig";
import { TradeFaqSection } from "@/components/trade/TradeFaqSection";

export const metadata: Metadata = {
  title: "B2B Trade Program | Wholesale & Retail Rug Partnerships | Knotiq Rugs",
  description:
    "Direct atelier manufacturing in Bhadohi for wholesale distributors and retail stockists. Factory-direct pricing, custom sizing, private labeling, and insured worldwide delivery.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/trade",
  },
  openGraph: {
    title: "B2B Trade Program - Wholesale & Retail Rug Partnerships | Knotiq Rugs",
    description:
      "Partner directly with master artisans in Bhadohi. Factory-direct wholesale pricing, bespoke sizing, private label manufacturing, and global insured freight.",
    url: "https://www.knotiqrugs.com/trade",
    siteName: "Knotiq Rugs",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "B2B Trade Program - Wholesale & Retail Rugs | Knotiq Rugs",
    description:
      "Direct atelier rug manufacturing in Bhadohi. Factory-direct trade pricing and custom private label programs.",
  },
};

export default function TradeLandingPage() {
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hello Knotiq Trade Team, I am interested in applying for your B2B Trade Program."
  )}`;

  // JSON-LD Schemas
  const jsonLdOrganization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Knotiq Rugs",
    url: "https://www.knotiqrugs.com",
    logo: "https://www.knotiqrugs.com/icon.png",
    description:
      "Luxury handmade rug manufacturer based in Bhadohi, India with international concierge coordination in Dubai.",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.contact.phone,
      contactType: "trade inquiries",
      email: tradeConfig.notifyEmail,
      availableLanguage: ["English", "Hindi", "Arabic"],
    },
  };

  const jsonLdWebPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": "https://www.knotiqrugs.com/trade#webpage",
    url: "https://www.knotiqrugs.com/trade",
    name: "B2B Trade Program | Wholesalers & Retailers | Knotiq Rugs",
    description:
      "Direct atelier manufacturing in Bhadohi for wholesale distributors and retail stockists. Factory-direct pricing, custom sizing, private labeling, and insured worldwide delivery.",
  };

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tradeConfig.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="w-full bg-[#fbfbf9] text-stone-900 dark:bg-[#0f1115] dark:text-stone-100 min-h-screen">
      {/* Structured Data Scripts */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebPage) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />

      {/* =========================================================================
          SECTION 1: HERO
          ========================================================================= */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 border-b border-stone-200/80 dark:border-stone-800 overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/60 via-transparent to-transparent dark:from-amber-950/20 dark:via-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium uppercase tracking-widest text-stone-700 dark:text-stone-300 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Knotiq Trade Program &bull; Wholesalers &amp; Retailers</span>
            </div>

            {/* Main Heading */}
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-stone-900 dark:text-stone-100 leading-[1.12] mb-6">
              Direct Atelier Manufacturing for Global Wholesalers &amp; Retailers
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg lg:text-xl text-stone-600 dark:text-stone-300 font-light leading-relaxed mb-10 max-w-3xl mx-auto">
              Partner directly with our master weaving ateliers in Bhadohi, India,
              coordinated through our international Dubai concierge. Benefit from
              factory-direct pricing, bespoke sizing, private labeling, and fully
              insured worldwide delivery.
            </p>

            {/* CTA Group */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
              <Link
                href="/trade/apply"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900 text-sm font-medium tracking-wide shadow-lg hover:bg-stone-800 dark:hover:bg-white transition-all transform hover:-translate-y-0.5"
              >
                <span>Apply for Trade Access</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#tracks"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-sm font-medium tracking-wide hover:bg-stone-50 dark:hover:bg-stone-750 transition-all"
              >
                <span>Explore Tracks &amp; Capabilities</span>
              </a>
              <Link
                href="/login?callbackUrl=/trade/portal/dashboard"
                className="text-xs uppercase tracking-wider text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 py-2 sm:ml-2 flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Existing Member? Sign In</span>
              </Link>
            </div>

            {/* Trust Pill Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-stone-200/60 dark:border-stone-800/80 text-left">
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-amber-700 dark:text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-stone-900 dark:text-stone-200">
                    Bhadohi Ateliers
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Direct loom manufacturing
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe2 className="w-5 h-5 text-amber-700 dark:text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-stone-900 dark:text-stone-200">
                    Dubai Concierge
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Global coordination lounge
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-amber-700 dark:text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-stone-900 dark:text-stone-200">
                    Insured Freight
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Air &amp; container delivery
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-700 dark:text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-stone-900 dark:text-stone-200">
                    Trade Protection
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Gated commercial terms
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: TWO TRACK CARDS (WHOLESALE & RETAIL)
          ========================================================================= */}
      <section id="tracks" className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs uppercase tracking-widest font-semibold text-amber-700 dark:text-amber-500 mb-3">
            Tailored Commercial Structures
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal">
            Choose Your Partnership Track
          </h2>
          <p className="text-stone-600 dark:text-stone-300 mt-4 text-sm sm:text-base leading-relaxed">
            Our trade program offers dedicated commercial workflows engineered for high-volume
            distributors as well as design-led retail boutiques.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {tradeConfig.tracks.map((track) => (
            <div
              key={track.id}
              className="relative flex flex-col justify-between rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-8 sm:p-10 shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700">
                    {track.badge}
                  </span>
                  <span className="text-xs text-stone-400 uppercase tracking-widest font-mono">
                    Track &bull; {track.id.toUpperCase()}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                  {track.name}
                </h3>
                <p className="text-xs font-medium text-amber-800 dark:text-amber-400 uppercase tracking-wide mb-4">
                  {track.tagline}
                </p>
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-6">
                  {track.shortDescription}
                </p>

                <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-700/60 mb-6">
                  <span className="block text-xs uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 mb-1">
                    Ideal Profile
                  </span>
                  <span className="text-xs sm:text-sm text-stone-800 dark:text-stone-200">
                    {track.whoItsFor}
                  </span>
                </div>

                <div className="space-y-3 mb-8">
                  <p className="text-xs uppercase tracking-wider font-semibold text-stone-900 dark:text-stone-200">
                    Key Advantages
                  </p>
                  {track.benefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-normal">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-stone-100 dark:border-stone-800">
                <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-5">
                  <span>Minimums:</span>
                  <span className="font-medium text-stone-800 dark:text-stone-200">
                    {track.minimumOrderText}
                  </span>
                </div>
                <Link
                  href={`/trade/apply?track=${track.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900 text-sm font-medium hover:bg-stone-800 dark:hover:bg-white transition-colors"
                >
                  <span>Apply for {track.name.split(" ")[0]} Track</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: WHY PARTNER WITH KNOTIQ (6 PILLARS)
          ========================================================================= */}
      <section className="py-20 md:py-28 bg-stone-100/70 dark:bg-stone-900/40 border-y border-stone-200/80 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs uppercase tracking-widest font-semibold text-amber-700 dark:text-amber-500 mb-3">
              Direct Manufacturing Value
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal">
              Why Global Trade Partners Choose Knotiq
            </h2>
            <p className="text-stone-600 dark:text-stone-300 mt-4 text-sm sm:text-base leading-relaxed">
              We bridge time-honored artisanal mastery with contemporary international commerce,
              delivering transparency, reliable lead times, and uncompromised yarn quality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-6">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                True Atelier Direct
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                By manufacturing in our own Bhadohi weaving centers, we eliminate middle-tier agents,
                export brokers, and showroom markups to deliver authentic factory pricing.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-6">
                <Globe2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Dubai Trade Concierge
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Our UAE trade presence provides seamless timezone overlap for Europe, Middle East,
                and the Americas, coordinating physical swatch reviews and project inquiries.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Noble Materials Only
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Hand-selected New Zealand wool, natural Chinese mulberry silks, organic bamboo viscose,
                and premium long-staple cotton dyed with high-fastness Swiss formulations.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-6">
                <Scale className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Architectural Scaling
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                From curated boutique standard sizes up to monumental palace and grand ballroom dimensions
                exceeding 30 feet seamless width on our specialized heavy looms.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-6">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Insured Door-to-Door Freight
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Complete container (FCL/LCL) sea logistics and express air courier options with full export
                customs documentation, marine transit insurance, and tracking.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-6">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Assigned Account Manager
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Every approved partner is assigned a dedicated trade manager who oversees sample approvals,
                custom strike-offs, loom milestones, and shipping schedules.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: HOW IT WORKS (4 STEPS)
          ========================================================================= */}
      <section className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs uppercase tracking-widest font-semibold text-amber-700 dark:text-amber-500 mb-3">
            Onboarding Workflow
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal">
            How to Access Trade Partnerships
          </h2>
          <p className="text-stone-600 dark:text-stone-300 mt-4 text-sm sm:text-base leading-relaxed">
            Our onboarding is streamlined to verify legitimate trade credentials while protecting
            proprietary trade pricing for certified industry professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          {/* Step 1 */}
          <div className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            <span className="w-12 h-12 rounded-full bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 flex items-center justify-center text-base font-serif font-bold mb-5">
              1
            </span>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-2">
              Submit Application
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Complete the 4-step wizard with your business registration, tax ID, and projected sourcing volume.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            <span className="w-12 h-12 rounded-full bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 flex items-center justify-center text-base font-serif font-bold mb-5">
              2
            </span>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-2">
              Credential Review
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Our trade committee reviews your application within {tradeConfig.responseTimeText}.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            <span className="w-12 h-12 rounded-full bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 flex items-center justify-center text-base font-serif font-bold mb-5">
              3
            </span>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-2">
              Portal Activation
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Log into the secure B2B Portal to view wholesale discounts, download catalogs, and order swatches.
            </p>
          </div>

          {/* Step 4 */}
          <div className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            <span className="w-12 h-12 rounded-full bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 flex items-center justify-center text-base font-serif font-bold mb-5">
              4
            </span>
            <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-2">
              RFQ &amp; Production
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Submit digital RFQs, approve custom strike-offs, and track loom reservations through to delivery.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: WHAT YOU CAN SOURCE (CRAFTS & PRODUCTS)
          ========================================================================= */}
      <section className="py-20 md:py-28 bg-stone-100/70 dark:bg-stone-900/40 border-y border-stone-200/80 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs uppercase tracking-widest font-semibold text-amber-700 dark:text-amber-500 mb-3">
              Production Scope
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal">
              What You Can Source
            </h2>
            <p className="text-stone-600 dark:text-stone-300 mt-4 text-sm sm:text-base leading-relaxed">
              Comprehensive rug constructions and soft furnishing textiles manufactured to order
              with rigorous quality inspection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400 block mb-1">
                Heirloom Standard
              </span>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Hand-Knotted Rugs
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                60 to 300+ knots per square inch. Crafted knot-by-knot in pure wool and genuine silk blends for generational longevity.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400 block mb-1">
                Versatile Luxury
              </span>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Hand-Tufted Rugs
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Plush deep pile, multi-level relief carving, and rapid turnaround for hospitality suites and residential projects.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400 block mb-1">
                Reversible Texture
              </span>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Flat-Weaves &amp; Dhurries
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Low-profile, reversible woven surfaces utilizing organic wool, raw jute, and durable cotton warps.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400 block mb-1">
                Architectural Textures
              </span>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Hand-Loom Rugs
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Refined ribbed loops, tip-sheared surfaces, and understated organic textures for serene minimalist interiors.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400 block mb-1">
                Any Dimension
              </span>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Custom &amp; Monolithic Sizing
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Extra-large palace proportions, curved cuts, hallway runners, and exact room-template dimensions.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400 block mb-1">
                Coordinated Accents
              </span>
              <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100 mb-2">
                Wall Arts &amp; Textile Accents
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Artisanal tapestry wall hangings, woven cushions, and coordinated wool throws to complete interior schemes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: CUSTOM & PRIVATE LABEL
          ========================================================================= */}
      <section id="capabilities" className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-stone-900 text-stone-100 dark:bg-stone-850 p-8 sm:p-14 lg:p-16 relative overflow-hidden">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-800 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <Layers className="w-3.5 h-3.5" />
              <span>OEM &amp; White Label Manufacturing</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-4xl font-normal tracking-tight text-white mb-6">
              {tradeConfig.customAndPrivateLabel.headline}
            </h2>

            <p className="text-sm sm:text-base text-stone-300 font-light leading-relaxed mb-8">
              {tradeConfig.customAndPrivateLabel.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              {tradeConfig.customAndPrivateLabel.capabilities.map((cap, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                  <span className="text-xs sm:text-sm text-stone-200">{cap}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Link
                href="/trade/apply"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-stone-900 text-sm font-medium hover:bg-stone-100 transition-colors"
              >
                <span>Inquire for Private Label</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-stone-800 text-stone-200 border border-stone-700 text-sm font-medium hover:bg-stone-750 transition-colors"
              >
                <WhatsApp className="w-4 h-4 text-emerald-400" />
                <span>Discuss with Concierge</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: SHIPPING & LOGISTICS SUMMARY
          ========================================================================= */}
      <section className="py-20 md:py-28 bg-stone-100/70 dark:bg-stone-900/40 border-y border-stone-200/80 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="text-xs uppercase tracking-widest font-semibold text-amber-700 dark:text-amber-500 mb-3">
              Global Freight Fulfillment
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal">
              Insured Worldwide Logistics
            </h2>
            <p className="text-stone-600 dark:text-stone-300 mt-4 text-sm sm:text-base leading-relaxed">
              {tradeConfig.commercialTerms.shippingSummaryText}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-10">
            <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center mb-4">
                <Truck className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-1">
                Express Air Freight
              </h4>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Courier air delivery for urgent projects and sample swatch approvals worldwide via DHL / FedEx.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-1">
                Ocean Containers (FCL / LCL)
              </h4>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Full 20ft &amp; 40ft container forwarding direct from Indian ports with consolidated port logistics.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center mb-4">
                <FileCheck className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100 mb-1">
                Export Compliance
              </h4>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Full documentation provided including Certificate of Origin, packing lists, and HS code classifications.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/shipping"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-stone-800 dark:text-stone-200 hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
            >
              <span>View Full Shipping &amp; Logistics Policy</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: SERVER-RENDERED FAQ ACCORDION
          ========================================================================= */}
      <section className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs uppercase tracking-widest font-semibold text-amber-700 dark:text-amber-500 mb-3">
            Trade Knowledgebase
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal">
            Frequently Asked Questions
          </h2>
          <p className="text-stone-600 dark:text-stone-300 mt-4 text-sm sm:text-base leading-relaxed">
            Everything you need to know about our business qualifications, pricing structures,
            and sampling procedures.
          </p>
        </div>

        <TradeFaqSection faqs={tradeConfig.faqs} />
      </section>

      {/* =========================================================================
          SECTION 9: FINAL CTA BAND
          ========================================================================= */}
      <section className="py-20 md:py-28 bg-stone-950 text-stone-100 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <p className="text-xs uppercase tracking-widest font-semibold text-amber-400 mb-4">
            Partner With Master Weavers
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal text-white leading-tight mb-6">
            Ready to Elevate Your Rug Sourcing Direct from the Makers?
          </h2>
          <p className="text-sm sm:text-base text-stone-400 font-light leading-relaxed max-w-2xl mx-auto mb-10">
            Submit your application today. Our trade committee will review your company credentials
            and respond within {tradeConfig.responseTimeText}.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              href="/trade/apply"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-stone-900 text-sm font-medium tracking-wide shadow-lg hover:bg-stone-100 transition-all transform hover:-translate-y-0.5"
            >
              <span>Apply for Trade Program</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-stone-850 text-white border border-stone-750 text-sm font-medium tracking-wide hover:bg-stone-800 transition-all"
            >
              <WhatsApp className="w-4 h-4 text-emerald-400" />
              <span>Inquire via WhatsApp</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-stone-400 pt-8 border-t border-stone-850">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-stone-400" />
              <a
                href={`mailto:${tradeConfig.notifyEmail}`}
                className="hover:text-stone-200 transition-colors underline"
              >
                {tradeConfig.notifyEmail}
              </a>
            </span>
            <span className="text-stone-600">&bull;</span>
            <span>Bhadohi, Uttar Pradesh &bull; Dubai, UAE</span>
            <span className="text-stone-600">&bull;</span>
            <span className="text-stone-500">{tradeConfig.dataRetentionNote}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
