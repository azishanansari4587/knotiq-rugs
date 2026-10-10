import React from "react";
import Metadata from "next";
import Image from "next/image";
import Link from "next/link";
import { getActiveArtisans } from "@/actions/artisan";
import { UserCheck, MapPin, Award, Sparkles, ChevronRight, HeartHandshake } from "lucide-react";

export const metadata = {
  title: "Master Rug Artisans | Traditional Weaving | Knotiq Rugs",
  description:
    "Meet the skilled artisans and master weavers behind Knotiq Rugs. Celebrating heritage hand-knotting traditions and ethical artisan craftsmanship.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/artisans",
  },
};

export const revalidate = 60; // Cache revalidation every 60 seconds

export default async function ArtisansDirectoryPage() {
  const artisans = await getActiveArtisans();

  return (
    <div className="bg-stone-950 text-stone-100 min-h-screen pb-20">
      {/* Hero Header Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 border-b border-stone-800 bg-gradient-to-b from-stone-900 via-stone-950 to-stone-950 text-center overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-widest mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Heritage & Craftsmanship
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-stone-100 tracking-tight leading-tight mb-6">
            Our Master Artisans
          </h1>

          <p className="text-base sm:text-lg text-stone-400 max-w-2xl mx-auto font-light leading-relaxed">
            Behind every knot lies a legacy of dedication. Discover the story, passion, and decades of mastery that transform natural wool and silk into timeless hand-knotted heirlooms.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {artisans.length === 0 ? (
          <div className="text-center py-20 border border-stone-800 rounded-3xl bg-stone-900/50">
            <UserCheck className="w-12 h-12 text-amber-500/60 mx-auto mb-4" />
            <h3 className="text-xl font-serif font-bold text-stone-200">Artisan Profiles Loading</h3>
            <p className="text-stone-400 text-sm mt-1">Please check back shortly as we feature our craftspeople.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {artisans.map((artisan: any) => (
              <div
                key={artisan.id}
                className="group relative bg-stone-900/80 rounded-3xl border border-stone-800 hover:border-amber-500/50 p-6 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Background ambient glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/15 transition-all pointer-events-none" />

                <div>
                  {/* Portrait & Badge Header */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-amber-500/40 shadow-md bg-stone-800">
                      {artisan.imageUrl ? (
                        <Image
                          src={artisan.imageUrl}
                          alt={artisan.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="80px"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-amber-400 font-bold text-2xl">
                          {artisan.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-serif font-bold text-stone-100 group-hover:text-amber-300 transition-colors truncate">
                        {artisan.name}
                      </h3>
                      <p className="text-xs font-medium text-amber-400/90 truncate mt-0.5">
                        {artisan.title || "Master Weaver"}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-400 mt-2.5">
                        <span className="flex items-center gap-1 font-medium text-amber-300/90">
                          <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          {artisan.experience}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          {artisan.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bio / Quote */}
                  {artisan.bio && (
                    <p className="text-xs text-stone-300 font-light leading-relaxed line-clamp-3 mb-6 bg-stone-950/60 p-3.5 rounded-2xl border border-stone-800/80 italic">
                      &ldquo;{artisan.bio}&rdquo;
                    </p>
                  )}
                </div>

                {/* Footer Action */}
                <div className="pt-4 border-t border-stone-800 flex items-center justify-between">
                  <span className="text-xs text-stone-400 font-light flex items-center gap-1">
                    <HeartHandshake className="w-3.5 h-3.5 text-amber-500" />
                    Hand-knotted heritage
                  </span>

                  <Link
                    href={`/artisans/${artisan.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 group-hover:text-amber-300 transition-colors"
                  >
                    View Artisan Story <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
