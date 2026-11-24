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
import { WhatsApp } from "@/components/ui/brand-icons";
import { tradeConfig } from "@/lib/tradeConfig";
import { siteConfig } from "@/lib/siteConfig";
import { TradeFaqSection } from "@/components/trade/TradeFaqSection";
import { TradeCatalogRequestButton } from "@/components/trade/TradeCatalogRequestButton";
import { IndicativePricingBlock } from "@/components/trade/IndicativePricingBlock";
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface TradePageProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: TradePageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/trade", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "برنامج التجارة والأعمال B2B | شراكات واستيراد السجاد الفاخر | نوتيك راجز Knotiq Rugs"
    : "B2B Trade Program | Wholesale, Retail & Designer Partnerships | Knotiq Rugs";

  const description = isAr
    ? "تصنيع مباشر في ورشتنا في بهادوهي لكبار المستوردين، ومتاجر التجزئة الفاخرة، ومصممي الديكور. أسعار الجملة المباشرة، تفصيل معماري، وشحن دولي مؤمن."
    : "Direct atelier manufacturing in Bhadohi for wholesale importers, retail stockists, and interior designers. Factory-direct trade pricing, custom sizes, memo rug loans, and insured worldwide delivery.";

  return {
    title,
    description,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: "Knotiq Rugs",
      type: "website",
      ...ogLocales,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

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
    <div className="w-full bg-bg text-ink selection:bg-surface-raised min-h-screen">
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
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 border-b border-line bg-surface/40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line text-xs font-medium uppercase tracking-widest text-ink-muted mb-6">
              <Sparkles className="w-3.5 h-3.5 text-accent-terracotta" />
              <span>Knotiq Trade Program &bull; Wholesalers, Retailers &amp; Designers</span>
            </div>

            {/* Main Heading */}
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-ink leading-[1.12] mb-6">
              Direct Atelier Manufacturing for Global Wholesalers, Retailers &amp; Designers
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg lg:text-xl text-ink-muted font-light leading-relaxed mb-10 max-w-3xl mx-auto">
              Partner directly with our master weaving ateliers in Bhadohi, India,
              coordinated through our international Dubai concierge. Benefit from
              confidential trade pricing, bespoke architectural sizing, rugs on memo,
              and fully insured worldwide door-to-door freight.
            </p>

            {/* CTA Group */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
              <Link
                href="/trade/apply"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xs bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs uppercase tracking-wider font-medium shadow-sm transition-colors"
              >
                <span>Apply for Trade Access</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <TradeCatalogRequestButton
                source="trade"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xs bg-surface border border-line text-ink hover:border-ink text-xs uppercase tracking-wider font-medium transition-colors"
              />
              <a
                href="#tracks"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xs bg-surface border border-line text-ink hover:border-ink text-xs uppercase tracking-wider font-medium transition-colors"
              >
                <span>Explore Tracks &amp; Capabilities</span>
              </a>
              <Link
                href="/trade/login?redirect=/trade/portal/dashboard"
                className="text-xs uppercase tracking-wider text-ink-muted hover:text-ink py-2 sm:ml-2 flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Existing Member? Sign In</span>
              </Link>
            </div>

            {/* Trust Pill Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-line text-left">
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-accent-terracotta shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-ink">
                    Bhadohi Ateliers
                  </h4>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Direct loom manufacturing
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe2 className="w-5 h-5 text-accent-terracotta shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-ink">
                    Dubai Concierge
                  </h4>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Global coordination lounge
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-accent-terracotta shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-ink">
                    Insured Freight
                  </h4>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Air &amp; container delivery
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-accent-terracotta shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-ink">
                    Trade Protection
                  </h4>
                  <p className="text-xs text-ink-muted mt-0.5">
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
          <span className="text-eyebrow text-accent-terracotta block mb-2">
            Tailored Commercial Structures
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink font-medium tracking-tight">
            Choose Your Partnership Track
          </h2>
          <p className="text-ink-muted mt-3 text-sm sm:text-base leading-relaxed font-light">
            Our trade program offers dedicated commercial workflows engineered for high-volume
            distributors as well as design-led retail boutiques.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {tradeConfig.tracks.map((track) => (
            <div
              key={track.id}
              className="relative flex flex-col justify-between rounded-xs bg-surface border border-line p-8 sm:p-10 shadow-xs hover:border-ink/40 transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-block px-3 py-1 rounded-xs text-[10px] font-semibold uppercase tracking-wider bg-bg text-ink border border-line">
                    {track.badge}
                  </span>
                  <span className="text-[10px] text-ink-muted uppercase tracking-widest font-mono">
                    Track &bull; {track.id.toUpperCase()}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-ink mb-2">
                  {track.name}
                </h3>
                <p className="text-xs font-medium text-accent-terracotta uppercase tracking-wide mb-4">
                  {track.tagline}
                </p>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed mb-6 font-light">
                  {track.shortDescription}
                </p>

                <div className="p-4 rounded-xs bg-bg border border-line mb-6">
                  <span className="block text-[10px] uppercase tracking-wider font-semibold text-ink-muted mb-1">
                    Ideal Profile
                  </span>
                  <span className="text-xs sm:text-sm text-ink font-medium">
                    {track.whoItsFor}
                  </span>
                </div>

                <div className="space-y-3 mb-8">
                  <p className="text-xs uppercase tracking-wider font-semibold text-ink">
                    Key Advantages
                  </p>
                  {track.benefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-ink-muted leading-relaxed font-light">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-line">
                <div className="flex items-center justify-between text-xs text-ink-muted mb-5">
                  <span>Minimum Order:</span>
                  <span className="font-medium text-ink">
                    {track.minimumOrderText}
                  </span>
                </div>
                <Link
                  href={`/trade/apply?track=${track.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xs bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs uppercase tracking-wider font-medium transition-colors"
                >
                  <span>Apply for {track.name.split(" ")[0]} Track</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Indicative Pricing Slot (renders only when non-null) */}
        <IndicativePricingBlock />
      </section>

      {/* =========================================================================
          SECTION 3: WHY PARTNER WITH KNOTIQ (6 PILLARS)
          ========================================================================= */}
      <section className="py-20 md:py-28 bg-surface/50 border-y border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-eyebrow text-accent-terracotta block mb-2">
              Direct Manufacturing Value
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink font-medium tracking-tight">
              Why Global Trade Partners Choose Knotiq
            </h2>
            <p className="text-ink-muted mt-3 text-sm sm:text-base leading-relaxed font-light">
              We bridge time-honored artisanal mastery with contemporary international commerce,
              delivering transparency, reliable lead times, and uncompromised yarn quality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-8 rounded-xs bg-bg border border-line shadow-xs">
              <div className="w-10 h-10 rounded-xs bg-surface border border-line flex items-center justify-center text-accent-terracotta mb-6">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-ink mb-2">
                True Atelier Direct
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-light">
                By manufacturing in our own Bhadohi weaving centers, we eliminate middle-tier agents,
                export brokers, and showroom markups to deliver authentic factory pricing.
              </p>
            </div>

            <div className="p-8 rounded-xs bg-bg border border-line shadow-xs">
              <div className="w-10 h-10 rounded-xs bg-surface border border-line flex items-center justify-center text-accent-terracotta mb-6">
                <Globe2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-ink mb-2">
                Dubai Trade Concierge
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-light">
                Our UAE trade presence provides seamless timezone overlap for Europe, Middle East,
                and the Americas, coordinating physical swatch reviews and project inquiries.
              </p>
            </div>

            <div className="p-8 rounded-xs bg-bg border border-line shadow-xs">
              <div className="w-10 h-10 rounded-xs bg-surface border border-line flex items-center justify-center text-accent-terracotta mb-6">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-ink mb-2">
                Noble Materials Only
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-light">
                Hand-selected New Zealand wool, natural Chinese mulberry silks, organic bamboo viscose,
                and premium long-staple cotton dyed with high-fastness Swiss formulations.
              </p>
            </div>

            <div className="p-8 rounded-xs bg-bg border border-line shadow-xs">
              <div className="w-10 h-10 rounded-xs bg-surface border border-line flex items-center justify-center text-accent-terracotta mb-6">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-ink mb-2">
                Architectural Scaling
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-light">
                From curated boutique standard sizes up to monumental palace and grand ballroom dimensions
                exceeding 30 feet seamless width on our specialized heavy looms.
              </p>
            </div>

            <div className="p-8 rounded-xs bg-bg border border-line shadow-xs">
              <div className="w-10 h-10 rounded-xs bg-surface border border-line flex items-center justify-center text-accent-terracotta mb-6">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-ink mb-2">
                Insured Door-to-Door Freight
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-light">
                Complete container (FCL/LCL) sea logistics and express air courier options with full export
                customs documentation, marine transit insurance, and tracking.
              </p>
            </div>

            <div className="p-8 rounded-xs bg-bg border border-line shadow-xs">
              <div className="w-10 h-10 rounded-xs bg-surface border border-line flex items-center justify-center text-accent-terracotta mb-6">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-medium text-ink mb-2">
                Assigned Account Manager
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-light">
                Every approved partner is assigned a dedicated trade manager who oversees sample approvals,
                custom strike-offs, loom milestones, and shipping schedules.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: ONBOARDING WORKFLOW (4 STEPS)
          ========================================================================= */}
      <section className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-eyebrow text-accent-terracotta block mb-2">
            Onboarding Workflow
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink font-medium tracking-tight">
            How to Access Trade Partnerships
          </h2>
          <p className="text-ink-muted mt-3 text-sm sm:text-base leading-relaxed font-light">
            Our onboarding is streamlined to verify legitimate trade credentials while protecting
            proprietary trade pricing for certified industry professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="relative flex flex-col items-center text-center p-6 rounded-xs bg-surface border border-line">
            <span className="w-10 h-10 rounded-xs bg-accent-navy text-bg flex items-center justify-center text-sm font-serif font-medium mb-4">
              01
            </span>
            <h3 className="font-serif text-lg font-medium text-ink mb-2">
              Submit Application
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed font-light">
              Complete the 4-step wizard with your business registration, tax ID, and projected sourcing volume.
            </p>
          </div>

          <div className="relative flex flex-col items-center text-center p-6 rounded-xs bg-surface border border-line">
            <span className="w-10 h-10 rounded-xs bg-accent-navy text-bg flex items-center justify-center text-sm font-serif font-medium mb-4">
              02
            </span>
            <h3 className="font-serif text-lg font-medium text-ink mb-2">
              Credential Review
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed font-light">
              Our trade committee reviews your credentials within {tradeConfig.responseTimeText}.
            </p>
          </div>

          <div className="relative flex flex-col items-center text-center p-6 rounded-xs bg-surface border border-line">
            <span className="w-10 h-10 rounded-xs bg-accent-navy text-bg flex items-center justify-center text-sm font-serif font-medium mb-4">
              03
            </span>
            <h3 className="font-serif text-lg font-medium text-ink mb-2">
              Portal Activation
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed font-light">
              Log into the secure B2B Portal to view wholesale discounts, download catalogs, and order swatches.
            </p>
          </div>

          <div className="relative flex flex-col items-center text-center p-6 rounded-xs bg-surface border border-line">
            <span className="w-10 h-10 rounded-xs bg-accent-navy text-bg flex items-center justify-center text-sm font-serif font-medium mb-4">
              04
            </span>
            <h3 className="font-serif text-lg font-medium text-ink mb-2">
              RFQ &amp; Production
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed font-light">
              Submit digital RFQs, approve custom strike-offs, and track loom reservations through to delivery.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: CUSTOM & PRIVATE LABEL
          ========================================================================= */}
      <section id="capabilities" className="py-20 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xs bg-accent-navy text-bg p-8 sm:p-14 lg:p-16 border border-line">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-bg/10 text-accent-terracotta text-xs font-semibold uppercase tracking-wider mb-6">
              <Layers className="w-3.5 h-3.5" />
              <span>OEM &amp; White Label Manufacturing</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-4xl font-normal tracking-tight text-bg mb-6">
              {tradeConfig.customAndPrivateLabel.headline}
            </h2>

            <p className="text-sm sm:text-base text-bg/80 font-light leading-relaxed mb-8">
              {tradeConfig.customAndPrivateLabel.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              {tradeConfig.customAndPrivateLabel.capabilities.map((cap, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-accent-terracotta shrink-0 mt-1" />
                  <span className="text-xs sm:text-sm text-bg/90 font-light">{cap}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Link
                href="/trade/apply"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xs bg-bg text-ink text-xs uppercase tracking-wider font-medium hover:bg-surface transition-colors cursor-pointer"
              >
                <span>Inquire for Private Label</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xs bg-transparent text-bg border border-bg/40 text-xs uppercase tracking-wider font-medium hover:bg-bg/10 transition-colors"
              >
                <WhatsApp className="w-4 h-4 text-emerald-400" />
                <span>Discuss with Concierge</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: SERVER-RENDERED FAQ ACCORDION
          ========================================================================= */}
      <section className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-line">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-eyebrow text-accent-terracotta block mb-2">
            Trade Knowledgebase
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink font-medium tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-ink-muted mt-3 text-sm sm:text-base leading-relaxed font-light">
            Everything you need to know about our business qualifications, pricing structures,
            and sampling procedures.
          </p>
        </div>

        <TradeFaqSection faqs={tradeConfig.faqs} />
      </section>

      {/* =========================================================================
          SECTION 7: FINAL CTA BAND
          ========================================================================= */}
      <section className="py-20 md:py-28 bg-surface border-t border-line text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-eyebrow text-accent-terracotta block mb-3">
            Partner With Master Weavers
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium text-ink leading-tight mb-6">
            Ready to Elevate Your Rug Sourcing Direct from the Makers?
          </h2>
          <p className="text-sm sm:text-base text-ink-muted font-light leading-relaxed max-w-2xl mx-auto mb-10">
            Submit your application today. Our trade committee will review your company credentials
            and respond within {tradeConfig.responseTimeText}.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              href="/trade/apply"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xs bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs uppercase tracking-wider font-medium shadow-sm transition-colors cursor-pointer"
            >
              <span>Apply for Trade Program</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xs bg-bg text-ink border border-line text-xs uppercase tracking-wider font-medium hover:border-ink transition-colors"
            >
              <WhatsApp className="w-4 h-4 text-emerald-700" />
              <span>Inquire via WhatsApp</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-ink-muted pt-8 border-t border-line">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-ink-muted" />
              <a
                href={`mailto:${tradeConfig.notifyEmail}`}
                className="hover:text-ink transition-colors underline"
              >
                {tradeConfig.notifyEmail}
              </a>
            </span>
            <span>&bull;</span>
            <span>Bhadohi, Uttar Pradesh &bull; Dubai, UAE</span>
            <span>&bull;</span>
            <span>{tradeConfig.dataRetentionNote}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
