import { db } from "@/lib/db";
import CataloguesClient from "@/components/CataloguesClient";
import type { Metadata } from "next";

import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface CataloguesProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: CataloguesProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/catalogues", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "تحميل كتالوجات السجاد الفاخر ودليل التصاميم | نوتيك راجز Knotiq Rugs" : "Download Rug Catalogues | Luxury Lookbooks | Knotiq Rugs";
  const description = isAr ? "حمّل كتالوجات نوتيك راجز الحصرية ومجموعات التصاميم اليدوية. استكشف مواصفات الصوف والحرير وأنماط الحياكة بأنوال بهادوهي." : "Download exclusive Knotiq Rugs design catalogues and trade lookbooks. Explore our latest hand-knotted patterns, material specs, and price guides.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export default async function CataloguesPage() {
    // Fetch only published catalogues for public view
    const catalogues = await db.catalogue.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: {
            createdAt: "desc",
        },
        select: {
            id: true,
            title: true,
            description: true,
            coverImage: true,
            pdfUrl: true,
        },
    });

    return <CataloguesClient catalogues={catalogues} />;
}
