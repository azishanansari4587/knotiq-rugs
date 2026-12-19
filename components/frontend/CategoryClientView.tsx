/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useEffect } from "react";
import FilterSidebar from "@/components/FilterSidebar";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetTitle,
    SheetHeader,
    SheetClose,
} from "@/components/ui/sheet";
import { SlidersHorizontal, ChevronDown, X, RotateCcw, Sparkles, MessageSquare } from "lucide-react";
import ProductGrid from "@/components/frontend/ProductGrid";
import { cn } from "@/lib/utils";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { filterProducts, parseFiltersFromSearchParams } from "@/lib/product-filters";
import { buildFacets } from "@/lib/rug-facets";
import { useCurrencyStore } from "@/store/currency-store";
import { useHeaderVisible } from "@/hooks/use-header-visible";
import CategoryTabsNav, { RUG_CATEGORY_TABS, CategoryTabItem } from "@/components/frontend/CategoryTabsNav";
import { Link } from "@/lib/i18n/navigation";

interface CategoryClientViewProps {
    products: any[];
    currentCategorySlug?: string;
    currentCategoryName?: string;
    isPriceVisible: boolean;
    clearFilterUrl: string;
    isRugCategory: boolean;
}

export function getProductCraftType(product: any): string | null {
    const catSlug = (product.category?.slug || "").toLowerCase();
    const catName = (product.category?.name || "").toLowerCase();
    const construction = (product.construction || "").toLowerCase();
    const specsConstruction = (
        product.specs?.find((s: any) => /construction|technique|craft/i.test(s.name))?.value || ""
    ).toLowerCase();
    const nameLower = (product.name || "").toLowerCase();

    // Direct check on category, explicit construction field, specs technique, and product title
    const primary = [catSlug, catName, construction, specsConstruction, nameLower].join(" ");

    if (primary.includes("tufted") || primary.includes("tuft")) return "Hand-Tufted";
    if (primary.includes("knotted") || primary.includes("knot")) return "Hand-Knotted";
    if (primary.includes("flat") || primary.includes("dhurrie") || primary.includes("kilim")) return "Flat-Weave";
    if (primary.includes("loom")) return "Hand-Loom";
    if (primary.includes("hook")) return "Hand-Hooked";

    return null;
}

export function matchesCategory(product: any, tab: string): boolean {
    if (tab === "All Rugs") return true;

    if (tab === "Runners") {
        const nameLower = (product.name || "").toLowerCase();
        const catSlug = (product.category?.slug || "").toLowerCase();
        const catName = (product.category?.name || "").toLowerCase();
        const isExplicitRunner = catSlug.includes("runner") || catName.includes("runner") || nameLower.includes("runner");
        const hasRunnerVariant = product.variants?.some((v: any) => {
            const s = (v.size || "").toLowerCase();
            return (
                s.includes("runner") ||
                s.includes("2'-6\"") ||
                s.includes("2'6\"") ||
                s.includes("2.5x") ||
                s.includes("2'x")
            );
        });
        return Boolean(isExplicitRunner || hasRunnerVariant);
    }

    const craftType = getProductCraftType(product);
    if (craftType) {
        return craftType === tab;
    }

    // Fallback if craft type is not explicitly defined in category, construction, or title
    const nameLower = (product.name || "").toLowerCase();
    const catSlug = (product.category?.slug || "").toLowerCase();
    const catName = (product.category?.name || "").toLowerCase();
    const specsConstruction = (
        product.specs?.find((s: any) => /construction|technique|craft/i.test(s.name))?.value || ""
    ).toLowerCase();

    const text = [nameLower, catName, catSlug, specsConstruction].join(" ");
    if (tab === "Hand-Knotted") return text.includes("knot");
    if (tab === "Hand-Tufted") return text.includes("tuft");
    if (tab === "Hand-Loom") return text.includes("loom");
    if (tab === "Flat-Weave") return text.includes("flat") || text.includes("dhurrie");
    if (tab === "Hand-Hooked") return text.includes("hook");

    return false;
}

function getTabFromSlug(slug?: string, name?: string): string {
    const text = `${slug || ""} ${name || ""}`.toLowerCase();
    if (text.includes("knotted") || text.includes("knot")) return "Hand-Knotted";
    if (text.includes("tufted") || text.includes("tuft")) return "Hand-Tufted";
    if (text.includes("loom")) return "Hand-Loom";
    if (text.includes("flat") || text.includes("dhurrie") || text.includes("kilim")) return "Flat-Weave";
    if (text.includes("hook")) return "Hand-Hooked";
    if (text.includes("runner")) return "Runners";
    return "All Rugs";
}

