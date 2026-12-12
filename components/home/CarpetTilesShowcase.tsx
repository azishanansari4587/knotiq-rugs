"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useLocale } from "@/lib/i18n/context";

interface TileProduct {
  id: string;
  name: string;
  slug: string;
  image: string | null;
}

export default function CarpetTilesShowcase({ products }: { products: TileProduct[] }) {
  const isAr = useLocale() === "ar";

  // No products yet: skip the section instead of linking to an empty page
  if (products.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 bg-surface border-b border-line">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 grid gap-10 lg:grid-cols-[1fr_2fr] items-center">
        <div className="max-w-md">
          <span className="text-eyebrow text-ink-muted block mb-2">
            {isAr ? "أرضيات عملية" : "Modular flooring"}
          </span>
          <h2 className="text-display-2 font-serif text-ink leading-tight">
            {isAr ? "بلاط السجاد" : "Carpet Tiles"}
          </h2>
          <p className="text-body text-ink-muted mt-2">
            {isAr
              ? "وحدات سهلة التركيب والاستبدال للمنازل والمكاتب والفنادق."
              : "Easy to install, mix and replace tile by tile, for homes, offices and hospitality."}
          </p>
          <Link
            href="/carpet-tiles"
            className="mt-6 inline-flex items-center justify-center gap-2 h-12 px-7 bg-stone-900 hover:bg-stone-700 text-white font-medium text-xs uppercase tracking-wider rounded-xs transition-colors"
          >
            <span>{isAr ? "تسوق بلاط السجاد" : "Shop carpet tiles"}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {products.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              className="group block rounded-xs overflow-hidden border border-line bg-bg"
            >
              <div className="relative aspect-square bg-stone-200 overflow-hidden">
                {p.image && (
                  <Image
                    src={getOptimizedImageUrl(p.image, { width: 400, quality: 80 })}
                    alt={p.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 50vw, 20vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <h3 className="p-3 text-sm font-serif text-ink leading-snug line-clamp-2">{p.name}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
