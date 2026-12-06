import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getArtisanBySlug } from "@/actions/artisan";
import ProductCard from "@/components/ProductCard";
import { MapPin, Award, UserCheck, Sparkles, ArrowLeft, HeartHandshake } from "lucide-react";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { db } from "@/lib/db";

interface ArtisanDetailPageProps {
  params: Promise<{ store?: string; slug: string; locale?: string }>;
}

export async function generateMetadata({ params }: ArtisanDetailPageProps): Promise<Metadata> {
  const { store: rawStore = "www", slug, locale = "en" } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const artisan = await getArtisanBySlug(slug);
  if (!artisan) return { title: "Artisan Not Found | Knotiq Rugs" };

  const isAr = locale === "ar";
  const alternates = buildAlternates(`/artisans/${artisan.slug}`, locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr
    ? `الحرفي ${artisan.name} | معلّم نسج السجاد اليدوي | نوتيك راجز Knotiq Rugs`
    : `${artisan.name} - Master Rug Artisan | Knotiq Rugs`;
  const description = isAr
    ? `تعرف على مسيرة وقصص السجاد المحاك يدوياً بأنوال بهادوهي بأنامل الحرفي ${artisan.name}. خبرة ${artisan.experience} في ${artisan.location}.`
    : `Discover the story and hand-knotted rugs crafted by ${artisan.name}, a master weaver with ${artisan.experience} experience in ${artisan.location}.`;

  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export const revalidate = 86400;
export const dynamicParams = true; // Fast 404 for unknown slugs without creating ISR entries

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const artisans = await db.artisan.findMany({
      where: { isActive: true },
      select: { slug: true },
    });
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const artisan of artisans) {
        if (artisan.slug) {
          params.push({ locale, slug: artisan.slug });
        }
      }
    }
    return params;
  } catch (e) {
    console.error("Failed to generate static params for artisans:", e);
    return [];
  }
}

export default async function ArtisanDetailPage({ params }: ArtisanDetailPageProps) {
  const { store: rawStore = "www", slug } = await params;
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const artisan = await getArtisanBySlug(slug);

  if (!artisan) return notFound();

  return (
    <div className="bg-stone-950 text-stone-100 min-h-screen pb-20">
      {/* Header Banner */}
      <section className="relative py-16 px-4 sm:px-6 lg:px-8 border-b border-stone-800 bg-gradient-to-b from-stone-900 via-stone-950 to-stone-950">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/artisans"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Master Artisans
          </Link>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-stone-900/60 p-8 rounded-3xl border border-stone-800 shadow-2xl relative overflow-hidden">
            {/* Background Ambient Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Portrait Image */}
            <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-3xl overflow-hidden shrink-0 border-2 border-amber-500/50 shadow-xl bg-stone-800">
              {artisan.imageUrl ? (
                <Image
                  src={artisan.imageUrl}
                  alt={artisan.name}
                  fill
                  className="object-cover"
                  sizes="160px"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-400 font-bold text-4xl">
                  {artisan.name.charAt(0)}
                </div>
              )}
            </div>

            {/* Details & Metrics */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-widest mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                Verified Master Weaver
              </div>

              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-100 mb-1">
                {artisan.name}
              </h1>

              <p className="text-sm text-amber-400 font-medium mb-6">
                {artisan.title || "Master Artisan"}
              </p>

              {/* High visibility metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg mx-auto md:mx-0 text-left">
                <div className="bg-stone-950/80 border border-stone-800 p-3 rounded-2xl">
                  <span className="text-[11px] text-stone-400 font-semibold uppercase tracking-wider block">
                    Experience
                  </span>
                  <span className="text-sm font-bold text-amber-300 mt-0.5 block flex items-center gap-1">
                    <Award className="w-4 h-4 text-amber-500 inline" />
                    {artisan.experience}
                  </span>
                </div>

                <div className="bg-stone-950/80 border border-stone-800 p-3 rounded-2xl">
                  <span className="text-[11px] text-stone-400 font-semibold uppercase tracking-wider block">
                    Location
                  </span>
                  <span className="text-sm font-bold text-stone-200 mt-0.5 block flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-rose-400 inline" />
                    {artisan.location}
                  </span>
                </div>

                <div className="bg-stone-950/80 border border-stone-800 p-3 rounded-2xl col-span-2 sm:col-span-1">
                  <span className="text-[11px] text-stone-400 font-semibold uppercase tracking-wider block">
                    Craftsmanship
                  </span>
                  <span className="text-sm font-bold text-emerald-400 mt-0.5 block flex items-center gap-1">
                    <HeartHandshake className="w-4 h-4 text-emerald-500 inline" />
                    Hand-Knotted
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Story & Biography Section */}
      {artisan.bio && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-stone-900/40 p-8 rounded-3xl border border-stone-800 space-y-4">
            <h2 className="text-xl font-serif font-bold text-amber-100 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-500" />
              The Craftsperson&apos;s Journey
            </h2>
            <p className="text-stone-300 font-light leading-relaxed whitespace-pre-line text-sm sm:text-base">
              {artisan.bio}
            </p>

            {artisan.signature && (
              <blockquote className="mt-6 pt-6 border-t border-stone-800 text-amber-300/90 italic font-serif text-base sm:text-lg">
                &ldquo;{artisan.signature}&rdquo;
              </blockquote>
            )}
          </div>
        </section>
      )}

      {/* Rugs Portfolio Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8 border-b border-stone-800 pb-4">
          <div>
            <h2 className="text-2xl font-serif font-bold text-stone-100">
              Rugs Handcrafted By {artisan.name}
            </h2>
            <p className="text-xs text-stone-400 mt-1">
              Explore authentic luxury carpets woven by {artisan.name} in {artisan.location}.
            </p>
          </div>
        </div>

        {artisan.products.length === 0 ? (
          <div className="text-center py-16 bg-stone-900/30 rounded-3xl border border-stone-800">
            <p className="text-stone-400 text-sm">
              No specific rugs currently listed for {artisan.name}. Check back soon for new workshop loom completions!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artisan.products.map((product) => (
              <ProductCard key={product.id} data={product as any} isPriceVisible={true} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
