import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

export async function generateMetadata({ params }: { params: Promise<{ store?: string; locale?: string }> }): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/projects", locale, store);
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
