import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { getCanonicalUrl } from "@/lib/seo";
import { ArrowRight, Tag, Clock } from "lucide-react";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface OffersProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: OffersProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/offers", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "العروض الحصرية ومزايا الأتيليه | نوتيك راجز Knotiq Rugs" : "Special Offers & Atelier Privileges | Knotiq Rugs";
  const description = isAr ? "اكتشف العروض الموسمية، مزايا تجربة السجاد الخاصة، والخصومات المحدودة على السجاد اليدوي الفاخر من نوتيك راجز." : "Discover seasonal offers, bespoke trial privileges, and limited-edition discounts on handcrafted luxury wool and silk carpets from Knotiq Rugs.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export const revalidate = 86400; // 24 hours ISR; on-demand revalidation on offer updates

interface OfferItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  discountType: string;
  discountValue: number | string | { toString(): string };
  validFrom: Date;
  validUntil: Date;
  image: string | null;
  bannerText?: string | null;
  terms?: string | null;
  isActive: boolean;
}

export default async function OffersPage() {
  const now = new Date();
  const activeOffers: OfferItem[] = await (db as any).offer.findMany({
    where: {
      isActive: true,
      validFrom: { lte: now },
      validUntil: { gte: now },
    },
    orderBy: { validUntil: "asc" },
  });

  return (
    <main className="min-h-screen bg-[#faf7f2] text-[#1f1b16] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-16 border-b border-[#e6dfd6] pb-12">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-3">
            Atelier Privileges
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Current Offers &amp; Privileges
          </h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Direct-from-loom pricing is built into every knot. Explore our active seasonal promotions,
            trade benefits, and complimentary worldwide home trials.
          </p>
        </header>

        {activeOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {activeOffers.map((offer: OfferItem) => (
              <article
                key={offer.id}
                className="bg-white border border-[#e6dfd6] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                {offer.image && (
                  <div className="relative aspect-16/9 bg-stone-100 overflow-hidden">
                    <Image
                      src={offer.image}
                      alt={offer.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold mb-4">
                      <Tag className="w-3.5 h-3.5" />
                      {offer.discountType === "PERCENTAGE"
                        ? `${Number(offer.discountValue)}% OFF`
                        : `₹${Number(offer.discountValue)} OFF`}
                    </div>
                    <h2 className="font-serif text-2xl font-medium mb-3 text-stone-900">
                      {offer.title}
                    </h2>
                    {offer.description && (
                      <p className="text-stone-600 text-sm leading-relaxed mb-6">
                        {offer.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-stone-500">
                      <Clock className="w-3.5 h-3.5" />
                      Valid until {new Date(offer.validUntil).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </div>
                    <Link
                      href={`/offers/${offer.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#8a5a2b] hover:text-[#6e461f]"
                    >
                      View Details
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-12 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-[#8a5a2b] flex items-center justify-center mx-auto mb-4">
              <Tag className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-stone-900 mb-2">
              Every Rug is Loom-Direct
            </h2>
            <p className="text-stone-600 text-sm leading-relaxed mb-6">
              Our rugs are always priced without middleman retail markups. Every order includes
              complimentary worldwide doorstep shipping and our signature 100% satisfaction home trial.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/rugs"
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
              >
                Browse Rugs
              </Link>
              <Link
                href="/customize-inquiry"
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-stone-300 text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 transition-colors"
              >
                Custom Commission
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
