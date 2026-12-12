/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getCategoryBySlug } from "@/actions/category";
import { getCachedSettings } from "@/lib/cache-helpers";
import CategoryClientView from "@/components/frontend/CategoryClientView";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getLocalizedPath } from "@/lib/i18n/paths";
import { getLocalizedAlternates, getOpenGraphLocales, SITE_URL } from "@/lib/seo";

// Products live in the existing Category with this slug (create it in admin: name "Carpet Tiles").
const TILES_SLUG = "carpet-tiles";

interface CarpetTilesPageProps {
  params: Promise<{ locale?: string }>;
}

export const revalidate = 86400; // 24-hour ISR cache, same as the other shop pages

export async function generateMetadata({ params }: CarpetTilesPageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/carpet-tiles", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "بلاط السجاد | وحدات أرضيات عملية | نوتيك راجز Knotiq Rugs"
    : "Carpet Tiles | Modular Flooring for Homes & Offices | Knotiq Rugs";
  const description = isAr
    ? "بلاط سجاد قابل للتركيب والاستبدال بسهولة للمنازل والمكاتب والفنادق. جودة عالية وشحن دولي."
    : "Modular carpet tiles that are easy to install and replace, for homes, offices and hospitality spaces. Made in Bhadohi, India with insured worldwide delivery.";

  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CarpetTilesPage({ params }: CarpetTilesPageProps) {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";

  const [category, settings] = await Promise.all([getCategoryBySlug(TILES_SLUG), getCachedSettings()]);
  const isPriceVisible = settings?.isPriceVisible ?? true;
  const products: any[] = category?.products ?? [];

  const heading = isAr ? "بلاط السجاد" : "Carpet Tiles";
  const subtitle = isAr
    ? "وحدات أرضيات قابلة للتركيب والاستبدال بسهولة."
    : "Modular flooring that is easy to install, mix and replace tile by tile.";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/carpet-tiles#page`,
        name: "Carpet Tiles",
        url: `${SITE_URL}/carpet-tiles`,
        description: category?.description || "Modular carpet tiles from Knotiq Rugs.",
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/carpet-tiles#items`,
        itemListElement: products.slice(0, 24).map((p: any, idx: number) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `${SITE_URL}/product/${p.slug}`,
          name: p.name,
        })),
      },
    ],
  };

  return (
    <div className="bg-[#faf9f6] min-h-screen pt-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />

      <section className="relative h-[25vh] md:h-[35vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          {category?.imageUrl ? (
            <Image src={category.imageUrl} alt={heading} fill priority sizes="100vw" className="object-cover" />
          ) : (
            <div className="w-full h-full bg-stone-900" />
          )}
        </div>
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto space-y-3 pt-10">
          <h1 className="text-5xl md:text-7xl font-serif font-medium text-white leading-tight drop-shadow-md">
            {heading}
          </h1>
          <p className="text-white/85 text-sm md:text-base font-light">{subtitle}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <div className="py-3 border-b border-stone-200">
          <Breadcrumbs
            items={[{ name: isAr ? "الرئيسية" : "Home", href: "/" }, { name: heading }]}
            locale={locale}
            renderJsonLd={false}
          />
        </div>
      </div>

      {products.length > 0 ? (
        <Suspense fallback={<div className="min-h-96" />}>
          <CategoryClientView
            products={products}
            currentCategorySlug={TILES_SLUG}
            currentCategoryName={category?.name ?? heading}
            isPriceVisible={isPriceVisible}
            clearFilterUrl="/carpet-tiles"
            isRugCategory={false}
          />
        </Suspense>
      ) : (
        <div className="max-w-xl mx-auto text-center px-6 py-24">
          <p className="text-stone-600">
            {isAr
              ? "تشكيلة بلاط السجاد قادمة قريباً. تواصل معنا لطلب عينات أو عروض أسعار."
              : "Our carpet tile range is being added. Contact us for samples or a quote."}
          </p>
          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <Link
              href={getLocalizedPath("/contact", locale as any)}
              className="inline-flex items-center justify-center h-12 px-7 bg-stone-900 hover:bg-stone-700 text-white font-medium text-xs uppercase tracking-wider rounded-xs transition-colors"
            >
              {isAr ? "تواصل معنا" : "Contact us"}
            </Link>
            <Link
              href={getLocalizedPath("/rugs", locale as any)}
              className="inline-flex items-center justify-center h-12 px-7 border border-stone-300 hover:border-stone-900 text-stone-900 font-medium text-xs uppercase tracking-wider rounded-xs transition-colors"
            >
              {isAr ? "تصفح السجاد" : "Browse rugs"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
