"use client";

import React from "react";
import { usePathname } from "next/navigation";

interface WhatsAppFloatingButtonProps {
    phoneNumber?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    settings?: any;
}

export default function WhatsAppFloatingButton({
    phoneNumber = "971582549695",
    settings,
}: WhatsAppFloatingButtonProps) {
    const pathname = usePathname();

    // Do not show on admin panel pages
    if (pathname?.startsWith("/admin")) {
        return null;
    }

    // Determine target phone number
    const configuredPhone =
        settings?.socialLinks?.whatsapp?.url ||
        settings?.supportPhone ||
        phoneNumber;

    // Clean phone digits for wa.me URL
    const cleanNumber = configuredPhone.replace(/[^0-9]/g, "") || "971582549695";

    // Dynamic contextual message based on current page
    let defaultMessage = "Hello Knotiq Rugs, I would like to inquire about your handcrafted rugs.";
    if (pathname?.includes("/product/")) {
        const slug = pathname.split("/product/")[1]?.replace(/-/g, " ");
        defaultMessage = `Hello Knotiq Rugs, I am interested in inquiring about the "${slug ? slug.toUpperCase() : "product"}" from your collection.`;
    } else if (pathname?.includes("/customize-inquiry")) {
        defaultMessage = "Hello Knotiq Rugs, I would like to discuss a custom made-to-order rug commission.";
    } else if (pathname?.includes("/category/")) {
        const cat = pathname.split("/category/")[1]?.replace(/-/g, " ");
        defaultMessage = `Hello Knotiq Rugs, I am inquiring about your ${cat || "handcrafted"} rugs collection.`;
    }

    const isProductPage = Boolean(pathname?.includes("/product/"));
    // MobileBottomNav is visible on both mobile and tablet (< lg: 1024px)
    // On product pages on mobile (< md: 768px), sticky Add to Cart bar also exists (~60px)
    const bottomClass = isProductPage
        ? "bottom-[calc(10.5rem+env(safe-area-inset-bottom,0px))] md:bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6"
        : "bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6";
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(defaultMessage)}`;

    return (
        <aside
            aria-label="WhatsApp Support"
            className={`fixed right-4 sm:right-6 ${bottomClass} z-40 flex items-center gap-2.5 group select-none print:hidden transition-[bottom] duration-200`}
        >
            {/* Floating WhatsApp Button */}
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Knotiq Rugs on WhatsApp"
                className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl hover:shadow-2xl hover:scale-[1.025] active:scale-95 transition-transform duration-200 hover:bg-[#20bd5a] cursor-pointer motion-reduce:transition-none"
            >

                {/* Official Crisp WhatsApp SVG Icon */}
                <svg
                    className="w-7 h-7 sm:w-8 sm:h-8 fill-current relative z-10 transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transition-none"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M17.507 14.307l-.009.075c-.239-.12-1.416-.698-1.636-.778-.22-.08-.38-.12-.54.12-.16.24-.62 0.778-.76 0.938-.14.16-.28.18-.52.06-.24-.12-1.01-.372-1.925-1.188-.711-.634-1.192-1.418-1.332-1.658-.14-.24-.015-.37.105-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.195-.468-.393-.404-.54-.412l-.46-.008c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.64.576.248 1.026.396 1.378.508.579.184 1.107.158 1.524.096.465-.07 1.416-.578 1.616-1.138.2-.56.2-1.04.14-1.138-.06-.1-.22-.16-.46-.28zM12.012 2.002c-5.518 0-9.998 4.479-9.998 9.998 0 1.763.461 3.488 1.338 5.008l-1.42 5.188 5.31-1.392c1.467.8 3.12 1.222 4.77 1.222 5.518 0 9.998-4.479 9.998-9.998 0-5.518-4.48-10.026-9.998-10.026zm0 18.334c-1.498 0-2.966-.403-4.245-1.163l-.304-.18-3.153.827.841-3.073-.198-.314c-.836-1.33-1.277-2.87-1.277-4.453 0-4.595 3.738-8.333 8.336-8.333 4.598 0 8.336 3.738 8.336 8.333 0 4.595-3.738 8.354-8.336 8.354z" />
                </svg>

                {/* Active Notification Badge */}
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full flex items-center justify-center">
                    <span className="w-1.5 h-1.5 bg-stone-900 rounded-full" />
                </span>
            </a>
        </aside>
    );
}
