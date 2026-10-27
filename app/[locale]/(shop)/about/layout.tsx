import type { Metadata } from "next";
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale?: string }> }): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/about", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "عن نوتيك راجز | ورشة حياكة السجاد الفاخر في بهادوهي | Knotiq Rugs"
    : "About Our Brand | Luxury Carpet Weavers | Knotiq Rugs";

  const description = isAr
    ? "تعرف على تاريخ نوتيك راجز، وقيم الحرفة التراثية في بهادوهي، وفلسفة التصميم المعماري في حياكة السجاد اليدوي الفاخر."
    : "Discover the craftsmanship, values, and architectural design principles behind Knotiq Rugs. Handcrafted in Bhadohi for modern interiors.";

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

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
