/* eslint-disable @typescript-eslint/no-explicit-any */
"use strict";
import Hero from "@/components/home/Hero";
import AudienceGateway from "@/components/home/AudienceGateway";
import dynamic from "next/dynamic";
const TrustIndicators = dynamic(() => import("@/components/home/TrustIndicators"));
const CategoryGrid = dynamic(() => import("@/components/home/CategoryGrid"));
const FeaturedProducts = dynamic(() => import("@/components/home/FeaturedProducts"));
const ShopByRoom = dynamic(() => import("@/components/home/ShopByRoom"));
const NewArrivals = dynamic(() => import("@/components/home/NewArrival"));
const CollectionsShowcase = dynamic(() => import("@/components/home/CollectionsShowcase"));
const CustomRugCtaBand = dynamic(() => import("@/components/home/CustomRugCtaBand"));
const AtelierProcessBand = dynamic(() => import("@/components/home/AtelierProcessBand"));
const RecentlyViewedSection = dynamic(() => import("@/components/product/RecentlyViewedSection"));

const CraftVideoShowcase = dynamic(() => import("@/components/home/CraftVideoShowcase"), {
  loading: () => <div className="w-full bg-[#0E0C0A] min-h-[480px] md:min-h-[640px]" />,
});
import { db } from "@/lib/db";
import { getCollections } from "@/actions/collection";
import { getGlobalSettings } from "@/actions/global-settings";
import { unstable_cache } from "next/cache";

import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { LIVE_STORE_SUBDOMAINS, isValidStoreSubdomain } from "@/lib/geo-routing";
import { getStoreBySubdomain } from "@/lib/geo-config";

interface HomePageProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export const dynamicParams = true;
export const revalidate = 86400; // 24-hour ISR cache; on-demand revalidation on product/settings updates

