import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Home from "@/app/[locale]/(shop)/page";
import { isValidLocale } from "@/lib/i18n/config";
import { isValidStoreSubdomain, LIVE_STORE_SUBDOMAINS } from "@/lib/geo-routing";
import { getStoreBySubdomain } from "@/lib/geo-config";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";

export const dynamicParams = true;
export const revalidate = 86400; // 24-hour ISR per store+locale

export async function generateStaticParams() {
  const params: Array<{ store: string; locale: string }> = [];
  for (const store of LIVE_STORE_SUBDOMAINS) {
    for (const locale of ["en", "ar"]) {
      params.push({ store, locale });
    }
  }
  return params;
}

interface StoreHomePageProps {
  params: Promise<{ store: string; locale: string }>;
}

export async function generateMetadata({
  params,
}: StoreHomePageProps): Promise<Metadata> {
  const { store: rawStore, locale = "en" } = await params;
  if (!isValidStoreSubdomain(rawStore) || !isValidLocale(locale)) {
    return {};
  }

  const isAr = locale === "ar";
  const storeConfig = getStoreBySubdomain(rawStore);
  const alternates = buildAlternates("/", locale, rawStore);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr ? storeConfig.seo.homeTitleAr : storeConfig.seo.homeTitleEn;
  const description = isAr
    ? storeConfig.seo.homeDescriptionAr
    : storeConfig.seo.homeDescriptionEn;

  return {
    title,
    description,
    keywords: storeConfig.seo.localKeywords,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      type: "website",
      siteName: "Knotiq Rugs",
      title,
      description,
      url: alternates.canonical,
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: "Knotiq Rugs - Luxury Handcrafted Rugs & Carpets",
          type: "image/jpeg",
        },
      ],
      ...ogLocales,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.jpg"],
    },
  };
}

export default async function StoreHomePage({ params }: StoreHomePageProps) {
  const { store, locale } = await params;
  if (!isValidStoreSubdomain(store) || !isValidLocale(locale)) {
    notFound();
  }

  return <Home params={Promise.resolve({ locale })} />;
}
