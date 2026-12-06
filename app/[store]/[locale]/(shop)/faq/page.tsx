import type { Metadata } from "next";
import FAQClient from "@/components/faq/FAQClient";
import { FAQ_DATA } from "@/lib/faq-data";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface FAQPageProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: FAQPageProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/faq", locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "الأسئلة الشائعة ودليل شراء السجاد | نوتيك راجز Knotiq Rugs"
    : "Rug FAQ and Buying Guide | Delivery Info | Knotiq Rugs";

  const description = isAr
    ? "إجابات شاملة لجميع الاستفسارات حول تفصيل السجاد اليدوي، أوقات الشحن الدولي، المقاسات الخاصة، وطرق الحفاظ على السجاد الفاخر."
    : "Find answers to frequently asked questions about handmade rug ordering, custom sizing, international delivery times, and carpet maintenance tips.";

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
      ...ogLocales,
    },
  };
}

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
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-100 text-stone-600 rounded-full text-xs font-medium tracking-wide uppercase">
            <span>Client Concierge &bull; FAQ</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-stone-900 leading-tight">
            Frequently Asked Questions
          </h1>

          <p className="text-stone-600 text-sm sm:text-base font-light max-w-2xl mx-auto leading-relaxed">
            Everything you need to know about our handcrafted rugs, bespoke customization,
            shipping to 50+ countries, and white-glove delivery from Bhadohi and Dubai.
          </p>
        </header>
      </div>

      {/* Interactive FAQ Client Section */}
      <FAQClient />
    </div>
  );
}
