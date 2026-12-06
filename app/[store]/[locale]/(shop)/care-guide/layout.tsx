import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

export async function generateMetadata({ params }: { params: Promise<{ store?: string; locale?: string }> }): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/care-guide", locale, store);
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
