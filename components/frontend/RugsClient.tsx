/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { ChevronDown, SlidersHorizontal, Loader2, X, RotateCcw, Sparkles, MessageSquare } from "lucide-react";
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
import { buildFacets } from "@/lib/rug-facets";
import { useCurrencyStore } from "@/store/currency-store";
import { useHeaderVisible } from "@/hooks/use-header-visible";
import CategoryTabsNav, { RUG_CATEGORY_TABS, CategoryTabItem } from "@/components/frontend/CategoryTabsNav";
import { matchesCategory } from "@/components/frontend/CategoryClientView";
import { Link } from "@/lib/i18n/navigation";
import { getRugSizeDisplayLabel } from "@/lib/rug-sizes";
import { useLocale, useTranslations } from "@/lib/i18n/context";

interface RugsClientProps {
    initialProducts: any[];
    initialTotal: number;
    isPriceVisible: boolean;
}

export default function RugsClient({ initialProducts, isPriceVisible }: RugsClientProps) {
    const locale = useLocale();
    const isAr = locale === "ar";
    const tShop = useTranslations("shop");
    const isHeaderVisible = useHeaderVisible();
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    // Check if URL specifies a category or tab
    const urlTab = searchParams.get("category") || searchParams.get("tab") || "All Rugs";
    const initialActiveTab = useMemo(() => {
        const found = RUG_CATEGORY_TABS.find(
            (t) =>
                t.label.toLowerCase() === urlTab.toLowerCase() ||
                t.slug.toLowerCase() === urlTab.toLowerCase()
        );
        return found ? found.label : "All Rugs";
    }, [urlTab]);

    const [activeTab, setActiveTab] = useState(initialActiveTab);
    const [visibleCount, setVisibleCount] = useState(12);
    const [loading, setLoading] = useState(false);
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    useEffect(() => {
        if (urlTab) {
            const found = RUG_CATEGORY_TABS.find(
                (t) =>
                    t.label.toLowerCase() === urlTab.toLowerCase() ||
                    t.slug.toLowerCase() === urlTab.toLowerCase()
            );
            if (found && found.label !== activeTab) {
                setActiveTab(found.label);
            }
        }
    }, [urlTab]);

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
        ["color", "shape", "size", "minPrice", "maxPrice", "material", "construction", "style", "inStock", "isNew", "isFeatured", "q", "search"].forEach((k) =>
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
        if (activeTab !== "All Rugs") {
            tabFiltered = initialProducts.filter((product) => matchesCategory(product, activeTab));
        }

        // 3. Apply all active Sidebar filters (Colors, Sizes, Materials, Construction, Styles, Status)
        return filterProducts(tabFiltered, filters);
    }, [initialProducts, searchParams, activeTab]);

    const handleTabSelect = (tab: CategoryTabItem) => {
        setActiveTab(tab.label);
        setVisibleCount(12);

        // Smooth URL update
        if (typeof window !== "undefined") {
            const currentSearch = searchParams.toString();
            const targetUrl = tab.href + (currentSearch ? `?${currentSearch}` : "");
            window.history.pushState(null, "", targetUrl);
        }
    };

    const formatPrice = useCurrencyStore((st) => st.formatConvertedPrice);
    const currency = useCurrencyStore((st) => st.currency);
    const facets = useMemo(() => buildFacets(initialProducts), [initialProducts]);

    // Active Filter Pills calculation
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
        sizes.forEach((s) => {
            const displayLabel = getRugSizeDisplayLabel(s);
            list.push({ key: "size", label: `Size: ${displayLabel}`, value: s });
        });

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

    // Pagination Slice
    const visibleProducts = filteredProducts.slice(0, visibleCount);
    const currentTotal = filteredProducts.length;

    const handleLoadMore = () => {
        setLoading(true);
        setTimeout(() => {
            setVisibleCount((prev) => prev + 12);
            setLoading(false);
        }, 300);
    };

    return (
        <div className="bg-[#faf9f6] min-h-screen pt-24">

            {/* ✅ HERO SECTION */}
            <section className="relative h-[25vh] md:h-[35vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0">
                    <div
                        className="w-full h-full bg-cover bg-center"
                        style={{
                            backgroundImage:
                                "url('https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791046156/jumrpl3fhzl1xsbluedh.png')",
                        }}
                    />
                    <div className="absolute inset-0 bg-stone-900/60" />
                    <div className="absolute inset-0 bg-linear-to-t from-stone-900 via-stone-900/60 to-transparent" />
                </div>

                <div className="relative z-10 max-w-2xl mx-auto text-center px-4">
                    <span className="inline-block text-amber-400 text-xs md:text-sm font-bold tracking-[0.3em] uppercase mb-2 animate-in fade-in duration-700">
                        {isAr ? "تشكيلة السجاد الحرفي" : "Artisanal Collection"}
                    </span>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-medium text-white mb-2 md:mb-4">
                        {isAr ? "السجاد والمفروشات الفاخرة" : "Shop Rugs"}
                    </h1>
                    <p className="text-stone-200 text-xs md:text-base font-light tracking-wide">
                        {isAr ? "تحف معمارية معقودة يدوياً على أنوال بهادوهي التراثية. شحن دولي مؤمن ومجاني." : "Discover our curated collection of timeless handcrafted luxury rugs."}
                    </p>
                </div>
            </section>

            {/* ✅ Slidable Category Tabs Ribbon */}
            <CategoryTabsNav
                tabs={RUG_CATEGORY_TABS}
                activeTab={activeTab}
                onTabSelect={handleTabSelect}
            />

            {/* ✅ MAIN LAYOUT */}
            <div className="flex flex-col lg:flex-row w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 md:py-10 gap-6 lg:gap-8">

                {/* SIDEBAR (Desktop lg+ only) */}
                <div className="hidden lg:block lg:w-1/5 shrink-0">
                    <div className={cn(
                        "sticky overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition-[top,height] duration-300 ease-in-out",
                        isHeaderVisible ? "top-24 h-[calc(100vh-7rem)]" : "top-4 h-[calc(100vh-2rem)]"
                    )}>
                        <FilterSidebar className="border-r-0" facets={isPriceVisible ? facets : { ...facets, price: null }} />
                    </div>
                </div>

                {/* CONTENT AREA */}
                <div className="w-full lg:w-4/5">

                    {/* TOP BAR (Results, Mobile/Tablet Filter Trigger & Sort) */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-4 pb-4 border-b border-stone-200 gap-3">

                        <div className="flex items-center justify-between">
                            <p className="text-stone-500 text-xs sm:text-sm font-medium">
                                {isAr ? (
                                    <>عرض <span className="text-stone-900 font-bold">{currentTotal}</span> قطعة سجاد يدوي</>
                                ) : (
                                    <>Showing <span className="text-stone-900 font-bold">{currentTotal}</span> {activeTab === "All Rugs" ? "handcrafted rugs" : `${activeTab.toLowerCase()} rugs`}</>
                                )}
                            </p>

                            {/* Sort for Mobile/Tablet */}
                            <div className="relative lg:hidden">
                                <select
                                    id="sort-mobile"
                                    value={currentSort}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="appearance-none bg-surface border border-line text-ink text-xs rounded-xs px-3 py-1.5 pr-7 font-medium focus:border-ink focus:outline-none cursor-pointer"
                                >
                                    <option value="newest">{isAr ? "أحدث إبداعات الورشة" : "Newest Arrivals"}</option>
                                    <option value="featured">{isAr ? "المختارات المميزة" : "Curated Featured"}</option>
                                    <option value="popularity">{isAr ? "الأكثر طلباً" : "Best Sellers"}</option>
                                    <option value="name-asc">{isAr ? "أبجدياً (أ–ي)" : "Alphabetical (A–Z)"}</option>
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-muted pointer-events-none" />
                            </div>
                        </div>

                        {/* Mobile Filter Sheet Trigger (< lg screens) */}
                        <div className="flex items-center gap-2 lg:hidden">
                            <Sheet open={isMobileFilterOpen} onOpenChange={setIsMobileFilterOpen}>
                                <SheetTrigger asChild>
                                    <button className="flex-1 flex items-center justify-center gap-2 text-xs font-medium text-ink bg-surface hover:bg-surface-elevated border border-line py-2.5 rounded-xs transition-colors active:scale-98 cursor-pointer">
                                        <SlidersHorizontal className="w-4 h-4" /> {isAr ? "خيارات التصفية والمواصفات" : "Filters & Specs"}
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
                                            {isAr ? "تصفية المنتجات" : "Filter Products"}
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
                                                {isAr ? `تطبيق التصفية (${currentTotal})` : `Apply Filters (${currentTotal})`}
                                            </button>
                                        </SheetClose>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>

                        {/* Sort Dropdown Desktop (lg+ screens) */}
                        <div className="hidden lg:flex items-center gap-3">
                            <label htmlFor="sort-desktop" className="text-xs text-ink-muted uppercase tracking-wider font-medium">{isAr ? "ترتيب حسب:" : "Sort by:"}</label>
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

                    {/* ACTIVE FILTERS PILLS */}
                    {activeFiltersList.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 mb-6">
                            <span className="text-xs text-stone-400 font-medium mr-1">{isAr ? "الفلاتر النشطة:" : "Active filters:"}</span>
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
                                <RotateCcw className="w-3 h-3" /> {isAr ? "مسح الكل" : "Clear All"}
                            </button>
                        </div>
                    )}

                    {/* Hand-Hooked Custom Showcase if 0 in stock */}
                    {activeTab === "Hand-Hooked" && visibleProducts.length === 0 ? (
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
                    ) : visibleProducts.length > 0 ? (
                        /* PRODUCT GRID */
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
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
                                {isAr ? "لم نجد قطع تطابق اختياراتك" : "No rugs match your selected filters"}
                            </h3>
                            <p className="text-xs md:text-sm text-stone-500 max-w-md mx-auto mb-6">
                                {isAr ? "جرب تعديل اللون، المقاس، أو نوع النسيج لاستعراض المزيد من القطع الحرفية." : "Try changing your color, size, material or style selection to see more handcrafted pieces."}
                            </p>
                            <button
                                onClick={clearAllFilters}
                                className="inline-flex items-center gap-2 px-6 py-2.5 bg-stone-900 text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-stone-800 transition-colors cursor-pointer"
                            >
                                <RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة ضبط التصفية" : "Clear All Filters"}
                            </button>
                        </div>
                    )}

                    {/* LOAD MORE BUTTON */}
                    {visibleCount < currentTotal && (
                        <div className="mt-12 text-center border-t border-stone-200 pt-8">
                            <p className="text-stone-400 text-xs mb-3">
                                {isAr ? `عرض ${visibleProducts.length} من أصل ${currentTotal} منتج` : `Showing ${visibleProducts.length} of ${currentTotal} products`}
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
                                className="inline-flex items-center justify-center px-8 py-2.5 bg-stone-900 text-white font-bold uppercase text-xs tracking-widest hover:bg-stone-800 transition-all duration-300 rounded-full disabled:opacity-50 min-w-[150px] shadow-sm cursor-pointer"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        {isAr ? "جاري التحميل..." : "Loading..."}
                                    </span>
                                ) : (
                                    isAr ? "عرض المزيد من القطع" : "Load More"
                                )}
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
