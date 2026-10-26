import type { Metadata } from "next";
import FAQClient from "@/components/faq/FAQClient";
import { FAQ_DATA } from "@/lib/faq-data";

export const metadata: Metadata = {
  title: "Rug FAQ and Buying Guide | Delivery Info | Knotiq Rugs",
  description:
    "Find answers to frequently asked questions about handmade rug ordering, custom sizing, international delivery times, and carpet maintenance tips.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/faq",
  },
  openGraph: {
    title: "Rug FAQ and Buying Guide | Knotiq Rugs",
    description:
      "Frequently asked questions about bespoke handmade carpets, custom sizing, materials, and international shipping from Bhadohi & Dubai.",
    url: "https://www.knotiqrugs.com/faq",
  },
};

export default function FAQPage() {
  // Rich JSON-LD FAQ Schema
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_DATA.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen w-full bg-[#fafaf9] text-stone-900 selection:bg-stone-200">
      {/* Structured JSON-LD Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Header Section */}
      <div className="pt-28 lg:pt-36 pb-10 bg-white border-b border-stone-100">
        <header className="px-5 sm:px-8 text-center max-w-4xl mx-auto space-y-4">
          <span className="text-xs font-bold tracking-[0.2em] text-stone-400 uppercase block">
            Support &amp; Specifications
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-stone-900 tracking-tight">
            Frequently Asked Questions &amp; Buying Guide
          </h1>
          <p className="text-stone-600 font-light text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Everything you need to know about commissioning custom rugs, international lead times, artisan fiber maintenance, and trade procurement.
          </p>
        </header>
      </div>

      {/* Interactive Client Component */}
      <FAQClient />
    </div>
  );
}