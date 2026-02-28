/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import ProductCard from "@/components/ProductCard";
import { Loader2 } from "lucide-react";
import Link from "next/link";

interface ProductGridProps {
    products: any[];
    isPriceVisible: boolean;
    clearFilterUrl: string;
}

const ITEMS_PER_PAGE = 12;

export default function ProductGrid({ products, isPriceVisible, clearFilterUrl }: ProductGridProps) {
    // State: Kitne products abhi dikh rahe hain
    const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
    const [loading, setLoading] = useState(false);

    // Logic: Jab bhi user Filter change kare (products prop change ho), to count wapas 12 par reset karo
    useEffect(() => {
        setVisibleCount(ITEMS_PER_PAGE);
    }, [products]);

    // Button Click Logic
    const handleLoadMore = () => {
        setLoading(true);
        // Thoda fake delay taaki user ko 'Loading' feel aaye (0.5 seconds)
        setTimeout(() => {
            setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
            setLoading(false);
        }, 500);
    };

    // Calculate Slice
    const visibleProducts = products.slice(0, visibleCount);
    const totalProducts = products.length;

    // Progress Bar Calculation
    const progressPercentage = totalProducts > 0 ? Math.min((visibleCount / totalProducts) * 100, 100) : 0;

    return (
        <div className="flex-1">
            {/* Header Stats */}
            <div className="hidden md:flex items-center justify-between mb-8 animate-in fade-in slide-in-from-bottom-2">
                <p className="text-stone-500 text-sm">
                    Showing {visibleProducts.length} of {totalProducts} results
                </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-10">
                {products.length > 0 ? (
                    visibleProducts.map((product) => (
                        <div key={product.id} className="group transition-transform duration-500 hover:-translate-y-2 animate-in fade-in zoom-in-95 duration-500">
                            <ProductCard
                                data={product}
                                isPriceVisible={isPriceVisible}
                            />
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-32 text-center border-2 border-dashed border-stone-200 rounded-2xl bg-white">
                        <p className="text-stone-400 text-lg font-serif italic">
                            No products match your filters.
                        </p>
                        <Link
                            href={clearFilterUrl}
                            className="mt-4 text-stone-900 underline text-sm font-bold inline-block hover:text-amber-600 transition-colors"
                        >
                            Clear Filters
                        </Link>
                    </div>
                )}
            </div>

            {/* ✅ LOAD MORE BUTTON & PAGINATION UI */}
            {products.length > 0 && visibleCount < totalProducts && (
                <div className="mt-16 text-center border-t border-stone-200 pt-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <p className="text-stone-400 text-xs mb-4 uppercase tracking-wider font-medium">
                        You&apos;ve viewed {visibleProducts.length} of {totalProducts} products
                    </p>

                    {/* Progress Bar visual */}
                    <div className="w-48 h-1 bg-stone-200 mx-auto rounded-full mb-8 overflow-hidden">
                        <div
                            className="h-full bg-stone-900 transition-all duration-500 ease-out rounded-full"
                            style={{ width: `${progressPercentage}%` }}
                        />
                    </div>

                    <button
                        onClick={handleLoadMore}
                        disabled={loading}
                        className="inline-flex items-center justify-center px-8 py-3 bg-white border border-stone-200 text-stone-900 font-bold uppercase text-xs tracking-[0.15em] hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all duration-300 rounded-full disabled:opacity-50 disabled:cursor-not-allowed min-w-[180px] shadow-sm hover:shadow-lg"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Loading...
                            </span>
                        ) : (
                            "Load More"
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}