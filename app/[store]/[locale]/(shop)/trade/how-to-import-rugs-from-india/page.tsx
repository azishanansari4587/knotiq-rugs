import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { INCOTERMS_REGISTRY, IncotermCode } from "@/lib/incoterms";
import { COMPANY_FACTS } from "@/lib/company-facts";
import { SITE_URL, buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import {
  Globe,
  AlertTriangle,
  FileText,
  Ship,
  Plane,
  CreditCard,
  PackageCheck,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Briefcase,
} from "lucide-react";

interface ImportGuideProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: ImportGuideProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates(
    "/trade/how-to-import-rugs-from-india", locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "دليل استيراد السجاد اليدوي من الهند (B2B): الجمارك، الشحن، الشروط التجارية | Knotiq Rugs"
    : "How to Import Rugs from India: B2B Commercial & Trade Import Guide | Knotiq Rugs";

  const description = isAr
    ? "دليل تجاري شامل لاستيراد السجاد من مصانع بهادوهي: شروط الإنكوتيرمز (DAP, FOB, CIF)، الوثائق الجمركية، عينات السجاد، والحد الأدنى للطلب."
    : "Comprehensive B2B guide on importing artisan rugs from India. Explaining Incoterms 2020 (DAP, FOB, CIF), export documentation, customs clearance, and lead times.";

  return {
    title,
    description,
    // Verified B2B import guide; indexed for trade buyers and importers
    robots: {
      index: true,
      follow: true,
    },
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

export const revalidate = 86400; // 24h ISR

export default async function HowToImportRugsPage({ params }: ImportGuideProps) {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";

  const commercialFaq = [
    {
      q: "What is the Minimum Order Quantity (MOQ) for importing rugs from Knotiq?",
      a: `Commercial MOQs are structured by construction: Hand-Knotted rugs start at ${COMPANY_FACTS.wholesale.moq.handKnotted}; Hand-Tufted at ${COMPANY_FACTS.wholesale.moq.handTufted}; Hand-Loomed / Flatweave at ${COMPANY_FACTS.wholesale.moq.flatWeave}; and Hand-Hooked at ${COMPANY_FACTS.wholesale.moq.handHooked}. Bespoke commissions for interior designers have no MOQ (start from single pieces). Sample strike-offs can be produced prior to bulk commitment.`,
    },
    {
      q: "What is the sample swatch and strike-off policy for interior designers and hospitality specifiers?",
      a: "Paid physical swatches (1 x 1 ft standard, 1.5 x 1.5 ft on request) have a 5–10 day turnaround. The sample fee is credited against qualifying bulk purchase orders upon contract confirmation.",
    },
    {
      q: "What payment terms are accepted for international trade and commercial orders?",
      a: "Commercial orders require a 50% advance deposit upon contract confirmation and 50% balance settlement prior to dispatch. We accept bank wire transfer (T/T) and Irrevocable Letter of Credit (L/C) for approved volume orders.",
    },
    {
      q: "What production lead times can trade buyers expect from Bhadohi looms?",
      a: "In-stock pieces dispatch within 3–7 working days. Made-to-order hand-tufted orders require 2–4 weeks per standard production batch, while made-to-order hand-knotted pieces require 3–6 weeks per standard batch. Air express door transit takes 2–8 business days depending on destination.",
    },
    {
      q: "Which countries does Knotiq actively ship and export to?",
      a: "We ship to selected destinations across the USA, Canada, UK, European Union, UAE, GCC, Australia, and Asia-Pacific via DHL Express, FedEx, UPS, and Aramex under standard DAP terms.",
    },
    {
      q: "What export documentation is provided for customs clearance at destination?",
      a: "Every export consignment includes a Commercial Invoice, Detailed Packing List with bale dimensions and weights, Certificate of Origin, and Airway Bill / Bill of Lading for seamless customs clearance.",
    },
    {
      q: "What are the applicable HS Codes and duty implications for handmade Indian carpets?",
      a: "Indian handmade wool rugs are universally classified under HS Code 5701.10 (knotted carpets of wool or fine animal hair) or HS Code 5702.10 (kelem, schumacks, karamanie and similar flat-weave rugs). Under DAP terms, destination tariffs and local VAT/GST are payable directly to the carrier upon arrival.",
    },
  ];

  const incotermCodes: IncotermCode[] = ["DAP", "FOB", "CIF", "CFR"];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: commercialFaq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <main className="bg-[#faf9f6] min-h-screen text-stone-900 pt-28 lg:pt-36 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Breadcrumbs */}
          <div className="border-b border-stone-200 pb-3">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Trade Portal", href: "/trade" },
                { name: "How to Import Rugs from India" },
              ]}
              locale={locale}
            />
          </div>

          

          {/* Header */}
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#8a5a2b] flex items-center gap-1.5">
              <Briefcase className="w-4 h-4" />
              B2B Commercial &amp; Wholesale Reference
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-stone-900 tracking-tight leading-tight">
              How to Import Handmade Rugs from India: The Comprehensive Trade Guide
            </h1>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Essential guidance for interior design studios, architects, hospitality developers, and rug retailers seeking direct-from-atelier sourcing from Bhadohi, India.
            </p>
          </div>

          {/* Answer-First Executive Summary */}
          <aside
            aria-label="Quick Answer"
            className="p-6 sm:p-8 bg-white rounded-2xl border border-[#e6dfd6] shadow-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8a5a2b]" />
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-4 h-4 text-[#8a5a2b]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#8a5a2b]">
                Quick Answer • Direct Sourcing Overview
              </span>
            </div>
            <p className="font-serif text-base sm:text-lg text-stone-900 leading-relaxed">
              Importing rugs directly from Indian artisan looms requires selecting the correct Incoterm (DAP for air-courier door delivery; FOB/CIF for volume container freight), verifying HS Code 5701 classification, approving strike-off samples, and preparing standard customs documentation (IEC, commercial invoice, packing list, certificate of origin).
            </p>
          </aside>

          {/* Commercial Terms & Incoterms 2020 Matrix */}
          <section className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl text-stone-900 flex items-center gap-2">
                <Ship className="w-5 h-5 text-[#8a5a2b]" />
                Standard International Commercial Terms (Incoterms 2020)
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Knotiq supports clear commercial freight allocation rules tailored to your project scale and logistics preference.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {incotermCodes.map((code) => {
                const spec = INCOTERMS_REGISTRY[code];
                return (
                  <div
                    key={code}
                    className="p-6 rounded-xl bg-stone-50/80 border border-stone-200 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                      <span className="font-serif font-bold text-lg text-stone-900">
                        {spec.code} — {spec.name}
                      </span>
                      <span className="text-[11px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-stone-200 text-stone-800">
                        Port: {code === "DAP" ? "Door Delivery" : "Nhava Sheva / Delhi"}
                      </span>
                    </div>
                    <p className="text-xs text-stone-700 leading-relaxed">
                      {spec.shortDescription}
                    </p>
                    <div className="text-xs space-y-1.5 pt-2 text-stone-600 border-t border-stone-200/60">
                      <p>
                        <strong>Seller Covers:</strong> {spec.sellerResponsibility}
                      </p>
                      <p>
                        <strong>Buyer Covers:</strong> {spec.buyerResponsibility}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Trade FAQ Section (With Mandatory Placeholders) */}
          <section className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="font-serif text-xl sm:text-2xl text-stone-900 mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#8a5a2b]" />
              B2B Commercial Frequently Asked Questions
            </h2>
            <div className="space-y-5">
              {commercialFaq.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border bg-stone-50/50 border-stone-200/80"
                >
                  <h3 className="font-semibold text-stone-900 text-sm sm:text-base mb-2 flex items-center justify-between">
                    <span>{item.q}</span>
                    
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Cross-linking to Trade Application & General FAQ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 sm:p-8 bg-stone-900 text-white rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-[#e6b375] text-xs font-semibold uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" />
                Verified Trade Accounts
              </div>
              <h3 className="font-serif text-2xl font-medium">
                Apply for the Knotiq Trade Program
              </h3>
              <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
                Qualified interior designers, architects, and retailers receive trade discount tiers, complimentary strike-off swatches, and dedicated concierge loom tracking.
              </p>
              <Link
                href="/trade"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#8a5a2b] hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
              >
                <span>Submit Trade Application</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-6 sm:p-8 bg-stone-100 border border-stone-200 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-stone-500 text-xs font-semibold uppercase tracking-widest">
                <HelpCircle className="w-4 h-4" />
                Client Care Desk
              </div>
              <h3 className="font-serif text-2xl font-medium text-stone-900">
                General Client &amp; Retail FAQ
              </h3>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                Have questions regarding residential ordering, doorstep inspection windows, or rug maintenance? Visit our main client assistance hub.
              </p>
              <Link
                href="/faq"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-[#8a5a2b] text-white text-xs font-semibold transition-colors"
              >
                <span>Visit Client FAQ</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

