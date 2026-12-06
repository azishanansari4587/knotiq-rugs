import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

export async function generateMetadata({ params }: { params: Promise<{ store?: string; locale?: string }> }): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/about", locale, store);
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
