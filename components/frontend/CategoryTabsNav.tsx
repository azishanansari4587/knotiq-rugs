"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/context";

const TAB_ARABIC_NAMES: Record<string, string> = {
  "All Rugs": "جميع السجاد",
  "Hand-Knotted": "معقود يدوياً",
  "Hand-Tufted": "معنقد يدوياً",
  "Hand-Loom": "نول يدوي",
  "Flat-Weave": "نسيج مسطح",
  "Hand-Hooked": "خطافي يدوياً",
  "Runners": "مدادات وممرات",
};

export interface CategoryTabItem {
    label: string;
    slug: string;
    href: string;
}

export const RUG_CATEGORY_TABS: CategoryTabItem[] = [
    { label: "All Rugs", slug: "all-rugs", href: "/rugs" },
    { label: "Hand-Knotted", slug: "hand-knotted-rugs", href: "/category/hand-knotted-rugs" },
    { label: "Hand-Tufted", slug: "hand-tufted-rugs", href: "/category/hand-tufted-rugs" },
    { label: "Hand-Loom", slug: "hand-loom-rugs", href: "/category/hand-loom-rugs" },
    { label: "Flat-Weave", slug: "flat-weave-rugs", href: "/category/flat-weave-rugs" },
    { label: "Hand-Hooked", slug: "hand-hooked-rugs", href: "/category/hand-hooked-rugs" },
    { label: "Runners", slug: "runners", href: "/category/runners" },
];

interface CategoryTabsNavProps {
    tabs?: CategoryTabItem[];
    activeTab: string;
    onTabSelect: (tab: CategoryTabItem) => void;
    counts?: Record<string, number>;
    className?: string;
}

