/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { ChevronDown, SlidersHorizontal, Loader2, X } from "lucide-react";
import FilterSidebar from "@/components/FilterSidebar";
import ProductCard from "@/components/ProductCard";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetTitle,
    SheetHeader,
    SheetClose,
} from "@/components/ui/sheet";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface RugsClientProps {
    initialProducts: any[];
    initialTotal: number;
    isPriceVisible: boolean;
}

const rugTabs = [
    { label: "Area Rugs", slug: "area-rugs" },
    { label: "Runners", slug: "runners" },
    { label: "Accent Rugs", slug: "accent-rugs" },
    { label: "Bathroom Rugs", slug: "bathroom-rugs" },
    { label: "Door Mats", slug: "door-mats" },
    { label: "All Rugs", slug: "all-rugs" },
];

export default function RugsClient({ initialProducts, initialTotal, isPriceVisible }: RugsClientProps) {
    const [products] = useState(initialProducts);
    const [activeTab, setActiveTab] = useState("Area Rugs");
    const [visibleCount, setVisibleCount] = useState(initialProducts.length);
    const [totalProducts] = useState(initialTotal);
    const [loading, setLoading] = useState(false);
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    const handleLoadMore = () => {
        setLoading(true);
        setTimeout(() => {
            setVisibleCount((prev) => prev + 6);
            setLoading(false);
        }, 600);
    };

    const filteredProducts = products.filter((product) => {
        if (activeTab === "All Rugs" || activeTab === "Area Rugs") return true;
        const nameLower = (product.name || "").toLowerCase();
        const descLower = (product.description || "").toLowerCase();
        const catLower = (product.category?.name || "").toLowerCase();

        if (activeTab === "Runners") {
            return (
                nameLower.includes("runner") ||
                descLower.includes("runner") ||
                catLower.includes("runner") ||
                product.variants?.some((v: any) =>
                    v.size?.toLowerCase().includes("runner") ||
                    v.size?.includes("2'-6\"") ||
                    v.size?.includes("2'6\"")
                )
            );
        }
        if (activeTab === "Accent Rugs") {
            return (
                nameLower.includes("accent") ||
                descLower.includes("accent") ||
                product.variants?.some((v: any) =>
                    v.size?.includes("2'x3'") ||
                    v.size?.includes("3'x5'")
                )
            );
        }
        if (activeTab === "Bathroom Rugs") {
            return nameLower.includes("bath") || descLower.includes("bath");
        }
        if (activeTab === "Door Mats") {
            return nameLower.includes("door") || descLower.includes("mat");
        }
        return true;
    });

    const displayProducts = filteredProducts.length > 0 ? filteredProducts : products;
    const currentTotal = filteredProducts.length > 0 ? filteredProducts.length : totalProducts;
    const visibleProducts = displayProducts.slice(0, visibleCount);

    return (
        <div className="bg-white min-h-screen pt-24 md:pt-28">

            {/* ✅ 1. HERO SECTION */}
            <section className="relative bg-stone-900 py-12 md:py-16 px-6 text-center">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-40" />
                    <div className="absolute inset-0 bg-linear-to-t from-stone-900 via-stone-900/60 to-transparent" />
                </div>

                <div className="relative z-10 max-w-2xl mx-auto">
                    <h1 className="text-3xl md:text-5xl font-serif font-medium text-white mb-2 md:mb-4">
                        Shop Rugs
                    </h1>
                    <p className="text-stone-200 text-xs md:text-base font-light tracking-wide">
                        Discover our curated collection of timeless hand-knotted masterpieces.
                    </p>
                </div>
            </section>

            {/* ✅ Category Tabs Navigation Ribbon (Matching screenshot) */}
            <div className="border-b border-stone-200 bg-white relative z-10">
                <div className="w-full px-4 sm:px-6 lg:px-12">
                    <nav className="flex items-center justify-start md:justify-center gap-7 sm:gap-9 md:gap-11 lg:gap-14 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-3.5 md:py-4">
                        {rugTabs.map((tab) => {
                            const isActive = activeTab === tab.label;
                            return (
                                <button
                                    key={tab.label}
                                    type="button"
                                    onClick={() => {
                                        setActiveTab(tab.label);
                                        setVisibleCount(12);
                                    }}
                                    className={cn(
                                        "text-sm sm:text-base tracking-wide whitespace-nowrap transition-all duration-200 pb-1.5 border-b-2 cursor-pointer font-normal",
                                        isActive
                                            ? "text-stone-950 font-medium border-stone-950"
                                            : "text-stone-500 hover:text-stone-900 border-transparent hover:border-stone-300"
                                    )}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            </div>

            {/* ✅ MAIN LAYOUT */}
            <div className="flex flex-col md:flex-row w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 md:py-10 gap-6 lg:gap-8">

                {/* ✅ 2. SIDEBAR (Desktop) */}
                <div className="hidden md:block md:w-1/4 lg:w-1/5 shrink-0">
                    <div className="sticky top-32 h-[calc(100vh-9rem)] overflow-hidden">
                        <FilterSidebar />
                    </div>
                </div>

                {/* ✅ CONTENT AREA */}
                <div className="w-full md:w-3/4 lg:w-4/5">

                    {/* ✅ 3. TOP BAR (Results, Mobile Filter Trigger & Sort) */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-6 pb-4 border-b border-stone-200 gap-3">

                        <div className="flex items-center justify-between">
                            <p className="text-stone-500 text-xs sm:text-sm font-medium">
                                Showing <span className="text-stone-900 font-bold">{Math.min(visibleCount, currentTotal)}</span> of <span className="text-stone-900 font-bold">{currentTotal}</span>
                            </p>

                            {/* Sort Dropdown Mobile View */}
                            <div className="relative sm:hidden">
                                <select
                                    id="sort-mobile"
                                    className="appearance-none bg-stone-100 border border-stone-200 text-stone-900 text-xs rounded-full px-3 py-1.5 pr-7 font-medium focus:outline-none cursor-pointer"
                                >
                                    <option>Newest</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                    <option>Popularity</option>
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-500 pointer-events-none" />
                            </div>
                        </div>

                        {/* Mobile Filter Sheet Trigger Button */}
                        <div className="flex items-center gap-2 md:hidden">
                            <Sheet open={isMobileFilterOpen} onOpenChange={setIsMobileFilterOpen}>
                                <SheetTrigger asChild>
                                    <button className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-stone-900 bg-stone-100 hover:bg-stone-200 border border-stone-300 py-2.5 rounded-full transition-colors active:scale-98">
                                        <SlidersHorizontal className="w-4 h-4" /> Filters & Specs
                                    </button>
                                </SheetTrigger>
                                <SheetContent side="bottom" className="h-[85vh] p-0 rounded-t-2xl bg-white border-t-0">
                                    <SheetHeader className="p-4 border-b border-stone-200 flex flex-row items-center justify-between">
                                        <SheetTitle className="font-serif text-lg text-stone-900">
                                            Filter Products
                                        </SheetTitle>
                                        <SheetClose asChild>
                                            <button className="p-1 rounded-full text-stone-500 hover:bg-stone-100">
                                                <X className="w-5 h-5" />
                                            </button>
                                        </SheetClose>
                                    </SheetHeader>
                                    <div className="overflow-y-auto h-[calc(85vh-7rem)] p-4">
                                        <FilterSidebar />
                                    </div>
                                    <div className="p-4 border-t border-stone-200 bg-white sticky bottom-0 flex gap-3">
                                        <SheetClose asChild>
                                            <button className="w-full py-3 bg-stone-900 text-white font-bold uppercase text-xs tracking-wider rounded-full shadow-md">
                                                Apply Filters ({totalProducts})
                                            </button>
                                        </SheetClose>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>

                        {/* Sort Dropdown Desktop */}
                        <div className="hidden sm:flex items-center gap-3">
                            <label htmlFor="sort" className="text-xs text-stone-500 uppercase font-medium">Sort by:</label>
                            <div className="relative">
                                <select
                                    id="sort"
                                    className="appearance-none bg-white border border-stone-200 text-stone-900 text-xs font-medium rounded-full px-4 py-2 pr-9 focus:outline-none focus:ring-1 focus:ring-stone-900 cursor-pointer min-w-[150px]"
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

                    {/* ✅ PRODUCT GRID (2-column on mobile like Etsy!) */}
                    {visibleProducts.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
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
                            <p className="text-xs text-stone-400">Try broadening your search or clear filters.</p>
                        </div>
                    )}

                    {/* ✅ 4. LOAD MORE BUTTON */}
                    {visibleCount < totalProducts && (
                        <div className="mt-12 text-center border-t border-stone-200 pt-8">
                            <p className="text-stone-400 text-xs mb-3">
                                Showing {visibleCount} of {totalProducts} products
                            </p>

                            <div className="w-36 h-1 bg-stone-200 mx-auto rounded-full mb-6 overflow-hidden">
                                <div
                                    className="h-full bg-stone-900 transition-all duration-500"
                                    style={{ width: `${(visibleCount / totalProducts) * 100}%` }}
                                />
                            </div>

                            <button
                                onClick={handleLoadMore}
                                disabled={loading}
                                className="inline-flex items-center justify-center px-8 py-2.5 bg-stone-900 text-white font-bold uppercase text-xs tracking-widest hover:bg-stone-800 transition-all duration-300 rounded-full disabled:opacity-50 min-w-[150px] shadow-sm"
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

