/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Star, Eye } from "lucide-react";
import { QuickViewModal } from "../shop/QuickViewModal";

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
                        <div className="flex items-center gap-2 mb-2 animate-in fade-in slide-in-from-bottom-2">
                             <Star className="w-4 h-4 text-amber-500 fill-current" />
                             <span className="text-amber-600 text-xs font-bold tracking-[0.2em] uppercase">
                                Handpicked For You
                            </span>
                        </div>
                       
                        <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight">
                            Featured Masterpieces
                        </h2>
                        <p className="mt-3 text-stone-500 font-light max-w-md">
                            Our most loved and exclusive designs, curated to transform your living space.
                        </p>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="hidden md:flex gap-4">
                        <button
                            onClick={() => scroll("left")}
                            className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl"
                            aria-label="Scroll left"
                        >
                            <ArrowLeft className="w-5 h-5 text-stone-900 transition-all duration-500 group-hover:text-white group-hover:-translate-x-1" />
                        </button>

                        <button
                            onClick={() => scroll("right")}
                            className="group relative w-14 h-14 rounded-full border border-stone-300 bg-transparent flex items-center justify-center transition-all duration-500 hover:bg-stone-900 hover:border-stone-900 hover:shadow-xl"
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
                             const mainImage = product.images?.find((img: any) => img.isMain)?.url || product.images?.[0]?.url || '/placeholder.jpg';

                             return (
                                // 👇 FIX 2: Main Wrapper ab DIV hai, Link nahi.
                                <div
                                    key={product.id}
                                    className="group relative shrink-0 snap-start w-[85vw] sm:w-[45vw] md:w-87.5 lg:w-100 cursor-pointer"
                                >
                                    {/* 1. Image Area (Link works here) */}
                                    <Link href={`/product/${product.slug}`} className="block relative aspect-3/4 overflow-hidden rounded-lg bg-stone-200">
                                        <Image
                                            src={mainImage}
                                            alt={product.name}
                                            fill
                                            sizes="(max-width: 768px) 85vw, (max-width: 1200px) 40vw, 33vw"
                                            className="object-cover transition-transform duration-1000 group-hover:scale-110"
                                        />

                                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                                        <div className="absolute inset-4 border border-white/20 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity duration-700 scale-95 group-hover:scale-100 pointer-events-none" />
                                        
                                        {product.category && (
                                            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur text-stone-900 text-[10px] font-bold px-3 py-1 rounded-sm uppercase tracking-widest shadow-sm">
                                                {product.category.name}
                                            </div>
                                        )}
                                    </Link>

                                    {/* 2. Text Content & Actions */}
                                    <div className="absolute bottom-0 left-0 right-0 p-8 text-white translate-y-2 group-hover:translate-y-0 transition-transform duration-500 pointer-events-none">
                                        {/* Title Link (Pointer events enabled for text) */}
                                        <Link href={`/product/${product.slug}`} className="pointer-events-auto block">
                                            <h3 className="text-2xl font-serif font-medium mb-1 tracking-wide line-clamp-1 hover:text-amber-200 transition-colors">
                                                {product.name}
                                            </h3>
                                        </Link>
                                        
                                        <p className="text-stone-300 text-sm line-clamp-1 mb-2 opacity-90 font-light">
                                            {product.shortDesc || "Hand-knotted luxury rug."}
                                        </p>

                                        {/* ACTION BAR */}
                                        <div className="flex items-center justify-between border-t border-white/20 pt-4 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0 pointer-events-auto">
                                            
                                            {/* 👇 FIX 3: BUTTON IS OUTSIDE LINK TAG */}
                                            <button 
                                                onClick={(e) => handleQuickView(e, product)} 
                                                className="flex items-center gap-2 text-white hover:text-amber-200 transition-colors group/btn"
                                            >
                                                <Eye className="w-4 h-4" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest border-b border-transparent group-hover/btn:border-amber-200 pb-0.5">
                                                    Quick View
                                                </span>
                                            </button>

                                            <Link href={`/product/${product.slug}`} className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-amber-200">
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

                <div className="flex md:hidden justify-center mt-4 text-stone-400 text-sm animate-pulse">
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