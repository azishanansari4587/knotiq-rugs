import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getActiveArtisans } from "@/actions/artisan";
import { UserCheck, MapPin, Award, Sparkles, ChevronRight, HeartHandshake } from "lucide-react";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface ArtisansProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: ArtisansProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/artisans", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "حرفيو ونسّاجو السجاد اليدوي | نقابة بهادوهي | نوتيك راجز Knotiq Rugs" : "Master Rug Artisans | Traditional Weaving | Knotiq Rugs";
  const description = isAr ? "تعرف على أمهر الحرفيين والنسّاجين خلف سجاد نوتيك راجز. نحتفي بالتراث الأصيل للحياكة اليدوية بأنوال بهادوهي، الهند." : "Meet the skilled artisans and master weavers behind Knotiq Rugs. Celebrating heritage hand-knotting traditions and ethical artisan craftsmanship in Bhadohi, India.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export const revalidate = 86400; // 24-hour ISR cache; on-demand revalidation on artisan updates

export default async function ArtisansDirectoryPage() {
  const artisans = await getActiveArtisans();

  return (
    <div className="bg-bg text-ink selection:bg-surface-raised min-h-screen pb-20">
      {/* Hero Header Section */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-24 px-4 sm:px-6 lg:px-8 border-b border-line bg-surface/40 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line text-xs font-medium uppercase tracking-widest text-ink-muted mb-6">
            <Sparkles className="w-3.5 h-3.5 text-accent-terracotta" />
            <span>Heritage &bull; Bhadohi Weaving Guild</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-medium text-ink tracking-tight leading-tight mb-6">
            Our Master Artisans
          </h1>

          <p className="text-base sm:text-lg text-ink-muted max-w-2xl mx-auto font-light leading-relaxed">
            Every rug represents skilled handcraft. Meet the weavers in Bhadohi who spin, dye, and weave pure New Zealand wool and mulberry silk into hand-knotted, hand-tufted, and hand-loomed rugs.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        {artisans.length === 0 ? (
          <div className="text-center py-20 border border-line rounded-xs bg-surface max-w-md mx-auto p-8">
            <UserCheck className="w-10 h-10 text-accent-terracotta mx-auto mb-4" />
            <h3 className="text-xl font-serif font-medium text-ink">Artisan Profiles Loading</h3>
            <p className="text-ink-muted text-xs font-light mt-1">Please check back shortly as we feature our master weavers.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {artisans.map((artisan: any) => (
              <div
                key={artisan.id}
                className="group relative bg-surface rounded-xs border border-line hover:border-ink/40 p-6 sm:p-7 shadow-xs transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Portrait & Badge Header */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="relative w-20 h-20 rounded-xs overflow-hidden shrink-0 border border-line shadow-xs bg-surface-raised">
                      {artisan.imageUrl ? (
                        <Image
                          src={artisan.imageUrl}
                          alt={artisan.name}
                          fill
                          className="object-cover group-hover:scale-[1.025] transition-transform duration-500 ease-out motion-reduce:transition-none"
                          sizes="80px"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-accent-terracotta font-serif font-bold text-2xl">
                          {artisan.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-serif font-medium text-ink group-hover:text-accent-terracotta transition-colors truncate">
                        {artisan.name}
                      </h3>
                      <p className="text-xs font-medium text-accent-terracotta truncate mt-0.5">
                        {artisan.title || "Master Weaver"}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted mt-2">
                        <span className="flex items-center gap-1 font-medium text-ink">
                          <Award className="w-3.5 h-3.5 text-accent-terracotta shrink-0" />
                          {artisan.experience}
                        </span>
                        <span className="flex items-center gap-1 font-light">
                          <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                          {artisan.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bio / Quote */}
                  {artisan.bio && (
                    <p className="text-xs text-ink-muted font-light leading-relaxed line-clamp-3 mb-6 bg-surface-raised p-3.5 rounded-xs border border-line italic">
                      &ldquo;{artisan.bio}&rdquo;
                    </p>
                  )}
                </div>

                {/* Footer Action */}
                <div className="pt-4 border-t border-line flex items-center justify-between">
                  <span className="text-[11px] text-ink-muted font-light flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5 text-accent-terracotta" />
                    Hand-knotted heritage
                  </span>

                  <Link
                    href={`/artisans/${artisan.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink group-hover:text-accent-terracotta transition-colors"
                  >
                    View Story <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
