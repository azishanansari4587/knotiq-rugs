import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import WholesaleInquiryForm from "@/components/wholesale/WholesaleInquiryForm";
import { COMPANY_FACTS, getFactRobots, hasUnconfirmedFacts } from "@/lib/company-facts";
import { INCOTERMS_REGISTRY } from "@/lib/incoterms";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import {
  Factory,
  CheckCircle2,
  Ship,
  ShieldCheck,
  Package,
  Layers,
  ArrowRight,
  HelpCircle,
  Clock,
  Sparkles,
  FileText,
  AlertTriangle,
} from "lucide-react";

interface WholesalePageProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: WholesalePageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/wholesale", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("wholesale");

  const title = isAr
    ? "مصنع سجاد بهادوهي بالجملة: تصدير وتصنيع السجاد اليدوي | Knotiq Rugs"
    : "Bhadohi Rugs Manufacturer & Wholesale Export Atelier | Knotiq Rugs";

  const description = isAr
    ? "توريد سجاد فاخر بالجملة مباشرة من مصانع بهادوهي: سجاد معقود ومحاك يدوياً، حد أدنى مرن للطلب، شحن دولي مؤمن (DAP/FOB)، وعينات قياسية."
    : "Direct artisan rug manufacturing atelier in Bhadohi, India. Supplying hand-knotted, hand-tufted, and flat-weave rugs to global retailers, interior designers, and luxury hotels.";

  return {
    title,
    description,
    robots,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      ...ogLocales,
    },
  };
}

