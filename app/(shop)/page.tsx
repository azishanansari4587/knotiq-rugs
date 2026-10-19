"use strict";
import Hero from "@/components/home/Hero";
import TrustIndicators from "@/components/home/TrustIndicators";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import ArtisanStory from "@/components/home/ArtisanStory";
import ShopByRoom from "@/components/home/ShopByRoom";
import NewArrivals from "@/components/home/NewArrival";
import CollectionsShowcase from "@/components/home/CollectionsShowcase";
import dynamic from "next/dynamic";

const CraftVideoShowcase = dynamic(() => import("@/components/home/CraftVideoShowcase"), {
  loading: () => <div className="w-full bg-[#0b0a09] min-h-[480px] md:min-h-[640px]" />,
});
import { db } from "@/lib/db";
import { getAllCollections } from "@/lib/data";
import Projects from "@/components/home/Projects";
import ReviewsSection from "@/components/trust/ReviewsSection";
import CertificationsBadges from "@/components/trust/CertificationsBadges";
import PastProjects from "@/components/trust/PastProjects";
import { getCollections } from "@/actions/collection";
import Header from "@/components/layout/Header";
import { getGlobalSettings, isPriceVisible } from "@/actions/global-settings";
import { unstable_cache } from "next/cache";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luxury Handmade Rugs | Artisan Carpets | Knotiq Rugs",
  description:
    "Explore luxury handmade rugs and bespoke carpets crafted by master weavers in Bhadohi. Premium wool, silk blends, and insured worldwide delivery.",
  alternates: {
    canonical: "https://www.knotiqrugs.com",
  },
};

export default async function Home() {

  const settings = await getGlobalSettings();
  const isPriceVisible = settings?.isPriceVisible ?? true;

  // 👇 Cached collections query
  const collections = await getCollections();

  // 👇 Cached categories query (1 hour revalidation)
  const dbCategories = await unstable_cache(
    async () => (db.category as any).findMany({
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
    }),
    ['homepage-categories'],
    { revalidate: 3600, tags: ['categories'] }
  )();

  // Filter out categories without images and map to required format
  const categories = dbCategories
    .filter((cat: any) => cat.imageUrl !== null)
    .map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      imageUrl: cat.imageUrl as string, // Safe because we filtered nulls
      slug: cat.slug,
    }));

  // 👇 Cached new arrivals query (prioritizes admin-selected isNewArrival products)
  const dbProducts = await unstable_cache(
    async () => {
      // 1. First fetch product IDs explicitly flagged by admin via raw SQL (bypasses Prisma schema validation)
      let explicitIds: string[] = [];
      try {
        const rows: any = await db.$queryRawUnsafe(
          `SELECT id FROM \`Product\` WHERE \`isNewArrival\` = 1 AND \`isArchived\` = 0 ORDER BY \`createdAt\` DESC LIMIT 8`
        );
        if (Array.isArray(rows)) {
          explicitIds = rows.map((r: any) => r.id).filter(Boolean);
        }
      } catch (err) {
        console.error("Failed to query explicit new arrivals from MySQL:", err);
      }

      // 2. If admin has selected any New Arrivals, display only those
      if (explicitIds.length > 0) {
        const explicitProducts = await db.product.findMany({
          where: {
            id: { in: explicitIds },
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
              take: 2, // Get first 2 images for hover effect
            },
          },
        });

        if (explicitProducts && explicitProducts.length > 0) {
          return explicitProducts;
        }
      }

      // 3. Fallback: If no products have been flagged yet by admin, show newest unarchived products
      return db.product.findMany({
        where: {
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
    },
    ['homepage-new-arrivals'],
    { revalidate: 300, tags: ['products', 'new-arrivals'] }
  )();

  // Transform database products to match ArrivalItem interface
  const newArrivals = dbProducts.map((product: any) => {
    // Truncate description to 10-15 words
    const words = product.description.split(" ");
    const truncatedDesc = words.slice(0, 12).join(" ") + (words.length > 12 ? "..." : "");

    return {
      id: product.id,
      title: product.name,
      description: truncatedDesc,
      link: `/product/${product.slug}`,
      image: product.images[0]?.url || "/placeholder.jpg",
      hoverImage: product.images[1]?.url || product.images[0]?.url || "/placeholder.jpg",
    };
  });

  // Fetch collections from mock data
  // const collections = getAllCollections();

  // 👇 Cached featured products query (15 minutes revalidation)
  const rawFeatured = await unstable_cache(
    async () => (db.product as any).findMany({
      where: {
        isFeatured: true,
        isArchived: false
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
    }),
    ['homepage-featured-products-v2'],
    { revalidate: 60, tags: ['products', 'featured'] }
  )();

  // 6. Serialize Data (Decimal to Number)
  const serializedFeatured = (rawFeatured as any[]).map((p: any) => ({
    ...p,
    basePrice: Number(p.basePrice),
    // Dates ko string me convert kar rahe hain taaki client component me warning na aaye
    createdAt: new Date(p.createdAt).toISOString(),
    updatedAt: new Date(p.updatedAt).toISOString(),
  }));

  return (
    <main className="bg-white">

      <Hero />
      <TrustIndicators />
      <CategoryGrid categories={categories} />
      <NewArrivals items={newArrivals} />
      <CollectionsShowcase collections={collections} />
      <CraftVideoShowcase />
      {/* <Projects /> */}
      <FeaturedProducts
        products={serializedFeatured}
        isPriceVisible={isPriceVisible}
      />
      <PastProjects />
      <ReviewsSection />
      <CertificationsBadges />
      {/* <ArtisanStory /> */}
      <ShopByRoom />
    </main>
  );
}
