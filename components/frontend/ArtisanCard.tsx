import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Award, UserCheck, Sparkles, ChevronRight, HeartHandshake } from "lucide-react";

export interface ArtisanCardProps {
  artisan: {
    id: string;
    name: string;
    slug: string;
    title?: string | null;
    experience?: string | null;
    location?: string | null;
    bio?: string | null;
    imageUrl?: string | null;
    signature?: string | null;
  };
}

export default function ArtisanCard({ artisan }: ArtisanCardProps) {
  if (!artisan) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-950/20 via-stone-900 to-stone-950 text-stone-100 p-6 border border-amber-500/30 shadow-xl my-8">
      {/* Decorative Gold Accent Lines */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute top-3 right-3 text-amber-500/20">
        <HeartHandshake className="w-16 h-16 stroke-[1]" />
      </div>

      {/* Header Tag */}
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-400 mb-4">
        <Sparkles className="w-3.5 h-3.5" />
        Authentic Craftsmanship • Meet The Weaver
      </div>

      {/* Main Artisan Content Grid */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {/* Artisan Portrait */}
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border-2 border-amber-500/50 shadow-md bg-stone-800">
          {artisan.imageUrl ? (
            <Image
              src={artisan.imageUrl}
              alt={artisan.name}
              fill
              className="object-cover"
              sizes="96px"
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-amber-900/40 text-amber-300 font-bold text-2xl">
              {artisan.name.charAt(0)}
            </div>
          )}
          <div className="absolute bottom-1 right-1 bg-amber-500 text-stone-950 rounded-full p-1 shadow">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Details Column */}
        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-serif font-bold text-amber-100 tracking-wide flex items-center gap-2">
            {artisan.name}
          </h3>
          <p className="text-xs font-medium text-amber-400/90 mb-3">
            {artisan.title || "Master Artisan Weaver"}
          </p>

          {/* Key Metric Pills requested by user: Made by, Experience, Location */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-2 text-xs">
            <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-2.5">
              <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-semibold">
                Made By
              </span>
              <span className="font-semibold text-stone-100 truncate block mt-0.5">
                {artisan.name}
              </span>
            </div>

            <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-2.5">
              <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-semibold flex items-center gap-1">
                <Award className="w-3 h-3 text-amber-400 inline" /> Experience
              </span>
              <span className="font-semibold text-amber-300 truncate block mt-0.5">
                {artisan.experience || "20+ Years"}
              </span>
            </div>

            <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-2.5 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-semibold flex items-center gap-1">
                <MapPin className="w-3 h-3 text-rose-400 inline" /> Location
              </span>
              <span className="font-semibold text-stone-200 truncate block mt-0.5">
                {artisan.location || "Bhadohi, India"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Artisan Signature / Quote */}
      {artisan.signature && (
        <p className="text-xs text-amber-200/80 italic mt-4 pt-3 border-t border-amber-500/20 font-light">
          &ldquo;{artisan.signature}&rdquo;
        </p>
      )}

      {/* Link to Full Profile */}
      <div className="mt-4 flex items-center justify-between text-xs pt-2">
        <span className="text-stone-400 font-light hidden sm:inline">
          Hand-knotted with natural organic fibers
        </span>
        <Link
          href={`/artisans/${artisan.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300 transition-colors ml-auto group"
        >
          Explore Master Artisan Profile
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
