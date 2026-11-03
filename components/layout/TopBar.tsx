"use strict";
"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export default function TopBar() {
    return (
        <div className="h-9 bg-[#1a1a1a] text-white flex items-center justify-between px-4 sm:px-8 text-[11px] font-medium tracking-widest uppercase z-50">

            {/* Left: Spacer (or Currency Selector later) */}
            <div className="hidden sm:block w-32">
                {/* Placeholder for future functionality */}
            </div>

            {/* Center: Announcement */}
            <div className="flex-1 text-center">
                Express Worldwide Delivery (DAP) · Free India Shipping over ₹50,000 [TODO_CONFIRM: threshold]
            </div>

            {/* Right: Secondary Links */}
            <div className="hidden sm:flex items-center justify-end w-32 gap-4">
                <Link href="/trade" className="hover:text-gray-300 transition-colors">
                    The Trade Program
                </Link>
                <span className="text-gray-600">|</span>
                <Link href="/login" className="hover:text-gray-300 transition-colors">
                    Sign In
                </Link>
            </div>

        </div>
    );
}
