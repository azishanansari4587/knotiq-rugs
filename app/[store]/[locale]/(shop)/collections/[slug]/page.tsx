/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getCollectionBySlug, getCollections } from "@/actions/collection";
import { getLocalizedPath } from "@/lib/i18n/paths";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getGlobalSettings } from "@/actions/global-settings";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/siteConfig";

const COMING_SOON_COLLECTIONS = new Set([
  "wall-arts",
  "wall-art",
  "throws",
  "throw",
  "poufs",
  "pouf",
  "home-accessories",
]);

import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { getCollectionSeoData } from "@/lib/seo/collections-seo-data";
import { getLocalizedCollection } from "@/lib/i18n/catalog";

interface PageProps {
  params: Promise<{ store?: string; slug: string; locale?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { store: rawStore = "www", slug, locale = "en" } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  if (!slug) return {};
  const isAr = locale === "ar";
  const alternates = buildAlternates(`/collections/${slug}`, locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const collection = await getCollectionBySlug(slug);
  const seoData = getCollectionSeoData(slug);
  const arCollection = getLocalizedCollection(slug, locale);

  const name = isAr && arCollection
    ? arCollection.name
    : collection?.name || seoData?.name || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const count = collection?.products?.length || 0;

  const title = isAr && arCollection?.metaTitle
    ? arCollection.metaTitle
    : seoData?.metaTitle || `${name} Rug Collection | Hand-Knotted in India | Knotiq Rugs`;
  const description = isAr && arCollection?.metaDescription
    ? arCollection.metaDescription
    : seoData?.metaDescription || (collection?.description
      ? `${collection.description} Features ${count} artisan designs with custom sizes & express worldwide delivery (DAP).`
      : `Explore the ${name} rug series featuring ${count > 0 ? `${count} ` : ""}artisan pieces. Masterfully woven with premium wool yarns. Express worldwide delivery (DAP).`);

  return {
    title,
    description,
    keywords: [
      name,
      `${name} Collection`,
      ...(siteConfig.homeTrial?.enabled
        ? ["Book a free home trial", "free home trial rugs"]
        : []),
      "designer carpets",
      "handcrafted rugs",
      "Knotiq Rugs",
    ],
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: alternates.canonical,
      ...ogLocales,
      images: collection?.imageUrl ? [{ url: collection.imageUrl, width: 1200, height: 630, alt: name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: collection?.imageUrl ? [collection.imageUrl] : undefined,
    },
  };
}

export const revalidate = 86400; // 24-hour ISR cache; on-demand revalidation on collection updates
export const dynamicParams = true; // Fast 404 for unknown slugs without creating ISR entries

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const collections = await (db.collection as any).findMany({
      select: { slug: true },
    });
    const comingSoonSlugs = Array.from(COMING_SOON_COLLECTIONS);
    const allSlugs = new Set([
      ...collections.map((c: any) => c.slug),
      ...comingSoonSlugs,
    ]);
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const slug of allSlugs) {
        if (slug) {
          params.push({ locale, slug });
        }
      }
    }
    return params;
  } catch (e) {
    console.error("Failed to generate static params for collections:", e);
    return [];
  }
}

