"use client";

import { useState, useEffect } from "react";

export function useHeaderVisible() {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            // Scroll down past 80px -> hide header offset
            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                setIsVisible(false);
            } else {
                setIsVisible(true);
            }
            lastScrollY = currentScrollY;
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return isVisible;
}
