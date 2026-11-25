/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useRef, useState } from "react";
import { Link } from "@/lib/i18n/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, Eye } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useTranslations } from "@/lib/i18n/context";

const QuickViewModal = dynamic(
    () => import("../shop/QuickViewModal").then((mod) => mod.QuickViewModal),
    { ssr: false }
);

interface Product {
    id: string;
    name: string;
    slug: string;
    basePrice: number;
    images: { url: string; isMain: boolean }[] | { url: string }[];
    category?: { name: string } | null;
    shortDesc?: string | null;
    variants?: any[]; // QuickView modal needs this usually
    specs?: any[];   // QuickView modal needs this usually
}

interface FeaturedProductsProps {
    products: Product[];
    isPriceVisible: boolean;
}

function getProductSpecSummary(product: Product): string {
    const tech = product.specs?.find((s: any) => /construction|technique|weave/i.test(s.name))?.value
        || product.category?.name?.replace(/ Rugs?$/i, "")
        || "Handcrafted";
    const mat = product.specs?.find((s: any) => /material/i.test(s.name))?.value || "New Zealand Wool";
    return `${tech} · ${mat}`;
}

export default function FeaturedProducts({ products, isPriceVisible }: FeaturedProductsProps) {
    const tHome = useTranslations("home");
    const scrollRef = useRef<HTMLDivElement>(null);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const scroll = (direction: "left" | "right") => {
        if (scrollRef.current) {
            const scrollAmount = 420;
            scrollRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            });
        }
    };

    const handleQuickView = (e: React.MouseEvent, product: Product) => {
        e.preventDefault(); 
        e.stopPropagation();
        setSelectedProduct(product);
    };

    if (!products || products.length === 0) return null;

    return (
        <section className="py-20 lg:py-24 bg-bg relative border-t border-line overflow-hidden w-full max-w-full">
            <div className="max-w-[1280px] mx-auto px-6 lg:px-12 w-full max-w-full">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
                    <div className="max-w-xl">
                        <span className="text-eyebrow text-ink-muted block mb-2 font-sans">
                            {tHome("featured.eyebrow")}
                        </span>
                       
                        <h2 className="text-display-2 font-serif text-ink font-medium leading-tight">
                            {tHome("featured.title")}
                        </h2>
                        <p className="mt-2.5 text-body text-ink-muted max-w-md">
                            {tHome("featured.subtitle")}
                        </p>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="hidden md:flex gap-3">
                        <button
                            onClick={() => scroll("left")}
                            className="w-11 h-11 rounded-xs border border-line bg-surface flex items-center justify-center transition-colors hover:bg-ink hover:text-white hover:border-ink cursor-pointer"
                            aria-label="Scroll featured collection left"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </button>

                        <button
                            onClick={() => scroll("right")}
                            className="w-11 h-11 rounded-xs border border-line bg-surface flex items-center justify-center transition-colors hover:bg-ink hover:text-white hover:border-ink cursor-pointer"
                            aria-label="Scroll featured collection right"
                        >
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Slider Container with Editorial Split Feature */}
                <div className="relative group/slider w-full max-w-full min-w-0">
                    <div
                        ref={scrollRef}
                        className="flex gap-6 overflow-x-auto scrollbar-hide pb-6 snap-x snap-mandatory w-full max-w-full"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                    >
                        {/* 0. Editorial In Situ Room Feature Tile */}
                        <div className="group relative shrink-0 snap-start w-[85vw] sm:w-[60vw] md:w-87.5 lg:w-96 rounded-xs overflow-hidden bg-surface border border-line flex flex-col justify-between aspect-[4/5]">
                            <div className="relative w-full h-full">
                                <Image
                                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=85&w=1000&auto=format&fit=crop"
                                    alt="Interior Room in Situ featuring Knotiq handcrafted rug"
                                    fill
                                    sizes="(max-width: 640px) 85vw, 384px"
                                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />
                                <div className="absolute inset-0 p-6 sm:p-7 flex flex-col justify-between text-white z-10">
                                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-accent-gold">
                                        Room in Situ &bull; 01
                                    </span>
                                    <div>
                                        <h3 className="font-serif text-2xl font-medium leading-tight mb-2 text-white">
                                            The Modern Pavilion
                                        </h3>
                                        <p className="text-xs text-stone-200 leading-relaxed font-light mb-4 line-clamp-3">
                                            Custom hand-knotted New Zealand wool tailored to architectural dimensions, bringing grounded warmth to expansive living spaces.
                                        </p>
                                        <Link
                                            href="/rugs"
                                            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-white hover:text-stone-300 border-b border-white/60 pb-1"
                                        >
                                            <span>Explore all masterpieces</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Product Cards */}
                        {products.map((product) => {
                             const rawUrl = product.images?.find((img: any) => img.isMain)?.url || product.images?.[0]?.url;
                             const mainImage = getOptimizedImageUrl(rawUrl, { width: 800 });

                             return (
                                <div
                                    key={product.id}
                                    className="group relative shrink-0 snap-start w-[80vw] sm:w-[50vw] md:w-80 lg:w-87.5 cursor-pointer rounded-xs overflow-hidden border border-line bg-surface flex flex-col justify-between"
                                >
                                    {/* 1. Image Area with Title & Specs Overlay */}
                                    <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
                                        <Link
                                            href={`/product/${product.slug}`}
                                            aria-hidden="true"
                                            tabIndex={-1}
                                            className="block absolute inset-0"
                                        >
                                            <Image
                                                src={mainImage}
                                                alt={product.name}
                                                fill
                                                loading="lazy"
                                                sizes="(max-width: 640px) 80vw, (max-width: 768px) 50vw, 350px"
                                                quality={80}
                                                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                                            />

                                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-70 group-hover:opacity-80 transition-opacity duration-300" />
                                            
                                            {product.category && (
                                                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-ink text-[10px] font-medium px-2 py-0.5 rounded-xs uppercase tracking-wider shadow-xs">
                                                    {product.category.name.replace(/ Rugs?$/i, "")}
                                                </div>
                                            )}
                                        </Link>

                                        {/* Title & Spec inside Image overlay */}
                                        <div className="absolute bottom-0 left-0 right-0 p-5 text-white z-10 pointer-events-none">
                                            <Link
                                                href={`/product/${product.slug}`}
                                                className="pointer-events-auto block"
                                            >
                                                <h3 className="text-lg md:text-xl font-serif font-medium mb-1 tracking-wide line-clamp-1 hover:text-stone-200 transition-colors">
                                                    {product.name}
                                                </h3>
                                            </Link>
                                            
                                            {/* 1-Line Clean Spec */}
                                            <p className="text-stone-200 text-xs line-clamp-1 font-normal">
                                                {getProductSpecSummary(product)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* 2. Action Bar on Bottom Strip (Dark High-Contrast Text on Cream Surface) */}
                                    <div className="flex-1 min-h-[46px] flex items-center justify-between px-5 py-3 border-t border-line bg-surface pointer-events-auto gap-3">
                                        <button 
                                            type="button"
                                            onClick={(e) => handleQuickView(e, product)} 
                                            aria-label={`Quick view ${product.name}`}
                                            className="flex items-center gap-1.5 text-stone-700 hover:text-stone-950 transition-colors cursor-pointer text-[11px] font-semibold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-900 rounded-xs"
                                        >
                                            <Eye className="w-3.5 h-3.5 text-stone-700" />
                                            <span>Quick View</span>
                                        </button>

                                        <Link
                                            href={`/product/${product.slug}`}
                                            aria-label={`View details for ${product.name}`}
                                            className="flex items-center gap-1 text-[11px] font-semibold tracking-wider uppercase text-stone-900 hover:text-stone-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-900 rounded-xs"
                                        >
                                            <span>View Rug</span>
                                            <ArrowRight className="w-3.5 h-3.5 text-stone-900" />
                                        </Link>
                                    </div>
                                </div>
                             );
                        })}
                    </div>
                </div>

                {/* Touch Cue (Hidden on desktop pointer devices) */}
                <div className="flex md:hidden justify-center mt-3 text-ink-muted text-xs">
                    <span>Swipe to discover &rarr;</span>
                </div>
            </div>

            {/* QuickView Modal */}
            {selectedProduct && (
                <QuickViewModal
                    isOpen={!!selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    product={selectedProduct}
                    isPriceVisible={isPriceVisible}
                />
            )}
        </section>
    );
}