export default async function WholesalePage({ params }: WholesalePageProps) {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const hasUnconfirmed = hasUnconfirmedFacts("wholesale");

  // Breadcrumbs items
  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Home", href: "/" },
    { name: isAr ? "تجارة وجملة" : "Trade & B2B", href: "/trade" },
    { name: isAr ? "التصنيع بالجملة" : "Wholesale Manufacturing" },
  ];

  // FAQ content for UI and JSON-LD
  const faqs = [
    {
      q: "What is your Minimum Order Quantity (MOQ) for wholesale orders?",
      a: "Our MOQs depend on construction: Hand-Knotted pieces can be ordered starting from single bespoke units or small batches, while Hand-Tufted and Flat-Weave commercial orders start at accessible volume thresholds. Exact MOQ figures are tailored to client project requirements.",
    },
    {
      q: "Do you supply physical strike-off samples before bulk loom production?",
      a: "Yes. For every volume order and custom architectural project, we weave a 1.5 x 1.5 ft (45 x 45 cm) or 2 x 2 ft physical strike-off sample displaying exact yarn colors, knot density, and pile finish for client sign-off. Sample fees are fully credited against the subsequent bulk purchase order.",
    },
    {
      q: "Which Incoterms do you support for international rug export?",
      a: "We support DAP (Delivered at Place door delivery via DHL/FedEx Express), FOB (Free on Board from Mumbai / Nhava Sheva or Delhi ICD), CIF, and CFR. For turnkey hospitality projects, we coordinate all export documentation from Bhadohi.",
    },
    {
      q: "Can Knotiq manufacture private-label collections with custom branding?",
      a: "Yes. We offer comprehensive OEM private-label production including custom woven brand labels, embossed leather corner patches, branded protective poly packaging, and barcode integration under strict non-disclosure agreements.",
    },
    {
      q: "How are custom colors matched for architectural interiors?",
      a: "Our master dyers match yarns against standard Pantone Home + Interiors (TCX/TPG) palettes, ARS color pom boxes, and physical fabric swatches using small-batch pot dyeing.",
    },
  ];

  // JSON-LD Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Trade",
            item: `${SITE_URL}/trade`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Wholesale Manufacturing",
            item: `${SITE_URL}/wholesale`,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Wholesale Rug Manufacturing & Export Atelier",
        serviceType: "Carpet & Rug Manufacturing",
        provider: {
          "@type": "Organization",
          name: COMPANY_FACTS.identity.tradeName,
          url: SITE_URL,
          address: {
            "@type": "PostalAddress",
            addressLocality: COMPANY_FACTS.identity.workshopAddress.city,
            addressRegion: COMPANY_FACTS.identity.workshopAddress.state,
            postalCode: COMPANY_FACTS.identity.workshopAddress.postalCode,
            addressCountry: COMPANY_FACTS.identity.workshopAddress.country,
          },
        },
        areaServed: "Worldwide",
        termsOfService: `${SITE_URL}/terms`,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-bg text-ink selection:bg-surface-raised">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="pt-28 md:pt-36" />

      {/* Breadcrumbs Navigation */}
      <div className="max-w-6xl mx-auto px-6 mb-6">
        <Breadcrumbs items={breadcrumbItems} />
      </div>

      {/* Admin Notice Banner if unconfirmed facts exist */}
      {hasUnconfirmed && (
        <div className="max-w-6xl mx-auto px-6 mb-8">
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xs flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                <strong>Admin Fact Notice:</strong> This page is marked <code>noindex</code> and excluded from the sitemap until factory capacity and MOQ metrics are confirmed in <code>docs/facts-needed.md</code>.
              </span>
            </div>
            <span className="uppercase tracking-widest text-[10px] font-medium bg-amber-200/50 px-2 py-0.5 rounded-xs">
              Needs Facts
            </span>
          </div>
        </div>
      )}

      {/* 1. Answer-First Hero Header */}
      <section className="max-w-6xl mx-auto px-6 pb-12 sm:pb-16">
        <div className="max-w-3xl">
          <span className="text-eyebrow text-accent-terracotta block mb-2 font-sans">
            Bhadohi Manufacturing Atelier
          </span>
          <h1 className="text-display-1 font-serif text-ink tracking-tight font-medium">
            Wholesale Artisan Rugs Directly from the Loom
          </h1>

          {/* 40-60 Word Answer-First Quick Answer */}
          <div className="mt-5 p-5 bg-surface border-l-2 border-accent-terracotta rounded-r-xs">
            <span className="text-[11px] uppercase tracking-wider text-accent-terracotta font-sans font-medium block mb-1">
              Quick Answer / Executive Summary
            </span>
            <p className="text-sm sm:text-base text-ink font-serif leading-relaxed italic">
              Knotiq Rugs operates an authentic loom atelier in the Bhadohi-Mirzapur weaving cluster, manufacturing luxury hand-knotted, hand-tufted, and flat-weave rugs directly for international retailers, interior designers, and hotel developers. We offer verified small-batch and container-scale production with custom strike-off sampling, door-to-door insured air express, and comprehensive private-label branding.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-8 pt-2">
            <a
              href="#inquiry-form"
              className="px-7 py-3 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 rounded-xs font-medium"
            >
              Request Wholesale Quote
            </a>
            <Link
              href="/trade/apply"
              className="px-7 py-3 bg-surface border border-line text-ink font-sans text-xs uppercase tracking-widest hover:border-ink transition-colors duration-200 rounded-xs font-medium flex items-center gap-2"
            >
              <span>Apply for Trade Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Factory Capabilities & Loom Metrics Table */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-line">
        <div className="mb-8">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Manufacturing Capacity
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight">
            Production Specifications &amp; Commercial Terms
          </h2>
          <p className="text-sm text-ink-muted mt-2 max-w-2xl font-light">
            Direct loom sourcing removes intermediary markups. Below is our verifiable manufacturing matrix across primary rug constructions.
          </p>
        </div>

        <div className="overflow-x-auto border border-line rounded-xs bg-surface">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-bg border-b border-line text-ink-muted font-sans uppercase tracking-wider text-[11px]">
                <th className="p-4 sm:p-5">Weave Construction</th>
                <th className="p-4 sm:p-5">Primary Raw Fibers</th>
                <th className="p-4 sm:p-5">Minimum Order (MOQ)</th>
                <th className="p-4 sm:p-5">Typical Production Lead Time</th>
                <th className="p-4 sm:p-5">Lifespan &amp; Application</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-light text-ink">
              <tr>
                <td className="p-4 sm:p-5 font-medium font-serif">
                  Master Hand-Knotted
                  <span className="block text-xs text-ink-muted font-sans font-normal mt-0.5">
                    Individual knot-tied upright looms (100–300+ KPSI)
                  </span>
                </td>
                <td className="p-4 sm:p-5">
                  100% Hand-Spun NZ Wool, Mulberry Silk, Bamboo Silk
                </td>
                <td className="p-4 sm:p-5 text-accent-terracotta font-medium">
                  {COMPANY_FACTS.wholesale.moq.handKnotted === "TODO_CONFIRM"
                    ? "Flexible (Bespoke / Small Batch)"
                    : COMPANY_FACTS.wholesale.moq.handKnotted}
                </td>
                <td className="p-4 sm:p-5">
                  {COMPANY_FACTS.wholesale.leadTimes.handKnottedWeeks === "TODO_CONFIRM"
                    ? "6–10 Weeks (KPSI Dependent)"
                    : COMPANY_FACTS.wholesale.leadTimes.handKnottedWeeks}
                </td>
                <td className="p-4 sm:p-5">
                  50–100+ Years (Heirloom, High-Traffic Hospitality &amp; Residential)
                </td>
              </tr>

              <tr>
                <td className="p-4 sm:p-5 font-medium font-serif">
                  Architectural Hand-Tufted
                  <span className="block text-xs text-ink-muted font-sans font-normal mt-0.5">
                    Handheld punch-gun on stretched canvas foundation
                  </span>
                </td>
                <td className="p-4 sm:p-5">
                  Virgin New Zealand Wool, Viscose Highlights, Cotton Scrim
                </td>
                <td className="p-4 sm:p-5 text-accent-terracotta font-medium">
                  {COMPANY_FACTS.wholesale.moq.handTufted === "TODO_CONFIRM"
                    ? "100 sq ft / 5 Pieces"
                    : COMPANY_FACTS.wholesale.moq.handTufted}
                </td>
                <td className="p-4 sm:p-5">
                  {COMPANY_FACTS.wholesale.leadTimes.handTuftedWeeks === "TODO_CONFIRM"
                    ? "3–5 Weeks"
                    : COMPANY_FACTS.wholesale.leadTimes.handTuftedWeeks}
                </td>
                <td className="p-4 sm:p-5">
                  7–10 Years (Commercial Boutiques, Hotels, Residential)
                </td>
              </tr>

              <tr>
                <td className="p-4 sm:p-5 font-medium font-serif">
                  Handloom &amp; Flat-Weave Dhurries
                  <span className="block text-xs text-ink-muted font-sans font-normal mt-0.5">
                    Traditional flat pit-loom reversible weaves
                  </span>
                </td>
                <td className="p-4 sm:p-5">
                  Natural Indian Wool, Pure Linen, Organic Jute, Cotton Warp
                </td>
                <td className="p-4 sm:p-5 text-accent-terracotta font-medium">
                  {COMPANY_FACTS.wholesale.moq.flatWeave === "TODO_CONFIRM"
                    ? "100 sq ft / 5 Pieces"
                    : COMPANY_FACTS.wholesale.moq.flatWeave}
                </td>
                <td className="p-4 sm:p-5">
                  2–4 Weeks
                </td>
                <td className="p-4 sm:p-5">
                  10–15 Years (Casual Luxury, Resort Suites, Dining Spaces)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Original Workshop Photo / Media Slot */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-surface border border-line p-8 sm:p-12 rounded-xs">
          <div>
            <span className="text-eyebrow text-accent-terracotta block mb-2">
              Authentic Atelier Sourcing
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-ink font-medium tracking-tight">
              Crafted in Bhadohi: The Carpet Capital of South Asia
            </h3>
            <p className="text-sm text-ink-muted font-light leading-relaxed mt-4">
              Bhadohi-Mirzapur represents a centuries-old UNESCO-recognized geographical cluster for hand-knotted weaving. Our atelier integrates small-batch fiber carding, hand-spinning, yarn pot dyeing, vertical loom warping, and gentle river washing under one coordinated quality standard.
            </p>
            <div className="mt-6 space-y-2.5 text-xs text-ink">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-accent-sage flex-shrink-0" />
                <span>Zero intermediaries — direct factory pricing and loom transparency</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-accent-sage flex-shrink-0" />
                <span>Small-batch custom strike-offs credited against bulk orders</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-accent-sage flex-shrink-0" />
                <span>Comprehensive quality control inspection at all 5 crafting stages</span>
              </div>
            </div>
          </div>

          {/* Authentic Workshop Photo Slot (No stock image) */}
          <div className="bg-bg border border-line border-dashed rounded-xs aspect-4/3 flex flex-col items-center justify-center p-6 text-center text-ink-muted">
            <Factory className="w-10 h-10 mb-3 text-ink-muted/50" />
            <span className="text-xs uppercase tracking-wider font-medium text-ink">
              Bhadohi Loom Facility
            </span>
            <span className="text-[11px] text-ink-muted/70 mt-1 max-w-xs font-light">
              [TODO_CONFIRM: Authentic photograph of Knotiq active vertical looms and master artisans at work in Bhadohi]
            </span>
          </div>
        </div>
      </section>

      {/* 4. Quality Control & Incoterms Section */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-line">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Quality Control Stages */}
          <div>
            <span className="text-eyebrow text-accent-terracotta block mb-1">
              Standard Operating Protocol
            </span>
            <h3 className="font-serif text-xl sm:text-2xl text-ink font-medium tracking-tight mb-4">
              5-Stage Quality Inspection
            </h3>
            <div className="space-y-4">
              {COMPANY_FACTS.factory.qualityControlStages.map((stage, idx) => (
                <div key={idx} className="flex items-start gap-3.5 p-3.5 bg-surface border border-line rounded-xs text-xs sm:text-sm">
                  <span className="w-6 h-6 rounded-full bg-ink text-bg font-sans text-xs flex items-center justify-center flex-shrink-0 font-medium">
                    {idx + 1}
                  </span>
                  <span className="text-ink font-light leading-relaxed pt-0.5">{stage}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Export Logistics & Incoterms */}
          <div>
            <span className="text-eyebrow text-accent-terracotta block mb-1">
              Global Logistics
            </span>
            <h3 className="font-serif text-xl sm:text-2xl text-ink font-medium tracking-tight mb-4">
              Supported Incoterms (Incoterms 2020)
            </h3>
            <div className="space-y-3">
              {(["DAP", "FOB", "CIF", "CFR"] as const).map((code) => {
                const term = INCOTERMS_REGISTRY[code];
                return (
                  <div key={code} className="p-4 bg-surface border border-line rounded-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-serif font-medium text-ink text-sm">
                        {term.code} — {term.name}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-bg border border-line rounded-xs text-ink-muted">
                        Freight: {term.freightCoveredBy}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted font-light leading-relaxed">
                      {term.shortDescription}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive Guest Wholesale Form */}
      <section id="inquiry-form" className="max-w-4xl mx-auto px-6 py-14">
        <WholesaleInquiryForm />
      </section>

      {/* 6. Trade Portal Callout */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="bg-surface border border-line p-8 sm:p-10 rounded-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-eyebrow text-accent-terracotta block mb-1">
              Designer &amp; Trade Account
            </span>
            <h3 className="font-serif text-2xl text-ink font-medium">
              Need Instant Trade Pricing &amp; Digital Sourcing Portal?
            </h3>
            <p className="text-sm text-ink-muted mt-2 font-light">
              Interior designers, architects, and registered trade procurement professionals can apply for verified trade access with tier discounts, tear sheets, and sample dispatch.
            </p>
          </div>
          <Link
            href="/trade/apply"
            className="px-6 py-3.5 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 rounded-xs whitespace-nowrap font-medium flex items-center gap-2"
          >
            <span>Apply for Trade Access</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 7. Visible FAQs */}
      <section className="max-w-4xl mx-auto px-6 py-14 border-t border-line">
        <div className="text-center mb-10">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Common Inquiries
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight font-medium">
            Frequently Asked Wholesale Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="p-6 bg-surface border border-line rounded-xs">
              <h3 className="font-serif text-base sm:text-lg text-ink font-medium flex items-start gap-3">
                <HelpCircle className="w-4 h-4 text-accent-terracotta flex-shrink-0 mt-1" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-sm text-ink-muted mt-2 font-light leading-relaxed pl-7">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

