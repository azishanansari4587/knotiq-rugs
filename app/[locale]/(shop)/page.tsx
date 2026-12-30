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
const CarpetTilesShowcase = dynamic(() => import("@/components/home/CarpetTilesShowcase"));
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
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface HomePageProps {
  params: Promise<{ locale?: string }>;
}

export const revalidate = 86400; // 24-hour ISR cache; on-demand revalidation on product/settings updates

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "سجاد فاخر مصنوع يدوياً | تحف معمارية | نوتيك راجز Knotiq Rugs"
    : "Luxury Handmade Rugs | Artisan Carpets | Knotiq Rugs";

  const description = isAr
    ? "اكتشف أفخم تشكيلة من السجاد اليدوي والمفروشات المعمارية المحاكة يدوياً في بهادوهي بأجود أنواع الصوف النيوزيلندي والحرير الطبيعي. شحن دولي مؤمن."
    : "Explore luxury handmade rugs and bespoke carpets crafted by master weavers in Bhadohi. Premium wool, silk blends, and insured worldwide delivery.";

  return {
    title,
    description,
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

  // 5. Carpet tiles (category slug "carpet-tiles"); the section hides itself when empty
  const carpetTiles = await unstable_cache(
    async () => {
      try {
        const rows = await db.product.findMany({
          where: { isArchived: false, category: { slug: "carpet-tiles" } },
          take: 4,
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          select: {
            id: true,
            name: true,
            slug: true,
            images: { select: { url: true }, orderBy: { isMain: "desc" }, take: 1 },
          },
        });
        return rows.map((p) => ({ id: p.id, name: p.name, slug: p.slug, image: p.images[0]?.url ?? null }));
      } catch (err) {
        console.error("Failed to query carpet tiles from database:", err);
        return [];
      }
    },
    ["homepage-carpet-tiles-v1"],
    { revalidate: 86400, tags: ["products", "carpet-tiles"] }
  )();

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
        isPriceVisible={isPriceVisible}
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

      {/* 5b. Carpet Tiles */}
      <CarpetTilesShowcase products={carpetTiles} />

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
