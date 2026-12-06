import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY_FACTS, getFactRobots } from "@/lib/company-facts";
import { SITE_URL, buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import {
  Globe,
  PackageCheck,
  RotateCcw,
  HelpCircle,
  ArrowRight,
} from "lucide-react";

interface ShippingProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: ShippingProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/shipping", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("shipping");

  const title = isAr
    ? "سياسة الشحن الدولي والتوصيل | نوتيك راجز Knotiq Rugs"
    : "Shipping Policy & Worldwide Delivery | Knotiq Rugs";

  const description = isAr
    ? "تعرف على شروط الشحن الدولي، مواعيد التوصيل للوجهات العالمية، تتبع الشحنات، واستلام السجاد عند باب بيتك بأعلى معايير التغليف والحماية."
    : "Verified international shipping policy from Knotiq Rugs. Compliant DAP doorstep delivery via DHL, FedEx, UPS, and Aramex across selected global destinations with multi-layer protective packaging.";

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

export default async function ShippingPage({ params }: ShippingProps) {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";

  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Home", href: "/" },
    { name: isAr ? "خدمة العملاء" : "Client Care", href: "/faq" },
    { name: isAr ? "سياسة الشحن والتوصيل" : "Shipping Policy" },
  ];

  const transitData = [
    {
      region: "North America (United States & Canada)",
      courier: "DHL Express / FedEx Priority",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.northAmerica,
      notes: "Direct air express to eligible US and Canadian destinations. Tracking issued upon dispatch.",
    },
    {
      region: "Middle East & GCC (UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman)",
      courier: "DHL Express / Aramex Priority",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.middleEastGcc,
      notes: "Express doorstep delivery across GCC commercial hubs with tracking notifications.",
    },
    {
      region: "United Kingdom & European Union (UK, Germany, France, Italy, Spain, Netherlands)",
      courier: "DHL Express / FedEx / UPS",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.unitedKingdomEurope,
      notes: "Cleared through European air customs hubs with formal proof of delivery.",
    },
    {
      region: "Australia & Asia-Pacific (Australia, New Zealand, Singapore, Japan)",
      courier: "DHL Express / FedEx",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.australiaAsiaPacific,
      notes: "Full air express tracking. Compliant with international cleaning standards.",
    },
    {
      region: "Domestic India",
      courier: "Blue Dart / Delhivery Express",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.domesticIndia,
      notes: "Direct doorstep courier to serviceable Indian pin codes.",
    },
  ];

  const faqs = [
    {
      q: "Is transit insurance automatically included with my rug shipment?",
      a: "Transit insurance is not automatically included in standard freight rates. Dedicated cargo coverage terms, options, and quotation-based insurance can be arranged prior to dispatch upon customer request.",
    },
    {
      q: "How does customs duty and local import VAT work for international orders?",
      a: "Standard international orders are shipped under Incoterm DAP (Delivered at Place) unless otherwise agreed in writing. The customer pays destination import duties, customs processing fees, and local VAT/GST assessed by the destination customs authority. Destination taxes are not included in product prices unless explicitly stated at checkout or quotation.",
    },
    {
      q: "How will my rug be packaged to prevent weather or handling damage?",
      a: "Each rug is carefully rolled or folded where suitable with inner protective wrapping, sealed in moisture-resistant outer packaging, and secured in reinforced cartons or export-grade wrapping with extra edge and corner protection for bulk shipments.",
    },
    {
      q: "How do I track my shipment once it has left the atelier?",
      a: "A shipping confirmation email containing the courier name, tracking number, and tracking link is sent upon dispatch. WhatsApp updates are also provided when a valid number is provided with opt-in.",
    },
  ];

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
            name: "Shipping Policy",
            item: `${SITE_URL}/shipping`,
          },
        ],
      },
      {
        "@type": "WebPage",
        name: "Shipping Policy & Worldwide Delivery",
        url: `${SITE_URL}/shipping`,
        description: "Worldwide express shipping terms, regional transit schedules, customs duties guidance, and transit packaging standards.",
        publisher: {
          "@type": "Organization",
          name: COMPANY_FACTS.identity.tradeName,
          url: SITE_URL,
        },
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

      {/* Breadcrumbs */}
      <div className="max-w-5xl mx-auto px-6 mb-6">
        <Breadcrumbs items={breadcrumbItems} />
      </div>

      {/* 1. Header & Answer-First Summary */}
      <section className="max-w-5xl mx-auto px-6 pb-10">
        <span className="text-eyebrow text-accent-terracotta block mb-2 font-sans">
          Worldwide Doorstep Delivery
        </span>
        <h1 className="text-display-1 font-serif text-ink tracking-tight font-medium">
          Shipping &amp; Export Policy
        </h1>

        {/* Quick Answer */}
        <div className="mt-5 p-5 bg-surface border-l-2 border-accent-terracotta rounded-r-xs">
          <span className="text-[11px] uppercase tracking-wider text-accent-terracotta font-sans font-medium block mb-1">
            Quick Answer / Delivery Summary
          </span>
          <p className="text-sm sm:text-base text-ink font-serif leading-relaxed italic">
            Knotiq Rugs ships directly from our weaving cluster to selected international destinations across the USA, Canada, UK, Europe, UAE, GCC, and Australia via DHL Express, FedEx, UPS, and Aramex. In-stock rugs dispatch within 3–7 working days, with air express delivery taking 2–8 business days by region. Standard international shipments operate under DAP (Delivered at Place). Transit insurance is available upon quotation prior to dispatch.
          </p>
        </div>
      </section>

      {/* 2. Unified "Shipping & Returns" Summary Hub Card */}
      <section className="max-w-5xl mx-auto px-6 pb-12">
        <div className="p-6 bg-surface border border-line rounded-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-accent-terracotta flex-shrink-0" />
            <div>
              <h3 className="font-serif text-base text-ink font-medium">
                Looking for Returns, Exchanges, or Damage Claims?
              </h3>
              <p className="text-xs text-ink-muted font-light mt-0.5">
                Review our complete return policy, 48-hour damage claim window, and bespoke terms.
              </p>
            </div>
          </div>
          <Link
            href="/refund-policy"
            className="px-5 py-2.5 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 rounded-xs font-medium whitespace-nowrap flex items-center gap-2"
          >
            <span>Return &amp; Refund Policy</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 3. Regional Transit Times Table */}
      <section className="max-w-5xl mx-auto px-6 py-10 border-t border-line">
        <div className="mb-8">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Air Express Schedules
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight">
            Delivery Timelines by Region
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-xl font-light">
            Calculated from the date of dispatch scan. Customs clearance and remote locations may extend transit.
          </p>
        </div>

        <div className="overflow-x-auto border border-line rounded-xs bg-surface">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-bg border-b border-line text-ink-muted font-sans uppercase tracking-wider text-[11px]">
                <th className="p-4 sm:p-5">Destination Region</th>
                <th className="p-4 sm:p-5">Courier Carrier</th>
                <th className="p-4 sm:p-5">Transit Window</th>
                <th className="p-4 sm:p-5">Service Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-light text-ink">
              {transitData.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-4 sm:p-5 font-medium font-serif">{row.region}</td>
                  <td className="p-4 sm:p-5 text-ink-muted">{row.courier}</td>
                  <td className="p-4 sm:p-5 text-accent-terracotta font-medium font-sans">
                    {row.transitTime}
                  </td>
                  <td className="p-4 sm:p-5 text-xs text-ink-muted leading-relaxed font-sans">
                    {row.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Customs, Duties & Incoterms Explained */}
      <section className="max-w-5xl mx-auto px-6 py-10 border-t border-line">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 sm:p-8 bg-surface border border-line rounded-xs space-y-4">
            <Globe className="w-6 h-6 text-accent-terracotta" />
            <h3 className="font-serif text-xl text-ink font-medium">
              Customs Duties &amp; Taxes (Incoterm DAP)
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
              Standard international exports from Knotiq Rugs operate under <strong>DAP (Delivered at Place)</strong> unless mutually agreed:
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li className="flex items-start gap-2">
                <span className="text-accent-terracotta font-bold">•</span>
                <span><strong>Knotiq Covers:</strong> Indian export customs clearance, export documentation, and international air freight to destination door.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-terracotta font-bold">•</span>
                <span><strong>Customer Covers:</strong> Destination country import tariffs, local customs entry processing, and destination VAT/GST (if assessed by destination authorities).</span>
              </li>
            </ul>
            <p className="text-[11px] text-ink-muted/80 italic font-light pt-2">
              DDP terms can be coordinated for eligible destinations after confirming duties and courier capabilities.
            </p>
          </div>

          <div className="p-6 sm:p-8 bg-surface border border-line rounded-xs space-y-4">
            <PackageCheck className="w-6 h-6 text-accent-terracotta" />
            <h3 className="font-serif text-xl text-ink font-medium">
              Multi-Layer Weatherproof Packaging
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
              Every rug is prepared according to strict export logistics packaging specifications:
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li className="flex items-start gap-2">
                <span className="text-accent-sage font-bold">•</span>
                <span><strong>Layer 1:</strong> Rolled or folded where suitable with inner protective wrapping.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-sage font-bold">•</span>
                <span><strong>Layer 2:</strong> Moisture-resistant outer packaging shielding against ambient humidity.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-sage font-bold">•</span>
                <span><strong>Layer 3:</strong> Reinforced export-grade cartons or heavy-duty wrapping with edge and corner protection.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. FAQs */}
      <section className="max-w-5xl mx-auto px-6 py-12 border-t border-line">
        <div className="mb-8">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Clarity &amp; Assurance
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight font-medium">
            Frequently Asked Shipping Questions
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
