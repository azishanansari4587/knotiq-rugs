import type { Metadata } from "next";
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale?: string }> }): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/care-guide", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "دليل العناية بالسجاد اليدوي وتنظيفه | نوتيك راجز Knotiq Rugs"
    : "Handmade Rug Care Guide | Cleaning Tips | Knotiq Rugs";

  const description = isAr
    ? "إرشادات الخبراء للعناية بسجاد الصوف والحرير الطبيعي وتنظيفه. تعلم كيفية معالجة البقع الطارئة، والكنس الصحيح للحفاظ على رونق السجاد."
    : "Expert cleaning and maintenance advice for wool and silk handmade rugs. Learn how to treat stains, vacuum properly, and preserve heirloom carpets.";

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

export default function CareGuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
