/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, Star, Eye } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";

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
    if (product.shortDesc) return product.shortDesc;
    const tech = product.specs?.find((s: any) => /construction|technique|weave/i.test(s.name))?.value
        || product.category?.name?.replace(/ Rugs?$/i, "")
        || "Handcrafted Rug";
    const mat = product.specs?.find((s: any) => /material/i.test(s.name))?.value || "Premium Natural Fibres";
    const pile = product.specs?.find((s: any) => /pile\s*height|thickness/i.test(s.name))?.value;
    const size = product.variants?.[0]?.size;
    
    const parts = [tech, mat];
    if (pile) parts.push(`Pile: ${pile}`);
    if (size) parts.push(`Size: ${size}`);
    return parts.join(" · ");
}

export default function FeaturedProducts({ products, isPriceVisible }: FeaturedProductsProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    // 👇 FIX 1: State ab product object hold karega, boolean nahi
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const scroll = (direction: "left" | "right") => {
        if (scrollRef.current) {
            const scrollAmount = 400;
            scrollRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            });
        }
    };

    const handleQuickView = (e: React.MouseEvent, product: Product) => {
        e.preventDefault(); 
        e.stopPropagation(); // Link click hone se rokega
        setSelectedProduct(product);
    };

    if (!products || products.length === 0) return null;

    return (
        <section className="py-20 bg-white relative">
            <div className="max-w-350 mx-auto px-6 lg:px-12">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
                    <div className="max-w-xl">
                        <div className="flex items-center gap-2 mb-2">
                             <Star className="w-4 h-4 text-amber-500 fill-current" />
                             <span className="text-amber-700 text-xs font-bold tracking-[0.2em] uppercase">
                                Handpicked For You
                            </span>
                        </div>
                       
                        <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
                            Featured Masterpieces
                        </h2>
                        <p className="mt-3 text-stone-600 font-light max-w-md">
                            Our most loved and exclusive designs, curated to transform your living space.
                        </p>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="hidden md:flex gap-4">
                        <button
                            onClick={() => scroll("left")}
                            className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl cursor-pointer"
                            aria-label="Scroll left"
                        >
                            <ArrowLeft className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:-translate-x-1" />
                        </button>

                        <button
                            onClick={() => scroll("right")}
                            className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl cursor-pointer"
                            aria-label="Scroll right"
                        >
                            <ArrowRight className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:translate-x-1" />
                        </button>
                    </div>
                </div>

                {/* Slider Container */}
                <div className="relative group/slider">
                    <div
                        ref={scrollRef}
                        className="flex gap-6 overflow-x-auto scrollbar-hide pb-10 snap-x snap-mandatory"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                    >
                        {products.map((product) => {
                             // Image Logic
                             const rawUrl = product.images?.find((img: any) => img.isMain)?.url || product.images?.[0]?.url;
                             const mainImage = getOptimizedImageUrl(rawUrl, { width: 800 });

                             return (
                                <div
                                    key={product.id}
                                    className="group relative shrink-0 snap-start w-[70vw] sm:w-[45vw] md:w-87.5 lg:w-100 cursor-pointer"
                                >
                                    {/* 1. Image Area (Aria hidden to prevent duplicate link) */}
                                    <Link
                                        href={`/product/${product.slug}`}
                                        aria-hidden="true"
                                        tabIndex={-1}
                                        className="block relative aspect-3/4 overflow-hidden rounded-lg bg-stone-200"
                                    >
                                        <Image
                                            src={mainImage}
                                            alt=""
                                            fill
                                            loading="lazy"
                                            sizes="(max-width: 640px) 70vw, (max-width: 768px) 45vw, (max-width: 1024px) 350px, 400px"
                                            quality={75}
                                            className="object-cover transition-transform duration-1000 group-hover:scale-110"
                                        />

                                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent opacity-70 group-hover:opacity-85 transition-opacity duration-500" />
                                        <div className="absolute inset-4 border border-white/20 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity duration-700 scale-95 group-hover:scale-100 pointer-events-none" />
                                        
                                        {product.category && (
                                            <div className="absolute top-3 left-3 md:top-4 md:left-4 bg-white/90 backdrop-blur text-stone-900 text-[9px] md:text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-widest shadow-xs">
                                                {product.category.name}
                                            </div>
                                        )}
                                    </Link>

                                    {/* 2. Text Content & Actions */}
                                    <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 text-white translate-y-0 transition-transform duration-500 pointer-events-none">
                                        {/* Title Link */}
                                        <Link
                                            href={`/product/${product.slug}`}
                                            className="pointer-events-auto block"
                                        >
                                            <h3 className="text-lg md:text-2xl font-serif font-medium mb-1 tracking-wide line-clamp-1 hover:text-amber-200 transition-colors">
                                                {product.name}
                                            </h3>
                                        </Link>
                                        
                                        <p className="text-stone-200 text-xs md:text-sm line-clamp-1 mb-2 opacity-95 font-light tracking-wide">
                                            {getProductSpecSummary(product)}
                                        </p>

                                        {/* ACTION BAR (Always visible on mobile, hover-animated on desktop) */}
                                        <div className="flex items-center justify-between border-t border-white/20 pt-3 md:pt-4 md:opacity-0 md:group-hover:opacity-100 transition-all duration-500 transform md:translate-y-4 md:group-hover:translate-y-0 pointer-events-auto gap-3">
                                            
                                            <button 
                                                onClick={(e) => handleQuickView(e, product)} 
                                                aria-label={`Quick view ${product.name}`}
                                                className="min-h-11 min-w-11 flex items-center gap-1.5 text-white hover:text-amber-200 transition-colors group/btn py-2 pr-3 cursor-pointer"
                                            >
                                                <Eye className="w-4 h-4" />
                                                <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest border-b border-transparent group-hover/btn:border-amber-200 pb-0.5">
                                                    Quick View
                                                </span>
                                            </button>

                                            <Link
                                                href={`/product/${product.slug}`}
                                                aria-label={`Shop Now - ${product.name}`}
                                                className="min-h-11 min-w-11 flex items-center gap-1.5 py-2 pl-3 cursor-pointer"
                                            >
                                                <span className="text-[10px] md:text-[11px] font-bold tracking-[0.2em] uppercase text-amber-200">
                                                    Shop Now
                                                </span>
                                                <ArrowRight className="w-4 h-4 text-amber-200" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                             );
                        })}
                    </div>
                </div>

                <div className="flex md:hidden justify-center mt-4 text-stone-600 text-sm animate-pulse motion-reduce:animate-none">
                    <span>Swipe to discover &rarr;</span>
                </div>
            </div>

            {/* 👇 FIX 4: MODAL RENDERED OUTSIDE LOOP */}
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