export async function generateStaticParams() {
  const params: Array<{ store: string; locale: string }> = [];
  for (const store of LIVE_STORE_SUBDOMAINS) {
    for (const locale of ["en", "ar"]) {
      params.push({ store, locale });
    }
  }
  return params;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const storeConfig = getStoreBySubdomain(store);
  const alternates = buildAlternates("/", locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr ? storeConfig.seo.homeTitleAr : storeConfig.seo.homeTitleEn;
  const description = isAr ? storeConfig.seo.homeDescriptionAr : storeConfig.seo.homeDescriptionEn;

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

export default async function Home({ params }: HomePageProps) {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const settings = await getGlobalSettings();
  const isPriceVisible = settings?.isPriceVisible ?? true;

  // 1. Cached collections query
  const collections = await getCollections();

  // 2. Cached categories query (Shop by Construction)
  const dbCategories = await unstable_cache(
    async () => {
      try {
        const cats = await (db.category as any).findMany({
          select: {
            id: true,
            name: true,
            imageUrl: true,
            slug: true,
          },
          orderBy: [
            { sortOrder: "asc" },
            { createdAt: "asc" },
          ],
        });
        return cats || [];
      } catch (err) {
        console.error("Failed to query categories from database:", err);
        return [];
      }
    },
    ['homepage-categories'],
    { revalidate: 86400, tags: ['categories'] }
  )();

  const categories = (dbCategories || [])
    .filter((cat: any) => cat.imageUrl !== null)
    .map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      imageUrl: cat.imageUrl as string,
      slug: cat.slug,
    }));

  // 3. Cached Featured Masterpieces query (Primary Curated Edit)
  const rawFeatured = await unstable_cache(
    async () => {
      try {
        const prods = await (db.product as any).findMany({
          where: {
            isFeatured: true,
            isArchived: false,
          },
          take: 8,
          include: {
            images: true,
            category: true,
            specs: true,
            variants: true,
          },
          orderBy: [
            { sortOrder: 'asc' },
            { createdAt: 'desc' },
          ],
        });
        return prods || [];
      } catch (err) {
        console.error("Failed to query featured products from database:", err);
        return [];
      }
    },
    ['homepage-featured-products-v3'],
    { revalidate: 86400, tags: ['products', 'featured'] }
  )();

  // Extract featured IDs to guarantee 100% deduplication against New Arrivals
  const featuredIds: string[] = (rawFeatured || []).map((p: any) => p.id).filter(Boolean);

  // 4. Cached New Arrivals query (Strictly deduplicated from Featured Masterpieces)
  const dbProducts = await unstable_cache(
    async () => {
      try {
        // Step 4A: Check for explicit admin-selected New Arrivals not in Featured
        let explicitIds: string[] = [];
        try {
          const rows: any = await db.$queryRawUnsafe(
            `SELECT id FROM \`Product\` WHERE \`isNewArrival\` = 1 AND \`isArchived\` = 0 ORDER BY \`createdAt\` DESC LIMIT 16`
          );
          if (Array.isArray(rows)) {
            explicitIds = rows
              .map((r: any) => r.id)
              .filter((id: string) => id && !featuredIds.includes(id));
          }
        } catch (err) {
          console.error("Failed to query explicit new arrivals from MySQL:", err);
        }

        if (explicitIds.length > 0) {
          const explicitProducts = await db.product.findMany({
            where: {
              id: { in: explicitIds.slice(0, 8) },
              isArchived: false,
            },
            select: {
              id: true,
              name: true,
              slug: true,
              description: true,
              images: {
                select: {
                  url: true,
                },
                take: 2,
              },
            },
          });

          if (explicitProducts && explicitProducts.length > 0) {
            return explicitProducts;
          }
        }

        // Step 4B: Fallback to newest unarchived products EXCLUDING all featured IDs
        return await db.product.findMany({
          where: {
            id: { notIn: featuredIds },
            isArchived: false,
          },
          take: 8,
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            images: {
              select: {
                url: true,
              },
              take: 2,
            },
          },
        });
      } catch (err) {
        console.error("Failed to query new arrivals from database:", err);
        return [];
      }
    },
    [`homepage-new-arrivals-deduped-${featuredIds.slice(0, 4).join('-')}`],
    { revalidate: 86400, tags: ['products', 'new-arrivals'] }
  )();

  // Transform new arrivals
  const newArrivals = (dbProducts || []).map((product: any) => {
    const words = (product.description || "").split(" ");
    const truncatedDesc = words.slice(0, 12).join(" ") + (words.length > 12 ? "..." : "");

    return {
      id: product.id,
      title: product.name,
      description: truncatedDesc,
      link: `/product/${product.slug}`,
      image: product.images?.[0]?.url || "/placeholder.jpg",
      hoverImage: product.images?.[1]?.url || product.images?.[0]?.url || "/placeholder.jpg",
    };
  });

  // Serialize featured products
  const serializedFeatured = (rawFeatured as any[]).map((p: any) => ({
    ...p,
    basePrice: Number(p.basePrice),
    createdAt: new Date(p.createdAt).toISOString(),
    updatedAt: new Date(p.updatedAt).toISOString(),
  }));

  return (
    <main className="bg-bg">
      {/* 1. Hero: Full-bleed interior photograph, refined H1 line, dual CTAs */}
      <Hero />

      {/* Pick up where you left off */}
      <RecentlyViewedSection
        variant="home"
        minItems={3}
        title={isAr ? "تابع من حيث توقفت" : "Pick Up Where You Left Off"}
      />

      {/* 2. Audience Gateway: 4 distinct pathways for home buyers, designers, retailers, and wholesalers */}
      <AudienceGateway locale={locale} />

      {/* 3. Trust Indicators: Slim quiet luxury strip */}
      <TrustIndicators />

      {/* 3. Shop by Construction: 4 uniform 4:5 tiles */}
      <CategoryGrid categories={categories} />

      {/* 4. Featured Collection: Editorial split with room photo */}
      <FeaturedProducts
        products={serializedFeatured}
        isPriceVisible={isPriceVisible}
      />

      {/* 5. New Arrivals: 8 fresh rugs strictly deduplicated from Featured */}
      <NewArrivals items={newArrivals} />

      {/* 6. Craftsmanship Film Section: Atelier process, truth in materials */}
      <CraftVideoShowcase />

      {/* 7. Custom Rug CTA Band: Bespoke sizing, shapes, and concierge inquiry */}
      <CustomRugCtaBand />

      {/* 8. Collections Grid: Editorial style tiles (no repetitive 'Collections' word) */}
      <CollectionsShowcase collections={collections} />

      {/* 9. Authentic Proof Band: 4-step verified artisan atelier provenance */}
      <AtelierProcessBand />

      {/* 10. Journal & Trade Teasers: Lookbook request, Trade program, Atelier journey */}
      <ShopByRoom />
    </main>
  );
}
