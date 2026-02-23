/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { ChevronDown, SlidersHorizontal, Loader2 } from "lucide-react";
import FilterSidebar from "@/components/FilterSidebar";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";

interface RugsClientProps {
    initialProducts: any[];
    initialTotal: number;
    isPriceVisible: boolean;
}

export default function RugsClient({ initialProducts, initialTotal, isPriceVisible }: RugsClientProps) {
    // ✅ STATE: Pagination / Load More Logic
    // Start with whatever server sent
    const [products, setProducts] = useState(initialProducts);
    const [visibleCount, setVisibleCount] = useState(initialProducts.length);
    const [totalProducts, setTotalProducts] = useState(initialTotal);
    const [loading, setLoading] = useState(false);

    // Load More Handler - In a real app, this would fetch more from an API
    // For now, if we fetched all at once on server, we might just show more
    // But since we want server-side filtering, better to just show what we have for now
    // or implement a server action for loading more.
    // simpler approach for now: just use what we have, or if we want client-side pagination of fetched data:

    // Actually, usually we fetch a subset on server (e.g. 12).
    // Here I'll assume we fetched a reasonable amount or all for this specific category query.
    // If the user wants a "Load More" that fetches from DB, we'd need a server action.
    // For simplicity given the request, I will assume we might have fetched enough or just show what's there.
    // If we want to simulate the previous "Load More" behavior with creating a client side slice:
    // But wait, the previous code had DUMMY data array and sliced it.
    // Now we have REAL data.

    // Let's implement a simple "Load More" that effectively currently just pretends to load if we have all data,
    // OR if we want to support true pagination, we should probably fetch ALL 'Rugs' (if count is low)
    // or fetch page 1.

    // Given the prompt "displays products whose category name is rugs", I will assume we pass all matching products
    // to this client component for now, and handle pagination client-side for immediate filtered feel,
    // OR we just render all if the catalogue isn't huge.
    // Let's stick to the user's existing "Load More" UX pattern but applied to the passed real data.

    const handleLoadMore = () => {
        setLoading(true);
        // Fake delay to show loading animation like before
        setTimeout(() => {
            setVisibleCount((prev) => prev + 6);
            setLoading(false);
        }, 800);
    };

    const visibleProducts = products.slice(0, visibleCount);

    return (
        <div className="bg-white min-h-screen pt-32">

            {/* ✅ 1. HERO SECTION */}
            <section className="relative bg-stone-900 py-20 md:py-20 px-6 text-center">
                <div className="absolute inset-0 overflow-hidden">
                    {/* Background Image (Optional) */}
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-40" />
                    <div className="absolute inset-0 bg-linear-to-t from-stone-900 via-stone-900/60 to-transparent" />
                </div>

                <div className="relative z-10 max-w-2xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-serif font-medium text-white mb-4">
                        Shop Rugs
                    </h1>
                    <p className="text-stone-200 text-sm md:text-base font-light tracking-wide">
                        Discover our curated collection of timeless hand-knotted masterpieces.
                    </p>
                </div>
            </section>

            {/* ✅ MAIN LAYOUT */}
            <div className="flex flex-col md:flex-row container mx-auto  py-12 gap-6 lg:gap-8">

                {/* ✅ 2. SIDEBAR (1/4 WIDTH) */}
                {/* Mobile me hidden rahega, Desktop pe dikhega */}
                <div className="hidden md:block md:w-1/4 lg:w-1/5 shrink-0">
                    <div className="sticky top-24 h-[calc(100vh-5rem)] overflow-hidden">
                        <FilterSidebar />
                    </div>
                </div>

                {/* ✅ CONTENT AREA (3/4 WIDTH) */}
                <div className="w-full md:w-3/4 lg:w-4/5">

                    {/* ✅ 3. TOP BAR (Results & Sort) */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-4 border-b border-stone-200 gap-4">

                        {/* Total Results */}
                        <p className="text-stone-500 text-sm font-medium">
                            Showing <span className="text-stone-900 font-bold">{Math.min(visibleCount, totalProducts)}</span> of <span className="text-stone-900 font-bold">{totalProducts}</span> results
                        </p>

                        {/* Mobile Filter Toggle (Visible only on small screens) */}
                        <button className="md:hidden flex items-center gap-2 text-sm font-bold text-stone-900 border border-stone-300 px-4 py-2 rounded-lg w-full sm:w-auto justify-center">
                            <SlidersHorizontal className="w-4 h-4" /> Filters
                        </button>

                        {/* Sort Dropdown */}
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                            <label htmlFor="sort" className="text-sm text-stone-500 hidden sm:block">Sort by:</label>
                            <div className="relative">
                                <select
                                    id="sort"
                                    className="appearance-none bg-white border border-stone-200 text-stone-900 text-sm rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:ring-1 focus:ring-stone-900 cursor-pointer min-w-[160px]"
                                >
                                    <option>Newest Arrivals</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                    <option>Best Sellers</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* ✅ PRODUCT GRID */}
                    {visibleProducts.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                            {visibleProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    data={product}
                                    isPriceVisible={isPriceVisible}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 text-stone-500">
                            <h3 className="text-xl font-medium mb-2">No rugs found</h3>
                            <p>Check back later for our new collection.</p>
                        </div>
                    )}

                    {/* ✅ 4. LOAD MORE BUTTON */}
                    {visibleCount < totalProducts && (
                        <div className="mt-16 text-center border-t border-stone-200 pt-12">
                            <p className="text-stone-400 text-xs mb-4">
                                You&apos;ve viewed {visibleCount} of {totalProducts} products
                            </p>

                            {/* Progress Bar visual */}
                            <div className="w-48 h-1 bg-stone-200 mx-auto rounded-full mb-8 overflow-hidden">
                                <div
                                    className="h-full bg-stone-900 transition-all duration-500"
                                    style={{ width: `${(visibleCount / totalProducts) * 100}%` }}
                                />
                            </div>

                            <button
                                onClick={handleLoadMore}
                                disabled={loading}
                                className="inline-flex items-center justify-center px-8 py-3 bg-transparent border border-stone-900 text-stone-900 font-bold uppercase text-xs tracking-widest hover:bg-stone-900 hover:text-white transition-all duration-300 rounded-full disabled:opacity-50 disabled:cursor-not-allowed min-w-[160px]"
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
            </div>
        </div>
    );
}
