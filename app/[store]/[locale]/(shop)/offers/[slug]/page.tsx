import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { getCanonicalUrl } from "@/lib/seo";
import { Tag, Clock, ArrowLeft, CheckCircle2 } from "lucide-react";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface OfferPageProps {
  params: Promise<{ store?: string; slug: string; locale?: string }>;
}

export async function generateMetadata({ params }: OfferPageProps): Promise<Metadata> {
  const { store: rawStore = "www", slug, locale = "en" } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const offer = await (db as any).offer.findUnique({
    where: { slug },
  });

  if (!offer) {
    return { title: "Offer Not Found | Knotiq Rugs" };
  }

  const now = new Date();
  const isExpired = offer.validUntil < now || offer.validFrom > now || !offer.isActive;
  if (isExpired) {
    return {
      title: "Offer Expired | Knotiq Rugs",
      robots: { index: false, follow: false },
    };
  }

  const isAr = locale === "ar";
  const alternates = buildAlternates(`/offers/${offer.slug}`, locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? `${offer.title} | عرض حصري | نوتيك راجز Knotiq Rugs` : `${offer.title} | Exclusive Offer | Knotiq Rugs`;
  const description = offer.description || `Exclusive limited-time offer on Knotiq Rugs handcrafted carpets. Valid until ${offer.validUntil.toISOString().split("T")[0]}.`;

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
      images: offer.image ? [{ url: offer.image }] : undefined,
    },
  };
}

export const revalidate = 86400; // 24 hours ISR; on-demand revalidation on offer updates
export const dynamicParams = true; // Fast 404 for unknown slugs without creating ISR entries

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const offers = await (db as any).offer.findMany({
      where: { isActive: true },
      select: { slug: true },
    });
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const offer of offers) {
        if (offer.slug) {
          params.push({ locale, slug: offer.slug });
        }
      }
    }
    return params;
  } catch {
    return [];
  }
}

export default async function SingleOfferPage({ params }: OfferPageProps) {
  const { store: rawStore = "www", slug } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const offer = await (db as any).offer.findUnique({
    where: { slug },
  });

  if (!offer) {
    notFound();
  }

  const now = new Date();
  // Expired offers redirect to /offers
  if (offer.validUntil < now || offer.validFrom > now || !offer.isActive) {
    redirect("/offers");
  }

  const offerJsonLd = {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: offer.title,
    description: offer.description || undefined,
    url: getCanonicalUrl(`/offers/${offer.slug}`),
    priceValidUntil: offer.validUntil.toISOString().split("T")[0],
    availability: "https://schema.org/InStock",
    seller: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: getCanonicalUrl("/"),
    },
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: getCanonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Offers",
        item: getCanonicalUrl("/offers"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: offer.title,
        item: getCanonicalUrl(`/offers/${offer.slug}`),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(offerJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbsJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="min-h-screen bg-[#faf7f2] text-[#1f1b16] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/offers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 hover:text-stone-900 mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Offers
          </Link>

          <article className="bg-white border border-[#e6dfd6] rounded-2xl overflow-hidden p-8 sm:p-12 shadow-sm">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold mb-6">
              <Tag className="w-4 h-4" />
              {offer.discountType === "PERCENTAGE"
                ? `${Number(offer.discountValue)}% OFF PRIVILEGE`
                : `₹${Number(offer.discountValue)} OFF PRIVILEGE`}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-stone-900 mb-6 leading-tight">
              {offer.title}
            </h1>

            {offer.image && (
              <div className="relative aspect-16/9 rounded-xl overflow-hidden mb-8 bg-stone-100">
                <Image
                  src={offer.image}
                  alt={offer.title}
                  fill
                  className="object-cover"
                />
              </div>
            )}

            {offer.description && (
              <div className="prose prose-stone max-w-none text-base leading-relaxed text-stone-700 mb-8">
                <p>{offer.description}</p>
              </div>
            )}

            <div className="bg-stone-50 border border-stone-200 rounded-xl p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-stone-700">
                <Clock className="w-5 h-5 text-[#8a5a2b]" />
                <span>
                  Valid through <strong>{new Date(offer.validUntil).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Applies automatically at checkout
              </div>
            </div>

            {offer.terms && (
              <div className="border-t border-stone-200 pt-6 text-xs text-stone-500 leading-relaxed mb-8">
                <h2 className="font-semibold text-stone-700 mb-2">Terms &amp; Conditions:</h2>
                <p>{offer.terms}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/rugs"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
              >
                Shop Qualifying Rugs
              </Link>
              <Link
                href="/customize-inquiry"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border border-stone-300 text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 transition-colors"
              >
                Apply to Custom Order
              </Link>
            </div>
          </article>
        </div>
      </main>
    </>
  );
}
