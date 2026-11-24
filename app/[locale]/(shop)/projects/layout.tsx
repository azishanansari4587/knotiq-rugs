import type { Metadata } from "next";
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale?: string }> }): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/projects", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "مشاريع التصميم الداخلي وتأثيث الفلل | نوتيك راجز Knotiq Rugs"
    : "Interior Design Projects | Luxury Rug Spaces | Knotiq Rugs";

  const description = isAr
    ? "استكشف الفلل السكنية الفاخرة والمشاريع الفندقية المؤثثة بسجاد نوتيك راجز اليدوي. إلهام معمار وتنسيق سجاد راقٍ لأشهر المصممين."
    : "Explore stunning residential villas and hospitality projects styled with Knotiq Rugs. See how leading interior designers style bespoke carpets.";

  return {
    title,
    description,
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

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
