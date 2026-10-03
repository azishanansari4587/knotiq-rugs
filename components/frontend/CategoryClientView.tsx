/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import FilterSidebar from "@/components/FilterSidebar";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Filter } from "lucide-react";
import ProductGrid from "@/components/frontend/ProductGrid";
import { cn } from "@/lib/utils";

interface CategoryClientViewProps {
    products: any[];
    isPriceVisible: boolean;
    clearFilterUrl: string;
    isRugCategory: boolean;
}

const rugTabs = [
    { label: "Area Rugs", slug: "area-rugs" },
    { label: "Runners", slug: "runners" },
    { label: "Accent Rugs", slug: "accent-rugs" },
    { label: "Bathroom Rugs", slug: "bathroom-rugs" },
    { label: "Door Mats", slug: "door-mats" },
    { label: "All Rugs", slug: "all-rugs" },
];

export default function CategoryClientView({
    products,
    isPriceVisible,
    clearFilterUrl,
    isRugCategory,
}: CategoryClientViewProps) {
    const [activeTab, setActiveTab] = useState("All Rugs");

    const filteredProducts = useMemo(() => {
        if (!isRugCategory) return products;
        if (activeTab === "All Rugs" || activeTab === "Area Rugs") return products;

        return products.filter((product) => {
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
                        v.size?.includes("2'6\"") ||
                        v.size?.includes("2.5x") ||
                        v.size?.includes("2'x")
                    )
                );
            }
            if (activeTab === "Accent Rugs") {
                return (
                    nameLower.includes("accent") ||
                    descLower.includes("accent") ||
                    product.variants?.some((v: any) =>
                        v.size?.includes("2'x3'") ||
                        v.size?.includes("3'x5'") ||
                        v.size?.includes("2x3") ||
                        v.size?.includes("3x5")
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
    }, [products, activeTab, isRugCategory]);

    // Use filtered products if any match, or gracefully fall back to all if user selected a tab with 0 matches (or let user see 0 matches state with option to switch back)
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

                    {/* MOBILE FILTER */}
                    <div className="md:hidden mb-6 flex justify-between items-center py-4 border-b border-stone-200">
                        <span className="font-serif text-lg">{displayProducts.length} Products</span>
                        <Sheet>
                            <SheetTrigger asChild>
                                <button className="flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-full text-sm font-medium">
                                    <Filter className="w-4 h-4" /> Filters
                                </button>
                            </SheetTrigger>
                            <SheetContent side="left" className="p-0 w-[80vw]">
                                <SheetTitle className="sr-only">Filters</SheetTitle>
                                <FilterSidebar className="border-none" />
                            </SheetContent>
                        </Sheet>
                    </div>

                    {/* RIGHT PRODUCT GRID (CLIENT COMPONENT) */}
                    <ProductGrid
                        products={displayProducts}
                        isPriceVisible={isPriceVisible}
                        clearFilterUrl={clearFilterUrl}
                    />

                </div>
            </div>
        </>
    );
}
