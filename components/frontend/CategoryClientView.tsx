/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import FilterSidebar from "@/components/FilterSidebar";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetTitle,
    SheetHeader,
    SheetClose,
} from "@/components/ui/sheet";
import { SlidersHorizontal, ChevronDown, X, RotateCcw } from "lucide-react";
import ProductGrid from "@/components/frontend/ProductGrid";
import { cn } from "@/lib/utils";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { filterProducts, parseFiltersFromSearchParams } from "@/lib/product-filters";
import { useHeaderVisible } from "@/hooks/use-header-visible";

interface CategoryClientViewProps {
    products: any[];
    isPriceVisible: boolean;
    clearFilterUrl: string;
    isRugCategory: boolean;
}

const rugTabs = [
    { label: "All Rugs", slug: "all-rugs" },
    { label: "Hand-Knotted", slug: "hand-knotted" },
    { label: "Hand-Tufted", slug: "hand-tufted" },
    { label: "Hand-Loom", slug: "hand-loom" },
    { label: "Flat-Weave", slug: "flat-weave" },
    { label: "Hand-Hooked", slug: "hand-hooked" },
    { label: "Runners", slug: "runners" },
];

export default function CategoryClientView({
    products,
    isPriceVisible,
    clearFilterUrl,
    isRugCategory,
}: CategoryClientViewProps) {
    const isHeaderVisible = useHeaderVisible();
    const [activeTab, setActiveTab] = useState("All Rugs");
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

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

    // Active filters list for display badges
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
        ["color", "size", "material", "construction", "style", "inStock", "isNew", "isFeatured", "q", "search"].forEach((k) =>
            params.delete(k)
        );
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    const filteredProducts = useMemo(() => {
        // 1. Tab filtering for Rug category
        let tabFiltered = products;
        if (isRugCategory && activeTab !== "All Rugs") {
            tabFiltered = products.filter((product) => {
                const nameLower = (product.name || "").toLowerCase();
                const descLower = (product.description || "").toLowerCase();
                const catLower = (product.category?.name || "").toLowerCase();
                const catSlug = (product.category?.slug || "").toLowerCase();
                const allText = `${nameLower} ${descLower} ${catLower} ${catSlug}`;

                if (activeTab === "Hand-Knotted") {
                    return allText.includes("knot");
                }
                if (activeTab === "Hand-Tufted") {
                    return allText.includes("tuft");
                }
                if (activeTab === "Hand-Loom") {
                    return allText.includes("loom");
                }
                if (activeTab === "Flat-Weave") {
                    return allText.includes("flat") || allText.includes("weave");
                }
                if (activeTab === "Hand-Hooked") {
                    return allText.includes("hook");
                }
                if (activeTab === "Runners") {
                    return (
                        allText.includes("runner") ||
                        product.variants?.some((v: any) =>
                            v.size?.toLowerCase().includes("runner") ||
                            v.size?.includes("2'-6\"") ||
                            v.size?.includes("2'6\"") ||
                            v.size?.includes("2.5x") ||
                            v.size?.includes("2'x")
                        )
                    );
                }
                return true;
            });
        }

        // 2. Client-side URL filter parsing & application
        const parsedFilters = parseFiltersFromSearchParams(searchParams);
        return filterProducts(tabFiltered, parsedFilters);
    }, [products, activeTab, isRugCategory, searchParams]);

    const displayProducts = filteredProducts;

    return (
        <>
            {/* ✅ Category Tabs Navigation Ribbon (Strictly shown ONLY for Rug Category) */}
            {isRugCategory && (
                <div className="border-b border-stone-200 bg-white relative z-10">
                    <div className="w-full px-4 sm:px-6 lg:px-12">
                        <nav className="flex items-center justify-start md:justify-center gap-7 sm:gap-9 md:gap-11 lg:gap-14 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-3.5 md:py-4">
                            {rugTabs.map((tab) => {
                                const isActive = activeTab === tab.label;
                                return (
                                    <button
                                        key={tab.label}
                                        type="button"
                                        onClick={() => setActiveTab(tab.label)}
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
            )}

            {/* --- MAIN CONTENT (Full Width Responsive - Tablet works same as Mobile) --- */}
            <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 md:py-10">
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">

                    {/* LEFT SIDEBAR (Desktop only: lg+ screens) */}
                    <div className="hidden lg:block lg:w-1/4 xl:w-1/5 shrink-0">
                        <div className={cn(
                            "sticky overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition-[top,height] duration-300 ease-in-out",
                            isHeaderVisible ? "top-24 h-[calc(100vh-7rem)]" : "top-4 h-[calc(100vh-2rem)]"
                        )}>
                            <FilterSidebar className="border-r-0" />
                        </div>
                    </div>

                    {/* CONTENT & GRID AREA */}
                    <div className="w-full lg:w-3/4 xl:w-4/5">

                        {/* ✅ TOP BAR: Count, Mobile/Tablet Filter Button & Sort */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-4 pb-4 border-b border-stone-200 gap-3">
                            <div className="flex items-center justify-between">
                                <p className="text-stone-500 text-xs sm:text-sm font-medium">
                                    Showing <span className="text-stone-900 font-bold">{displayProducts.length}</span> products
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

                            {/* Mobile / Tablet Filter Sheet Trigger Button (< lg screens) */}
                            <div className="flex items-center gap-2 lg:hidden">
                                <Sheet open={isMobileFilterOpen} onOpenChange={setIsMobileFilterOpen}>
                                    <SheetTrigger asChild>
                                        <button className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-stone-900 bg-stone-100 hover:bg-stone-200 border border-stone-300 py-2.5 rounded-full transition-colors active:scale-98 cursor-pointer">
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
                                                <button className="p-1 rounded-full text-stone-500 hover:bg-stone-100 cursor-pointer">
                                                    <X className="w-5 h-5" />
                                                </button>
                                            </SheetClose>
                                        </SheetHeader>
                                        <div className="overflow-y-auto h-[calc(85vh-7rem)] p-4 scrollbar-hide">
                                            <FilterSidebar />
                                        </div>
                                        <div className="p-4 border-t border-stone-200 bg-white sticky bottom-0 flex gap-3">
                                            <SheetClose asChild>
                                                <button className="w-full py-3 bg-stone-900 text-white font-bold uppercase text-xs tracking-wider rounded-full shadow-md cursor-pointer">
                                                    Apply Filters ({displayProducts.length})
                                                </button>
                                            </SheetClose>
                                        </div>
                                    </SheetContent>
                                </Sheet>
                            </div>

                            {/* Sort Dropdown Desktop (lg+ screens) */}
                            <div className="hidden lg:flex items-center gap-3">
                                <label htmlFor="sort-desktop" className="text-xs text-stone-500 uppercase font-medium">Sort by:</label>
                                <div className="relative">
                                    <select
                                        id="sort-desktop"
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

                        {/* ACTIVE FILTERS BADGES / CHIPS */}
                        {activeFiltersList.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 mb-6 animate-in fade-in duration-200">
                                <span className="text-xs text-stone-400 font-medium mr-1">Active filters:</span>
                                {activeFiltersList.map((item, idx) => (
                                    <button
                                        key={`${item.key}-${item.value || idx}`}
                                        onClick={() => removeFilterItem(item.key, item.value)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors border border-stone-200 cursor-pointer"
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

                        {/* RIGHT PRODUCT GRID (CLIENT COMPONENT) */}
                        <ProductGrid
                            products={displayProducts}
                            isPriceVisible={isPriceVisible}
                            clearFilterUrl={clearFilterUrl}
                        />
                    </div>

                </div>
            </div>
        </>
    );
}