export default function CategoryTabsNav({
    tabs = RUG_CATEGORY_TABS,
    activeTab,
    onTabSelect,
    counts,
    className,
}: CategoryTabsNavProps) {
    const locale = useLocale();
    const isAr = locale === "ar";
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    // Mouse drag-to-scroll state
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollStartLeft, setScrollStartLeft] = useState(0);
    const [dragDistance, setDragDistance] = useState(0);

    const updateScrollButtons = useCallback(() => {
        const el = scrollContainerRef.current;
        if (!el) return;
        const { scrollLeft, scrollWidth, clientWidth } = el;
        setCanScrollLeft(scrollLeft > 6);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6);
    }, []);

    useEffect(() => {
        const el = scrollContainerRef.current;
        if (!el) return;

        updateScrollButtons();
        el.addEventListener("scroll", updateScrollButtons, { passive: true });
        window.addEventListener("resize", updateScrollButtons);

        return () => {
            el.removeEventListener("scroll", updateScrollButtons);
            window.removeEventListener("resize", updateScrollButtons);
        };
    }, [updateScrollButtons]);

    // Center active tab smoothly when activeTab changes
    useEffect(() => {
        const activeEl = tabRefs.current.get(activeTab);
        if (activeEl && scrollContainerRef.current) {
            activeEl.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest",
            });
        }
        updateScrollButtons();
    }, [activeTab, updateScrollButtons]);

    const slide = (direction: "left" | "right") => {
        const el = scrollContainerRef.current;
        if (!el) return;
        const amount = direction === "left" ? -300 : 300;
        el.scrollBy({ left: amount, behavior: "smooth" });
    };

    // Mouse drag-to-slide handlers
    const handleMouseDown = (e: React.MouseEvent) => {
        const el = scrollContainerRef.current;
        if (!el) return;
        setIsDragging(true);
        setStartX(e.pageX - el.offsetLeft);
        setScrollStartLeft(el.scrollLeft);
        setDragDistance(0);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        e.preventDefault();
        const el = scrollContainerRef.current;
        if (!el) return;
        const x = e.pageX - el.offsetLeft;
        const walk = (x - startX) * 1.4; // Slide speed multiplier
        el.scrollLeft = scrollStartLeft - walk;
        setDragDistance(Math.abs(x - startX));
    };

    const handleMouseUpOrLeave = () => {
        setIsDragging(false);
    };

    const handleTabClick = (tab: CategoryTabItem) => {
        // Prevent click trigger if the user was dragging to slide
        if (dragDistance > 6) return;
        onTabSelect(tab);
    };

    return (
        <div className={cn("relative border-b border-stone-200 bg-white select-none z-10", className)}>
            <div className="w-full px-4 sm:px-6 lg:px-12 relative flex items-center">
                {/* Left Slide Button */}
                {canScrollLeft && (
                    <div className="absolute left-1 sm:left-4 z-20 hidden sm:flex items-center">
                        <button
                            type="button"
                            onClick={() => slide("left")}
                            aria-label="Slide categories left"
                            className="w-8 h-8 rounded-full bg-white/95 border border-stone-300 shadow-md flex items-center justify-center text-stone-700 hover:text-stone-950 hover:bg-stone-50 transition-all cursor-pointer hover:scale-[1.025] motion-reduce:transition-none"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Left Gradient Mask */}
                {canScrollLeft && (
                    <div className="absolute left-0 top-0 bottom-0 w-12 bg-linear-to-r from-white via-white/80 to-transparent pointer-events-none z-10 hidden sm:block" />
                )}

                {/* Scrollable / Slidable Nav Container */}
                <div
                    ref={scrollContainerRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUpOrLeave}
                    onMouseLeave={handleMouseUpOrLeave}
                    className={cn(
                        "w-full overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-3.5 md:py-4 cursor-grab active:cursor-grabbing",
                        isDragging && "cursor-grabbing"
                    )}
                >
                    <nav className="flex items-center justify-start md:justify-center gap-7 sm:gap-9 md:gap-11 lg:gap-14 min-w-max px-2">
                        {tabs.map((tab) => {
                            const isActive = activeTab === tab.label;
                            const count = counts?.[tab.label];

                            return (
                                <button
                                    key={tab.label}
                                    ref={(el) => {
                                        if (el) tabRefs.current.set(tab.label, el);
                                        else tabRefs.current.delete(tab.label);
                                    }}
                                    type="button"
                                    onClick={() => handleTabClick(tab)}
                                    className={cn(
                                        "text-sm sm:text-base tracking-wide whitespace-nowrap transition-all duration-200 pb-1.5 border-b-2 cursor-pointer font-normal relative flex items-center gap-1.5 group",
                                        isActive
                                            ? "text-stone-950 font-medium border-stone-950"
                                            : "text-stone-500 hover:text-stone-900 border-transparent hover:border-stone-300"
                                    )}
                                >
                                    <span>{isAr ? (TAB_ARABIC_NAMES[tab.label] || tab.label) : tab.label}</span>
                                    {typeof count === "number" && (
                                        <span
                                            className={cn(
                                                "text-[11px] font-sans px-1.5 py-0.2 rounded-full transition-colors",
                                                isActive
                                                    ? "bg-stone-900 text-white"
                                                    : "bg-stone-100 text-stone-500 group-hover:bg-stone-200 group-hover:text-stone-700"
                                            )}
                                        >
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Right Gradient Mask */}
                {canScrollRight && (
                    <div className="absolute right-0 top-0 bottom-0 w-12 bg-linear-to-l from-white via-white/80 to-transparent pointer-events-none z-10 hidden sm:block" />
                )}

                {/* Right Slide Button */}
                {canScrollRight && (
                    <div className="absolute right-1 sm:right-4 z-20 hidden sm:flex items-center">
                        <button
                            type="button"
                            onClick={() => slide("right")}
                            aria-label="Slide categories right"
                            className="w-8 h-8 rounded-full bg-white/95 border border-stone-300 shadow-md flex items-center justify-center text-stone-700 hover:text-stone-950 hover:bg-stone-50 transition-all cursor-pointer hover:scale-[1.025] motion-reduce:transition-none"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