export default async function CollectionPage({ params }: PageProps) {
  const { store: rawStore = "www", slug, locale = "en" } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";

  if (!slug) return notFound();

  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    if (COMING_SOON_COLLECTIONS.has(slug.toLowerCase())) {
      redirect(`/category/${slug.replace("-new", "")}`);
    }
    return notFound();
  }

  // Fetch global settings for price visibility
  const settings = await getGlobalSettings();
  const isPriceVisible = settings.isPriceVisible;

  const allCollections = await getCollections();
  const relatedCollections = Array.isArray(allCollections) ? allCollections.filter((c: any) => c.slug !== slug).slice(0, 3) : [];

  // Retrieve unique SEO content, guides, and FAQs if defined for this collection
  const seoData = getCollectionSeoData(slug);

  // 👇 YE FIX HAI: Decimal ko Number/String mein convert karne ke liye
  const serializedCollection = JSON.parse(JSON.stringify(collection));

  // Logic: Extracting unique sizes
  const allSizes = new Set<string>();
  collection.products.forEach((product: any) => {
    product.variants.forEach((variant: any) => {
      if (variant.size) allSizes.add(variant.size);
    });
  });
  const availableSizes = Array.from(allSizes).sort();

  const collectionSchema: Record<string, any> = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `https://www.knotiqrugs.com/collections/${slug}#page`,
        name: `${serializedCollection.name} Collection`,
        url: `https://www.knotiqrugs.com/collections/${slug}`,
        description: seoData?.metaDescription || serializedCollection.description || `Luxury handcrafted ${serializedCollection.name} rugs from Knotiq Rugs atelier.`,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `https://www.knotiqrugs.com/collections/${slug}#breadcrumbs`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.knotiqrugs.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Collections",
            item: "https://www.knotiqrugs.com/collections",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: serializedCollection.name,
            item: `https://www.knotiqrugs.com/collections/${slug}`,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `https://www.knotiqrugs.com/collections/${slug}#items`,
        itemListElement: (serializedCollection.products || []).slice(0, 24).map((p: any, idx: number) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `https://www.knotiqrugs.com/product/${p.slug}`,
          name: p.name,
        })),
      },
    ],
  };

  // Add FAQPage Schema if FAQs exist for this collection
  if (seoData && seoData.faqs.length > 0) {
    (collectionSchema["@graph"] as any[]).push({
      "@type": "FAQPage",
      "@id": `https://www.knotiqrugs.com/collections/${slug}#faq`,
      mainEntity: seoData.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answerPlain,
        },
      })),
    });
  }

  const collectionSchemaJson = JSON.stringify(collectionSchema).replace(/</g, "\\u003c");

  return (
    <div className="min-h-screen bg-[#faf9f6] pt-42"> {/* Soft White / Bone color */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: collectionSchemaJson }}
      />

      {/* --- BREADCRUMBS & TOP GUIDE BANNER --- */}
      <div className="container mx-auto px-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-b border-stone-200">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Collections", href: "/collections" },
              { name: serializedCollection.name },
            ]}
            locale={locale}
            renderJsonLd={false}
          />
          <Link
            href={getLocalizedPath("/care-guide", locale as any)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a5a2b] hover:underline"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Buying & Care Guide: Atelier Maintenance →</span>
          </Link>
        </div>
      </div>

      {/* --- SECTION 1: ELEGANT HERO --- */}
      <section className="relative pb-12 md:pb-16 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-12">

            {/* Left side: Text Content */}
            <div className="w-full lg:w-1/2 z-10 order-2 lg:order-1">
              <div className="space-y-6 max-w-2xl">
                <div className="flex items-center gap-4">
                  <span className="h-px w-12 bg-stone-400"></span>
                  <span className="text-xs font-bold tracking-[0.3em] text-stone-500 uppercase">
                    Exquisite Curation
                  </span>
                </div>

                <h1 className="font-serif text-5xl md:text-7xl text-stone-900 leading-[1.1] tracking-tight">
                  {serializedCollection.name}
                  <span className="text-stone-400 block text-2xl md:text-3xl mt-2 font-light italic">
                    Series 2024
                  </span>
                </h1>

                <p className="text-stone-600 text-lg md:text-xl leading-relaxed font-light">
                  {serializedCollection.description || "Every piece tells a story of heritage, hand-knotted to perfection for the modern home."}
                </p>
              </div>
            </div>

            {/* Right side: Image with Frame Effect */}
            <div className="w-full lg:w-1/2 order-1 lg:order-2">
              <div className="relative group">
                <div className="absolute -inset-4 border border-stone-200 rounded-2xl translate-x-4 translate-y-4 -z-10 group-hover:translate-x-2 group-hover:translate-y-2 transition-transform duration-500"></div>
                <div className="relative aspect-4/5 md:aspect-16/10 rounded-xl overflow-hidden shadow-2xl">
                  {serializedCollection.imageUrl ? (
                    <Image
                      src={serializedCollection.imageUrl}
                      alt={serializedCollection.name}
                      fill
                      className="object-cover scale-[1.025] group-hover:scale-100 transition-transform duration-500 ease-out motion-reduce:transition-none"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full bg-stone-200 flex items-center justify-center text-stone-400">No Image</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- SECTION 2: FLOATING SIZE FILTER BAR --- */}
      {availableSizes.length > 0 && (
        <section className="sticky top-0 z-40 backdrop-blur-md bg-white/70 border-y border-stone-200/60 shadow-sm">
          <div className="container mx-auto px-6 py-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">
                Dimensions Available:
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    className="px-5 py-1.5 rounded-full border border-stone-200 bg-white hover:bg-stone-900 hover:text-white transition-all duration-300 text-xs font-medium text-stone-700 shadow-sm"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* --- SECTION 3: PRODUCT GRID & INTRO --- */}
      <section className="py-12">
        <div className="container mx-auto px-6">
          {/* SEO Intro Paragraph (Above Grid) */}
          {seoData && (
            <div className="mb-14 max-w-3xl">
              <div
                className="text-stone-600 text-base md:text-lg leading-relaxed font-light"
                dangerouslySetInnerHTML={{ __html: seoData.introHtml }}
              />
            </div>
          )}

          <div className="flex items-center justify-between mb-16">
            <h2 className="font-serif text-3xl text-stone-900">{serializedCollection.name}</h2>
            <p className="text-stone-500 text-sm font-light">{serializedCollection.products.length} Masterpieces</p>
          </div>

          {serializedCollection.products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {serializedCollection.products.map((product: any) => (
                <div key={product.id} className="group transition-transform duration-500 hover:-translate-y-2">
                  <ProductCard data={product} isPriceVisible={isPriceVisible} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-40 border-2 border-dashed border-stone-200 rounded-3xl">
              <p className="text-stone-400 italic">This collection is currently being curated.</p>
            </div>
          )}
        </div>
      </section>

      {/* --- SECTION 4: BUYING GUIDE & FAQ (BELOW PRODUCT GRID) --- */}
      {seoData && (
        <section className="py-16 md:py-24 border-t border-stone-200/80 bg-white">
          <div className="container mx-auto px-6 max-w-4xl space-y-16">
            {/* Buying Guide */}
            <div className="space-y-8">
              <div className="space-y-2">
                <span className="text-xs font-bold tracking-[0.25em] text-stone-400 uppercase">
                  Expert Curation &amp; Design
                </span>
                <h2 className="font-serif text-3xl md:text-4xl text-stone-900 leading-tight">
                  {seoData.buyingGuide.heading}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                {seoData.buyingGuide.sections.map((section, idx) => (
                  <div key={idx} className="p-6 rounded-2xl bg-stone-50 border border-stone-100/90 space-y-2.5">
                    <h3 className="font-serif text-lg font-medium text-stone-900">
                      {section.title}
                    </h3>
                    <div
                      className="text-sm text-stone-600 leading-relaxed font-light"
                      dangerouslySetInnerHTML={{ __html: section.contentHtml }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Frequently Asked Questions */}
            <div className="space-y-8 pt-10 border-t border-stone-100">
              <div className="space-y-2">
                <span className="text-xs font-bold tracking-[0.25em] text-stone-400 uppercase">
                  Common Inquiries
                </span>
                <h2 className="font-serif text-3xl md:text-4xl text-stone-900 leading-tight">
                  Frequently Asked Questions
                </h2>
              </div>
              <div className="divide-y divide-stone-200/80 border-y border-stone-200/80">
                {seoData.faqs.map((faq, idx) => (
                  <div key={idx} className="py-6 space-y-2">
                    <h3 className="font-serif text-lg font-medium text-stone-900">
                      {faq.question}
                    </h3>
                    <div
                      className="text-sm text-stone-600 leading-relaxed font-light"
                      dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}