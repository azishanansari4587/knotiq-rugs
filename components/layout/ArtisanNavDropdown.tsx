"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Award, MapPin, ChevronRight, HeartHandshake, Users } from "lucide-react";
import { getActiveArtisans } from "@/actions/artisan";

interface ArtisanNavDropdownProps {
  onClose?: () => void;
}

export default function ArtisanNavDropdown({ onClose }: ArtisanNavDropdownProps) {
  const [artisans, setArtisans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadArtisans() {
      try {
        const data = await getActiveArtisans();
        if (isMounted && data && data.length > 0) {
          setArtisans(data.slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load active artisans for navbar:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadArtisans();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="w-[620px] bg-stone-950/95 backdrop-blur-xl border border-stone-800/90 rounded-3xl p-6 shadow-2xl text-stone-100 animate-in fade-in-0 zoom-in-95 duration-200">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-stone-800/80 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-serif text-base font-bold text-stone-100 tracking-wide">
              Our Master Artisans
            </h3>
            <p className="text-xs text-stone-400 font-light">
              Generations of hand-knotted heritage &amp; craftsmanship
            </p>
          </div>
        </div>

        <Link
          href="/artisans"
          onClick={onClose}
          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 rounded-full border border-amber-500/30"
        >
          View All Stories <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Featured Artisans Grid */}
      {artisans.length > 0 ? (
        <div className="grid grid-cols-3 gap-4">
          {artisans.map((artisan) => (
            <Link
              key={artisan.slug || artisan.name}
              href={`/artisans/${artisan.slug}`}
              onClick={onClose}
              className="group relative bg-stone-900/60 hover:bg-stone-900 border border-stone-800/80 hover:border-amber-500/40 p-3.5 rounded-2xl transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image / Portrait */}
              <div>
                <div className="relative w-full h-28 rounded-xl overflow-hidden mb-3 border border-stone-700/50 bg-stone-800">
                  {artisan.imageUrl ? (
                    <Image
                      src={artisan.imageUrl}
                      alt={artisan.name}
                      fill
                      className="object-cover group-hover:scale-[1.025] transition-transform duration-500 ease-out motion-reduce:transition-none"
                      sizes="150px"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-amber-400 font-bold text-xl">
                      {artisan.name.charAt(0)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
                  <span className="absolute bottom-1.5 left-1.5 text-[10px] font-medium text-amber-300 bg-stone-950/80 px-2 py-0.5 rounded-md flex items-center gap-1 border border-stone-800">
                    <Award className="w-3 h-3 text-amber-400" />
                    {artisan.experience}
                  </span>
                </div>

                {/* Name & Title */}
                <h4 className="font-serif text-sm font-bold text-stone-100 group-hover:text-amber-300 transition-colors line-clamp-1">
                  {artisan.name}
                </h4>
                <p className="text-[11px] text-stone-400 font-light line-clamp-1 mt-0.5">
                  {artisan.title || "Master Weaver"}
                </p>
              </div>

              {/* Location footer */}
              <div className="mt-3 pt-2 border-t border-stone-800/60 flex items-center justify-between text-[10px] text-stone-400">
                <span className="flex items-center gap-1 text-stone-400">
                  <MapPin className="w-3 h-3 text-rose-400 shrink-0" />
                  {artisan.location ? artisan.location.split(",")[0] : "Bhadohi"}
                </span>
                <span className="text-amber-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                  Read &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-8 px-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 text-center">
          <p className="text-sm font-serif text-stone-200">Bhadohi Master Weaving Guild</p>
          <p className="text-xs text-stone-400 font-light mt-1.5 max-w-sm mx-auto leading-relaxed">
            Individual weaver biographies and studio documentation are undergoing verified guild consent review.
          </p>
          <Link
            href="/journey"
            onClick={onClose}
            className="inline-flex items-center gap-1 mt-3 text-xs text-amber-400 hover:text-amber-300 font-medium underline"
          >
            <span>Explore Our Atelier Story</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Footer Note */}
      <div className="mt-4 pt-3 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400 font-light">
        <span className="flex items-center gap-1.5 text-stone-300">
          <HeartHandshake className="w-4 h-4 text-emerald-400" />
          Fair Trade &amp; Sustainable Artisan Community
        </span>
        <span className="flex items-center gap-1 text-stone-400">
          <Users className="w-3.5 h-3.5 text-amber-400" /> 100+ Master Craftsmen
        </span>
      </div>
    </div>
  );
}
