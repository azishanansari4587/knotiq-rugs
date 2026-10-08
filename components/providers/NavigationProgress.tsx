"use client";

import React, { useEffect, useState, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function NavigationProgressInner() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isVisible, setIsVisible] = useState(false);
    const [progress, setProgress] = useState(0);

    // 1. Disable browser scroll restoration so refresh always starts at top
    useEffect(() => {
        if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
            window.history.scrollRestoration = "manual";
        }
    }, []);

    // 2. Finish loading and scroll to top whenever route changes
    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        setProgress(100);
        const timer = setTimeout(() => {
            setIsVisible(false);
            setProgress(0);
        }, 300);
        return () => clearTimeout(timer);
    }, [pathname, searchParams]);

    // 3. Progress simulation when navigation starts
    useEffect(() => {
        if (!isVisible || progress >= 90) return;
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 85) return prev;
                if (prev < 40) return prev + 25;
                if (prev < 70) return prev + 15;
                return prev + 5;
            });
        }, 150);
        return () => clearInterval(interval);
    }, [isVisible, progress]);

    // 4. Capture internal link clicks to trigger loader and instant scroll-to-top
    useEffect(() => {
        const handleLinkClick = (e: MouseEvent) => {
            // Ignore modified clicks (meta/ctrl/shift/middle click)
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

            const target = (e.target as HTMLElement).closest("a");
            if (!target) return;

            const href = target.getAttribute("href");
            if (!href) return;

            // Ignore external, target=_blank, download, or anchor hash links
            if (
                target.target === "_blank" ||
                target.hasAttribute("download") ||
                href.startsWith("http://") ||
                href.startsWith("https://") ||
                href.startsWith("mailto:") ||
                href.startsWith("tel:") ||
                href.startsWith("#") ||
                href === ""
            ) {
                return;
            }

            const currentUrl = window.location.pathname + window.location.search;
            if (href !== currentUrl) {
                setIsVisible(true);
                setProgress(25);
                // Immediately scroll to top so the user is never stuck at the bottom/footer during transition
                window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            }
        };

        const handlePopState = () => {
            setIsVisible(true);
            setProgress(35);
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        };

        document.addEventListener("click", handleLinkClick, { capture: true });
        window.addEventListener("popstate", handlePopState);

        return () => {
            document.removeEventListener("click", handleLinkClick, { capture: true });
            window.removeEventListener("popstate", handlePopState);
        };
    }, []);

    if (!isVisible && progress === 0) return null;

    return (
        <div className="fixed top-0 left-0 right-0 z-[99999] pointer-events-none h-[3px] bg-transparent">
            <div
                className="h-full bg-linear-to-r from-amber-600 via-[#2a835f] to-amber-500 shadow-[0_0_12px_rgba(42,131,95,0.85)] transition-all duration-200 ease-out"
                style={{
                    width: `${progress}%`,
                    opacity: progress === 100 ? 0 : 1,
                    transition: progress === 100 ? "width 150ms ease-out, opacity 250ms ease-out 100ms" : "width 200ms ease-out",
                }}
            />
        </div>
    );
}

export default function NavigationProgress() {
    return (
        <Suspense fallback={null}>
            <NavigationProgressInner />
        </Suspense>
    );
}
