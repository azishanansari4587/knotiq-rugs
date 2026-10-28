import { Suspense } from "react";
import PoliciesClient from "@/components/policies/PoliciesClient";
import type { Metadata } from "next";
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface ShippingProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: ShippingProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/shipping", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "سياسة الشحن الدولي والتوصيل المؤمن | نوتيك راجز Knotiq Rugs"
    : "Shipping Policy | Worldwide Delivery | Knotiq Rugs";

  const description = isAr
    ? "تعرف على شروط الشحن الدولي المؤمن، مواعيد التوصيل السريع لـ 50+ دولة، تتبع الشحنات، واستلام السجاد عند باب بيتك بأعلى معايير الأمان."
    : "Learn about our insured worldwide shipping, domestic courier timelines, hassle-free returns, transit tracking, and secure doorstep delivery terms.";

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

export default function ShippingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fafaf9] pt-36 pb-20 flex items-center justify-center">
          <div className="text-stone-400 font-sans text-sm animate-pulse">
            Loading policies...
          </div>
        </div>
      }
    >
      <PoliciesClient />
    </Suspense>
  );
}
