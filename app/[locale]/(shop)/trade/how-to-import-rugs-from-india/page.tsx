import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { INCOTERMS_REGISTRY, IncotermCode } from "@/lib/incoterms";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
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
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: ImportGuideProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates(
    "/trade/how-to-import-rugs-from-india",
    locale
  );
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
    // STRICT CONSTRAINT: Contains TODO_CONFIRM for business commercial terms.
    // MUST stay noindex until business terms are confirmed by the owner.
    robots: {
      index: false,
      follow: false,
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
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";

  const commercialFaq = [
    {
      q: "What is the Minimum Order Quantity (MOQ) for importing rugs from Knotiq?",
      a: "TODO_CONFIRM: Minimum order quantity for wholesale and trade export partners (e.g. 50 sq meters / 5–10 rugs / $5,000 initial trade order) — to be confirmed by management.",
      isPlaceholder: true,
    },
    {
      q: "What is the sample swatch and strike-off policy for interior designers and hospitality specifiers?",
      a: "TODO_CONFIRM: Sample swatch policy, available swatch sizes (e.g. 45x45 cm / 1.5x1.5 ft woven strike-offs), sample deposit fees, and credit policy toward full orders — to be confirmed by management.",
      isPlaceholder: true,
    },
    {
      q: "What payment terms are accepted for international trade and commercial orders?",
      a: "TODO_CONFIRM: B2B commercial payment terms (e.g. 50% advance deposit upon loom setup, 50% before dispatch or against Bill of Lading; Irrevocable Letter of Credit for large volumes; Wire transfer) — to be confirmed by management.",
      isPlaceholder: true,
    },
    {
      q: "What production lead times can trade buyers expect from Bhadohi looms?",
      a: "TODO_CONFIRM: Commercial export production timelines (e.g. Hand-tufted 4–8 weeks; Hand-knotted 12–24 weeks depending on knot count and scale; air freight transit 5–7 days, ocean freight 25–40 days) — to be confirmed by management.",
      isPlaceholder: true,
    },
    {
      q: "Which countries does Knotiq actively ship and export to?",
      a: "TODO_CONFIRM: Active export destinations (United Arab Emirates, Saudi Arabia, European Union countries, United States, United Kingdom, Singapore, Australia) and designated courier partners (DHL Express, FedEx, Air India Cargo) — to be confirmed by management.",
      isPlaceholder: true,
    },
    {
      q: "What export documentation is provided for customs clearance at destination?",
      a: "TODO_CONFIRM: Exact export document bundle provided by Knotiq (IEC / Importer Exporter Code certificate, Commercial Invoice, Packing List with bale weights and dimensions, Certificate of Origin, Bill of Lading / Airway Bill, Fumigation certificate) — to be confirmed by management.",
      isPlaceholder: true,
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

          {/* ADMIN & QUALITY GUARD: Mandatory TODO_CONFIRM Warning Banner */}
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 sm:p-6 text-amber-950 flex items-start gap-4 shadow-xs">
            <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-sm sm:text-base uppercase tracking-wider text-amber-900">
                Editorial Draft &amp; Fact Verification Notice (Strictly Noindex)
              </h2>
              <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                This B2B trade guide contains <strong>TODO_CONFIRM</strong> placeholders for minimum order quantities (MOQ), sample policy, commercial payment terms, lead times, and supported export destination countries.
                Per atelier quality standards, this page is automatically configured with{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">noindex, nofollow</code> and excluded from the sitemap until verified with management.
              </p>
            </div>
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
                  className={`p-4 rounded-xl border ${
                    item.isPlaceholder
                      ? "bg-amber-50/40 border-amber-200"
                      : "bg-stone-50/50 border-stone-200/80"
                  }`}
                >
                  <h3 className="font-semibold text-stone-900 text-sm sm:text-base mb-2 flex items-center justify-between">
                    <span>{item.q}</span>
                    {item.isPlaceholder && (
                      <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded ml-2 shrink-0">
                        TODO_CONFIRM
                      </span>
                    )}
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

