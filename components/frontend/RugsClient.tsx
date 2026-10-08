/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import { ChevronDown, SlidersHorizontal, Loader2, X, RotateCcw } from "lucide-react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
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
import { cn } from "@/lib/utils";
import { filterProducts, parseFiltersFromSearchParams } from "@/lib/product-filters";
import { useHeaderVisible } from "@/hooks/use-header-visible";

interface RugsClientProps {
    initialProducts: any[];
    initialTotal: number;
    isPriceVisible: boolean;
}

const rugTabs = [
    { label: "All Rugs", slug: "all-rugs" },
    { label: "Area Rugs", slug: "area-rugs" },
    { label: "Runners", slug: "runners" },
    { label: "Accent Rugs", slug: "accent-rugs" },
    { label: "Bathroom Rugs", slug: "bathroom-rugs" },
    { label: "Door Mats", slug: "door-mats" },
];

export default function RugsClient({ initialProducts, isPriceVisible }: RugsClientProps) {
    const isHeaderVisible = useHeaderVisible();
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const [activeTab, setActiveTab] = useState("All Rugs");
    const [visibleCount, setVisibleCount] = useState(12);
    const [loading, setLoading] = useState(false);
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    // Current Sort Selection
    const currentSort = searchParams.get("sort") || "newest";

    const handleSortChange = (newSort: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (newSort === "newest") {
            params.delete("sort");
        } else {
            params.set("sort", newSort);
        }
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    };

    // Remove a single filter item
    const removeFilterItem = (key: string, value?: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (!value) {
            params.delete(key);
        } else {
            const current = params.get(key)?.split(",") || [];
            const updated = current.filter((v) => v !== value);
            if (updated.length > 0) params.set(key, updated.join(","));
            else params.delete(key);
        }
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const clearAllFilters = () => {
        const params = new URLSearchParams(searchParams.toString());
        // Remove only filter parameters, preserve tab if needed
        ["color", "size", "material", "construction", "style", "inStock", "isNew", "isFeatured", "q", "search"].forEach((k) =>
            params.delete(k)
        );
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    // Filter computation
    const filteredProducts = useMemo(() => {
        // 1. First parse filters from URL search params
        const filters = parseFiltersFromSearchParams(searchParams);

        // 2. Tab Filter
        let tabFiltered = initialProducts;
        if (activeTab === "Runners") {
            tabFiltered = initialProducts.filter((product) => {
                const nameLower = (product.name || "").toLowerCase();
                const descLower = (product.description || "").toLowerCase();
                const catLower = (product.category?.name || "").toLowerCase();
                return (
                    nameLower.includes("runner") ||
                    descLower.includes("runner") ||
                    catLower.includes("runner") ||
                    product.variants?.some((v: any) =>
                        v.size?.toLowerCase().includes("runner") ||
                        v.size?.includes("2'-6\"") ||
                        v.size?.includes("2'6\"") ||
                        v.size?.includes("2.5x")
                    )
                );
            });
        } else if (activeTab === "Accent Rugs") {
            tabFiltered = initialProducts.filter((product) => {
                const nameLower = (product.name || "").toLowerCase();
                const descLower = (product.description || "").toLowerCase();
                return (
                    nameLower.includes("accent") ||
                    descLower.includes("accent") ||
                    product.variants?.some((v: any) =>
                        v.size?.includes("2'x3'") ||
                        v.size?.includes("3'x5'") ||
                        v.size?.includes("2x3") ||
                        v.size?.includes("18")
                    )
                );
            });
        } else if (activeTab === "Bathroom Rugs") {
            tabFiltered = initialProducts.filter((product) => {
                const nameLower = (product.name || "").toLowerCase();
                const descLower = (product.description || "").toLowerCase();
                return nameLower.includes("bath") || descLower.includes("bath");
            });
        } else if (activeTab === "Door Mats") {
            tabFiltered = initialProducts.filter((product) => {
                const nameLower = (product.name || "").toLowerCase();
                const descLower = (product.description || "").toLowerCase();
                return nameLower.includes("door") || descLower.includes("mat");
            });
        }

        // 3. Apply all active Sidebar filters (Colors, Sizes, Materials, Construction, Styles, Status)
        return filterProducts(tabFiltered, filters);
    }, [initialProducts, searchParams, activeTab]);

    // Active Filter Pills calculation
    const activeFiltersList = useMemo(() => {
        const list: { key: string; label: string; value?: string }[] = [];
        const colors = searchParams.get("color")?.split(",").filter(Boolean) || [];
        colors.forEach((c) => list.push({ key: "color", label: `Color: ${c}`, value: c }));

        const sizes = searchParams.get("size")?.split(",").filter(Boolean) || [];
        sizes.forEach((s) => list.push({ key: "size", label: `Size: ${s}`, value: s }));

        const materials = searchParams.get("material")?.split(",").filter(Boolean) || [];
        materials.forEach((m) => list.push({ key: "material", label: `Material: ${m}`, value: m }));

        const constructions = searchParams.get("construction")?.split(",").filter(Boolean) || [];
        constructions.forEach((c) => list.push({ key: "construction", label: `Construction: ${c}`, value: c }));

        const styles = searchParams.get("style")?.split(",").filter(Boolean) || [];
        styles.forEach((s) => list.push({ key: "style", label: `Style: ${s}`, value: s }));

        if (searchParams.get("inStock") === "true") {
            list.push({ key: "inStock", label: "In Stock Only" });
        }
        if (searchParams.get("isNew") === "true") {
            list.push({ key: "isNew", label: "New Arrivals" });
        }
        if (searchParams.get("isFeatured") === "true") {
            list.push({ key: "isFeatured", label: "Featured" });
        }

        return list;
    }, [searchParams]);

    const handleLoadMore = () => {
        setLoading(true);
        setTimeout(() => {
            setVisibleCount((prev) => prev + 12);
            setLoading(false);
        }, 400);
    };

    const currentTotal = filteredProducts.length;
    const visibleProducts = filteredProducts.slice(0, visibleCount);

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
                        Discover our curated collection of timeless handcrafted luxury rugs.
                    </p>
                </div>
            </section>

            {/* ✅ Category Tabs Navigation Ribbon */}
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
            <div className="flex flex-col lg:flex-row w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 md:py-10 gap-6 lg:gap-8">

                {/* ✅ 2. SIDEBAR (Desktop lg+ only) */}
                <div className="hidden lg:block lg:w-1/5 shrink-0">
                    <div className={cn(
                        "sticky overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition-[top,height] duration-300 ease-in-out",
                        isHeaderVisible ? "top-24 h-[calc(100vh-7rem)]" : "top-4 h-[calc(100vh-2rem)]"
                    )}>
                        <FilterSidebar className="border-r-0" />
                    </div>
                </div>

                {/* ✅ CONTENT AREA */}
                <div className="w-full lg:w-4/5">

                    {/* ✅ 3. TOP BAR (Results, Mobile/Tablet Filter Trigger & Sort) */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-4 pb-4 border-b border-stone-200 gap-3">

                        <div className="flex items-center justify-between">
                            <p className="text-stone-500 text-xs sm:text-sm font-medium">
                                Showing <span className="text-stone-900 font-bold">{Math.min(visibleCount, currentTotal)}</span> of{" "}
                                <span className="text-stone-900 font-bold">{currentTotal}</span> rugs
                            </p>

                            {/* Sort Dropdown Mobile / Tablet View */}
                            <div className="relative lg:hidden">
                                <select
                                    id="sort-mobile"
                                    value={currentSort}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="appearance-none bg-stone-100 border border-stone-200 text-stone-900 text-xs rounded-full px-3 py-1.5 pr-7 font-medium focus:outline-none cursor-pointer"
                                >
                                    <option value="newest">Newest Arrivals</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                    <option value="popularity">Best Sellers</option>
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-500 pointer-events-none" />
                            </div>
                        </div>

                        {/* Mobile / Tablet Filter Sheet Trigger Button */}
                        <div className="flex items-center gap-2 lg:hidden">
                            <Sheet open={isMobileFilterOpen} onOpenChange={setIsMobileFilterOpen}>
                                <SheetTrigger asChild>
                                    <button className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-stone-900 bg-stone-100 hover:bg-stone-200 border border-stone-300 py-2.5 rounded-full transition-colors active:scale-98">
                                        <SlidersHorizontal className="w-4 h-4" /> Filters & Specs
                                        {activeFiltersList.length > 0 && (
                                            <span className="ml-1 bg-stone-900 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]">
                                                {activeFiltersList.length}
                                            </span>
                                        )}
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
                                                Apply Filters ({currentTotal})
                                            </button>
                                        </SheetClose>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>

                        {/* Sort Dropdown Desktop */}
                        <div className="hidden lg:flex items-center gap-3">
                            <label htmlFor="sort" className="text-xs text-stone-500 uppercase font-medium">Sort by:</label>
                            <div className="relative">
                                <select
                                    id="sort"
                                    value={currentSort}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="appearance-none bg-white border border-stone-200 text-stone-900 text-xs font-medium rounded-full px-4 py-2 pr-9 focus:outline-none focus:ring-1 focus:ring-stone-900 cursor-pointer min-w-[160px]"
                                >
                                    <option value="newest">Newest Arrivals</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                    <option value="popularity">Best Sellers</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* ✅ Active Filter Badges / Chips */}
                    {activeFiltersList.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 mb-6 animate-in fade-in duration-200">
                            <span className="text-xs text-stone-400 font-medium mr-1">Active filters:</span>
                            {activeFiltersList.map((item, idx) => (
                                <button
                                    key={`${item.key}-${item.value || idx}`}
                                    onClick={() => removeFilterItem(item.key, item.value)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors border border-stone-200"
                                >
                                    <span>{item.label}</span>
                                    <X className="w-3 h-3 text-stone-500" />
                                </button>
                            ))}
                            <button
                                onClick={clearAllFilters}
                                className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium underline ml-2 transition-colors cursor-pointer"
                            >
                                <RotateCcw className="w-3 h-3" /> Clear All
                            </button>
                        </div>
                    )}

                    {/* ✅ PRODUCT GRID */}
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
                        <div className="text-center py-24 px-4 border-2 border-dashed border-stone-200 rounded-2xl bg-stone-50/50">
                            <h3 className="text-lg md:text-xl font-serif font-medium text-stone-900 mb-2">
                                No rugs match your selected filters
                            </h3>
                            <p className="text-xs md:text-sm text-stone-500 max-w-md mx-auto mb-6">
                                Try changing your color, size, material or style selection to see more handcrafted pieces.
                            </p>
                            <button
                                onClick={clearAllFilters}
                                className="inline-flex items-center gap-2 px-6 py-2.5 bg-stone-900 text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-stone-800 transition-colors"
                            >
                                <RotateCcw className="w-3.5 h-3.5" /> Clear All Filters
                            </button>
                        </div>
                    )}

                    {/* ✅ 4. LOAD MORE BUTTON */}
                    {visibleCount < currentTotal && (
                        <div className="mt-12 text-center border-t border-stone-200 pt-8">
                            <p className="text-stone-400 text-xs mb-3">
                                Showing {visibleProducts.length} of {currentTotal} products
                            </p>

                            <div className="w-36 h-1 bg-stone-200 mx-auto rounded-full mb-6 overflow-hidden">
                                <div
                                    className="h-full bg-stone-900 transition-all duration-500"
                                    style={{ width: `${(visibleProducts.length / currentTotal) * 100}%` }}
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

