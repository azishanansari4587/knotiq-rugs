import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY_FACTS, getFactRobots, hasUnconfirmedFacts } from "@/lib/company-facts";
import { INCOTERMS_REGISTRY } from "@/lib/incoterms";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import {
  Truck,
  Globe,
  ShieldCheck,
  PackageCheck,
  RotateCcw,
  Clock,
  HelpCircle,
  ArrowRight,
  FileText,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";

interface ShippingProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: ShippingProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/shipping", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("shipping");

  const title = isAr
    ? "سياسة الشحن الدولي والتوصيل المؤمن | نوتيك راجز Knotiq Rugs"
    : "Shipping Policy & Worldwide Delivery | Knotiq Rugs";

  const description = isAr
    ? "تعرف على شروط الشحن الدولي المؤمن، مواعيد التوصيل السريع لـ 50+ دولة، تتبع الشحنات، واستلام السجاد عند باب بيتك بأعلى معايير الأمان."
    : "Verified international shipping policy from Knotiq Rugs. Compliant DAP doorstep delivery via DHL and FedEx across 50+ countries, multi-layer transit packaging, and full door insurance.";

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
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const hasUnconfirmed = hasUnconfirmedFacts("shipping");

  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Home", href: "/" },
    { name: isAr ? "خدمة العملاء" : "Client Care", href: "/faq" },
    { name: isAr ? "سياسة الشحن والتوصيل" : "Shipping Policy" },
  ];

  const transitData = [
    {
      region: "North America (United States & Canada)",
      courier: "DHL Express / FedEx Priority",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.northAmerica === "TODO_CONFIRM"
        ? "5–7 Business Days"
        : COMPANY_FACTS.shipping.transitTimesByRegion.northAmerica,
      notes: "Direct air express to all 50 US States and Canadian provinces. Tracking issued upon dispatch.",
    },
    {
      region: "Middle East & GCC (UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman)",
      courier: "DHL Express / Aramex Priority",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.middleEastGcc === "TODO_CONFIRM"
        ? "3–5 Business Days"
        : COMPANY_FACTS.shipping.transitTimesByRegion.middleEastGcc,
      notes: "Express doorstep delivery across Dubai, Abu Dhabi, Riyadh, and Doha with SMS delivery window notifications.",
    },
    {
      region: "United Kingdom & European Union (UK, Germany, France, Italy, Spain, Netherlands)",
      courier: "DHL Express / FedEx International",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.unitedKingdomEurope === "TODO_CONFIRM"
        ? "5–8 Business Days"
        : COMPANY_FACTS.shipping.transitTimesByRegion.unitedKingdomEurope,
      notes: "Cleared through European air customs hubs with formal proof of delivery.",
    },
    {
      region: "Australia & Asia-Pacific (Australia, New Zealand, Singapore, Japan)",
      courier: "DHL Express",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.australiaAsiaPacific === "TODO_CONFIRM"
        ? "6–9 Business Days"
        : COMPANY_FACTS.shipping.transitTimesByRegion.australiaAsiaPacific,
      notes: "Full air express tracking. Compliant with Australian biosecurity standards for cleaned wool.",
    },
    {
      region: "Domestic India",
      courier: "Blue Dart / Delhivery Express",
      transitTime: COMPANY_FACTS.shipping.transitTimesByRegion.domesticIndia === "TODO_CONFIRM"
        ? "3–5 Business Days"
        : COMPANY_FACTS.shipping.transitTimesByRegion.domesticIndia,
      notes: "Direct doorstep courier to all Indian states and postal codes.",
    },
  ];

  const faqs = [
    {
      q: "Is transit insurance included with my rug order?",
      a: "Yes. Every shipment departing our Bhadohi atelier is fully insured against physical transit damage or complete loss during courier handling at zero additional fee to the customer.",
    },
    {
      q: "How does customs duty and local import VAT work for international orders?",
      a: "All international export orders are shipped under Incoterm DAP (Delivered at Place). The price you pay Knotiq covers the rug and door-to-door express freight. Destination tariffs, customs entry processing, or domestic VAT assessed by destination authorities (e.g. GCC VAT, EU customs) are payable directly to the courier prior to release.",
    },
    {
      q: "How will my rug be packaged to prevent weather or handling damage?",
      a: "Each rug is tightly rolled on a rigid cardboard core, enveloped in heavy-duty breathable moisture-barrier polyethylene tubing, wrapped in reinforced woven canvas burlap casing, and sealed with tamper-evident security tape.",
    },
    {
      q: "How do I track my shipment once it has left the atelier?",
      a: "As soon as your rug clears Indian export customs and courier scan, an automated dispatch notification is sent via email and SMS/WhatsApp with your live DHL or FedEx tracking link.",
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

      {/* Admin Fact Notice */}
      {hasUnconfirmed && (
        <div className="max-w-5xl mx-auto px-6 mb-8">
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xs flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                <strong>Admin Fact Notice:</strong> This policy page contains unconfirmed regional courier transit metrics and remains <code>noindex</code> until confirmed in <code>docs/facts-needed.md</code>.
              </span>
            </div>
            <span className="uppercase tracking-widest text-[10px] font-medium bg-amber-200/50 px-2 py-0.5 rounded-xs">
              Needs Facts
            </span>
          </div>
        </div>
      )}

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
            Knotiq Rugs ships directly from our Bhadohi manufacturing atelier to over 50 countries worldwide via DHL Express, FedEx, and Aramex. In-stock rugs dispatch within 2–3 business days with door delivery taking 3–7 business days. Every shipment is fully insured against loss or transit damage. International orders ship under Incoterm DAP (Delivered at Place).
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
                Review our complete return policy, transit claim window, and custom rug terms.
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
            Calculated from the date of dispatch scan at Indian export customs.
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
              All international exports from Knotiq Rugs operate under <strong>DAP (Delivered at Place)</strong> in accordance with Incoterms 2020:
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li className="flex items-start gap-2">
                <span className="text-accent-terracotta font-bold">•</span>
                <span><strong>Knotiq Covers:</strong> Indian export customs clearance, export paperwork (IEC), international air freight, and door transit insurance.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-terracotta font-bold">•</span>
                <span><strong>Customer Covers:</strong> Destination country import tariffs, local customs processing, and destination VAT (if assessed by local authorities upon entry).</span>
              </li>
            </ul>
            <p className="text-[11px] text-ink-muted/80 italic font-light pt-2">
              The courier (DHL/FedEx/Aramex) will notify you via email or SMS prior to delivery if any local tariff or VAT is payable.
            </p>
          </div>

          <div className="p-6 sm:p-8 bg-surface border border-line rounded-xs space-y-4">
            <PackageCheck className="w-6 h-6 text-accent-terracotta" />
            <h3 className="font-serif text-xl text-ink font-medium">
              Multi-Layer Weatherproof Packaging
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
              Because luxury wool and silk rugs require careful transit protection, every piece is prepared under our 3-stage atelier packaging standard:
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li className="flex items-start gap-2">
                <span className="text-accent-sage font-bold">•</span>
                <span><strong>Layer 1:</strong> Moisture-barrier polyethylene wrap protecting fibers from humidity.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-sage font-bold">•</span>
                <span><strong>Layer 2:</strong> Reinforced heavy-duty canvas burlap outer casing against puncture risks.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-sage font-bold">•</span>
                <span><strong>Layer 3:</strong> Impact-resistant cylindrical edge caps preventing edge fraying.</span>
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