export default function CategoryClientView({
    products,
    currentCategorySlug,
    currentCategoryName,
    isPriceVisible,
    clearFilterUrl,
    isRugCategory,
}: CategoryClientViewProps) {
    const isHeaderVisible = useHeaderVisible();
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const initialTab = useMemo(
        () => getTabFromSlug(currentCategorySlug, currentCategoryName),
        [currentCategorySlug, currentCategoryName]
    );

    const [activeTab, setActiveTab] = useState<string>(initialTab);
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    // Keep active tab in sync if URL slug changes
    useEffect(() => {
        setActiveTab(getTabFromSlug(currentCategorySlug, currentCategoryName));
    }, [currentCategorySlug, currentCategoryName]);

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

    const formatPrice = useCurrencyStore((st) => st.formatConvertedPrice);
    const currency = useCurrencyStore((st) => st.currency);
    const facets = useMemo(() => buildFacets(products), [products]);

    // Active filters list for display badges
    const activeFiltersList = useMemo(() => {
        const list: { key: string; label: string; value?: string }[] = [];
        const colors = searchParams.get("color")?.split(",").filter(Boolean) || [];
        colors.forEach((c) => list.push({ key: "color", label: `Color: ${c}`, value: c }));

        const minP = searchParams.get("minPrice");
        const maxP = searchParams.get("maxPrice");
        if (minP) list.push({ key: "minPrice", label: `Min: ${formatPrice(Number(minP))}` });
        if (maxP) list.push({ key: "maxPrice", label: `Max: ${formatPrice(Number(maxP))}` });

        const shapes = searchParams.get("shape")?.split(",").filter(Boolean) || [];
        shapes.forEach((s) => list.push({ key: "shape", label: `Shape: ${s}`, value: s }));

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
    }, [searchParams, currency]); // eslint-disable-line react-hooks/exhaustive-deps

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
        ["color", "shape", "size", "minPrice", "maxPrice", "material", "construction", "style", "inStock", "isNew", "isFeatured", "q", "search"].forEach((k) =>
            params.delete(k)
        );
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    const filteredProducts = useMemo(() => {
        // 1. Tab filtering for Rug category
        let tabFiltered = products;
        if (isRugCategory && activeTab !== "All Rugs") {
            tabFiltered = products.filter((product) => matchesCategory(product, activeTab));
        }

        // 2. Client-side URL filter parsing & application
        const parsedFilters = parseFiltersFromSearchParams(searchParams);
        return filterProducts(tabFiltered, parsedFilters);
    }, [products, activeTab, isRugCategory, searchParams]);

    const handleTabSelect = (tab: CategoryTabItem) => {
        setActiveTab(tab.label);
        if (typeof window !== "undefined") {
            const currentSearch = searchParams.toString();
            const targetUrl = tab.href + (currentSearch ? `?${currentSearch}` : "");
            window.history.pushState(null, "", targetUrl);
        }
    };

    const displayProducts = filteredProducts;

    return (
        <>
            {/* ✅ Interactive Slidable Category Ribbon (Shown ONLY for Rug Category) */}
            {isRugCategory && (
                <CategoryTabsNav
                    tabs={RUG_CATEGORY_TABS}
                    activeTab={activeTab}
                    onTabSelect={handleTabSelect}
                />
            )}

            {/* --- MAIN CONTENT --- */}
            <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 md:py-10">
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">

                    {/* LEFT SIDEBAR (Desktop only: lg+ screens) */}
                    <div className="hidden lg:block lg:w-1/4 xl:w-1/5 shrink-0">
                        <div className={cn(
                            "sticky overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition-[top,height] duration-300 ease-in-out",
                            isHeaderVisible ? "top-24 h-[calc(100vh-7rem)]" : "top-4 h-[calc(100vh-2rem)]"
                        )}>
                            <FilterSidebar className="border-r-0" facets={isPriceVisible ? facets : { ...facets, price: null }} />
                        </div>
                    </div>

                    {/* CONTENT & GRID AREA */}
                    <div className="w-full lg:w-3/4 xl:w-4/5">

                        {/* TOP BAR: Count, Mobile/Tablet Filter Button & Sort */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-4 pb-4 border-b border-stone-200 gap-3">
                            <div className="flex items-center justify-between">
                                <p className="text-stone-500 text-xs sm:text-sm font-medium">
                                    Showing <span className="text-stone-900 font-bold">{displayProducts.length}</span> {activeTab === "All Rugs" ? "handcrafted rugs" : `${activeTab.toLowerCase()} rugs`}
                                </p>

                                {/* Sort Dropdown Mobile / Tablet View */}
                                <div className="relative lg:hidden">
                                    <select
                                        id="sort-mobile"
                                        value={currentSort}
                                        onChange={(e) => handleSortChange(e.target.value)}
                                        className="appearance-none bg-surface border border-line text-ink text-xs rounded-xs px-3 py-1.5 pr-7 font-medium focus:border-ink focus:outline-none cursor-pointer"
                                    >
                                        <option value="newest">Newest Arrivals</option>
                                        <option value="featured">Curated Featured</option>
                                        <option value="popularity">Best Sellers</option>
                                        <option value="name-asc">Alphabetical (A–Z)</option>
                                    </select>
                                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-muted pointer-events-none" />
                                </div>
                            </div>

                            {/* Mobile / Tablet Filter Sheet Trigger Button */}
                            <div className="flex items-center gap-2 lg:hidden">
                                <Sheet open={isMobileFilterOpen} onOpenChange={setIsMobileFilterOpen}>
                                    <SheetTrigger asChild>
                                        <button className="flex-1 flex items-center justify-center gap-2 text-xs font-medium text-ink bg-surface hover:bg-surface-elevated border border-line py-2.5 rounded-xs transition-colors active:scale-98 cursor-pointer">
                                            <SlidersHorizontal className="w-4 h-4" /> Filters & Specs
                                            {activeFiltersList.length > 0 && (
                                                <span className="ml-1 bg-ink text-bg rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-semibold">
                                                    {activeFiltersList.length}
                                                </span>
                                            )}
                                        </button>
                                    </SheetTrigger>
                                    <SheetContent side="bottom" className="h-[85vh] p-0 rounded-t-lg bg-bg border-t-0">
                                        <SheetHeader className="p-4 border-b border-line flex flex-row items-center justify-between">
                                            <SheetTitle className="font-serif text-lg text-ink">
                                                Filter Products
                                            </SheetTitle>
                                            <SheetClose asChild>
                                                <button className="p-1 rounded-xs text-ink-muted hover:bg-surface cursor-pointer">
                                                    <X className="w-5 h-5" />
                                                </button>
                                            </SheetClose>
                                        </SheetHeader>
                                        <div className="overflow-y-auto h-[calc(85vh-7rem)] p-4 scrollbar-hide">
                                            <FilterSidebar facets={isPriceVisible ? facets : { ...facets, price: null }} />
                                        </div>
                                        <div className="p-4 border-t border-line bg-bg sticky bottom-0 flex gap-3">
                                            <SheetClose asChild>
                                                <button className="w-full py-3 bg-ink text-bg font-medium uppercase text-xs tracking-wider rounded-xs shadow-xs hover:bg-ink/90 transition-colors cursor-pointer">
                                                    Apply Filters ({displayProducts.length})
                                                </button>
                                            </SheetClose>
                                        </div>
                                    </SheetContent>
                                </Sheet>
                            </div>

                            {/* Sort Dropdown Desktop */}
                            <div className="hidden lg:flex items-center gap-3">
                                <label htmlFor="sort-desktop" className="text-xs text-ink-muted uppercase tracking-wider font-medium">Sort by:</label>
                                <div className="relative">
                                    <select
                                        id="sort-desktop"
                                        value={currentSort}
                                        onChange={(e) => handleSortChange(e.target.value)}
                                        className="appearance-none bg-surface border border-line text-ink text-xs font-medium rounded-xs px-4 py-2 pr-9 focus:outline-none focus:border-ink cursor-pointer min-w-[170px]"
                                    >
                                        <option value="newest">Newest Arrivals</option>
                                        <option value="featured">Curated Featured</option>
                                        <option value="popularity">Best Sellers</option>
                                        <option value="name-asc">Alphabetical (A–Z)</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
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

                        {/* Hand-Hooked Custom Showcase if 0 in stock */}
                        {activeTab === "Hand-Hooked" && displayProducts.length === 0 ? (
                            <div className="border border-stone-200 rounded-3xl bg-linear-to-b from-stone-50 to-white p-8 md:p-14 text-center max-w-3xl mx-auto shadow-sm my-6">
                                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#B57F0C] font-semibold bg-[#B57F0C]/10 px-3.5 py-1.5 rounded-full border border-[#B57F0C]/20 mb-4">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    Bespoke Technique &middot; Hand-Hooked
                                </div>
                                <h3 className="font-serif text-2xl md:text-4xl text-stone-900 mb-3 font-normal">
                                    Artisanal Hand-Hooked Masterpieces
                                </h3>
                                <p className="text-stone-600 text-sm md:text-base leading-relaxed max-w-xl mx-auto mb-8 font-light">
                                    Every hand-hooked rug is crafted loop-by-loop by our master weavers in Bhadohi using premium New Zealand wool. Due to high bespoke demand, all hand-hooked commissions are crafted made-to-order.
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-4">
                                    <Link
                                        href="/customize-inquiry"
                                        className="inline-flex items-center gap-2 bg-[#2a835f] text-white font-medium px-7 py-3.5 rounded-full hover:bg-[#226c4e] transition-all shadow-md hover:shadow-lg text-sm"
                                    >
                                        <Sparkles className="w-4 h-4" />
                                        <span>Request Custom Hand-Hooked Rug</span>
                                    </Link>
                                    <a
                                        href="https://wa.me/971544829117?text=Hello%20Knotiq%20Rugs,%20I%20am%20interested%20in%20a%20custom%20Hand-Hooked%20rug"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 bg-white text-stone-800 border border-stone-300 font-medium px-7 py-3.5 rounded-full hover:bg-stone-50 transition-colors shadow-xs text-sm"
                                    >
                                        <MessageSquare className="w-4 h-4 text-[#25D366]" />
                                        <span>WhatsApp Artisan Team</span>
                                    </a>
                                </div>
                            </div>
                        ) : (
                            /* RIGHT PRODUCT GRID (CLIENT COMPONENT) */
                            <ProductGrid
                                products={displayProducts}
                                isPriceVisible={isPriceVisible}
                                clearFilterUrl={clearFilterUrl}
                            />
                        )}
                    </div>

                </div>
            </div>
        </>
    );
}
