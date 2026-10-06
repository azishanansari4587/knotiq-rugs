/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import FilterSidebar from "@/components/FilterSidebar";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Filter, X, RotateCcw } from "lucide-react";
import ProductGrid from "@/components/frontend/ProductGrid";
import { cn } from "@/lib/utils";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { filterProducts, parseFiltersFromSearchParams } from "@/lib/product-filters";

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
    const [activeTab, setActiveTab] = useState("All Rugs");
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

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

            {/* --- MAIN CONTENT (Full Width Responsive) --- */}
            <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 md:py-12">
                <div className="flex flex-col md:flex-row gap-8 lg:gap-12">

                    {/* LEFT SIDEBAR (Desktop) */}
                    <div className="hidden md:block w-64 lg:w-72 shrink-0 sticky top-32 h-[calc(100vh-8rem)]">
                        <FilterSidebar />
                    </div>

                    {/* CONTENT & GRID AREA */}
                    <div className="flex-1">
                        {/* MOBILE FILTER TRIGGER */}
                        <div className="md:hidden mb-4 flex justify-between items-center py-4 border-b border-stone-200">
                            <span className="font-serif text-lg">{displayProducts.length} Products</span>
                            <Sheet>
                                <SheetTrigger asChild>
                                    <button className="flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-full text-sm font-medium">
                                        <Filter className="w-4 h-4" /> Filters
                                        {activeFiltersList.length > 0 && (
                                            <span className="bg-white text-stone-900 rounded-full w-4 h-4 text-xs flex items-center justify-center font-bold">
                                                {activeFiltersList.length}
                                            </span>
                                        )}
                                    </button>
                                </SheetTrigger>
                                <SheetContent side="left" className="p-0 w-[85vw] sm:w-[80vw]">
                                    <SheetTitle className="sr-only">Filters</SheetTitle>
                                    <FilterSidebar className="border-none" />
                                </SheetContent>
                            </Sheet>
                        </div>

                        {/* ACTIVE FILTERS BADGES / CHIPS */}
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
