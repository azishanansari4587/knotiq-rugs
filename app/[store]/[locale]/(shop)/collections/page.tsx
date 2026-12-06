import React from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { getCollections } from "@/actions/collection";
import { ArrowUpRight, Sparkles } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface CollectionsPageProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: CollectionsPageProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/collections", locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "مجموعات وتشكيلات السجاد الفاخر | تصاميم معمارية حصرية | نوتيك راجز Knotiq Rugs"
    : "Designer Rug Collections | Luxury Carpets | Knotiq Rugs";

  const description = isAr
    ? "استكشف مجموعات السجاد اليدوي الفاخر والمصمم للمساحات الراقية. أصالة الحياكة في بهادوهي، مقاسات حصرية وشحن دولي مؤمن."
    : "Explore curated collections of luxury hand-knotted and modern designer rugs. Timeless craftsmanship, bespoke colourways, and worldwide shipping.";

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

export const revalidate = 86400; // 24-hour ISR cache; on-demand revalidation on collection updates

export default async function CollectionsPage({ params }: CollectionsPageProps) {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const collections = await getCollections();

  return (
    <div className="bg-[#faf9f6] min-h-screen text-stone-900 pt-28 lg:pt-36 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 pb-3 border-b border-stone-200">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Collections" },
            ]}
            locale={locale}
          />
        </div>
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-200/60 text-stone-700 text-xs font-semibold tracking-widest uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            Curated Lines
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-stone-900 mb-4 tracking-tight">
            Our Collections
          </h1>
          <p className="text-stone-600 text-base sm:text-lg font-light leading-relaxed">
            Every collection tells a unique artisanal story — from ancient nomadic traditions to visionary contemporary art.
          </p>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((item: any) => (
            <Link
              key={item.id}
              href={`/collections/${item.slug}`}
              className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
            >
              <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400">
                    No Image
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-serif text-2xl font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
                      {item.name}
                    </h2>
                    <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-700 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                  {item.description && (
                    <p className="text-stone-600 text-sm line-clamp-2 font-light leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}
