"use client";

import { usePathname } from "next/navigation";
import { Link } from "@/lib/i18n/navigation";
import { COMPANY_FACTS } from "@/lib/company-facts";
import { useTranslations } from "@/lib/i18n/context";

export default function TopBar() {
    const pathname = usePathname() || "";
    const tNav = useTranslations("nav");

    // Strip locale prefix if present (/en or /ar)
    const pathWithoutLocale = pathname.replace(/^\/(en|ar)(\/|$)/, "/$2").replace(/\/+/g, "/");
    const isTradeOrWholesale = pathWithoutLocale.startsWith("/trade") || pathWithoutLocale.startsWith("/wholesale");

    const preferredTerms = ["FOB", "CFR", "CIF", "DAP"];
    const supportedTerms = COMPANY_FACTS.wholesale.incotermsSupported || preferredTerms;
    const incotermsList = preferredTerms.filter((term) =>
        supportedTerms.some((st) => st.toUpperCase().includes(term))
    ).join(", ");

    const announcement = isTradeOrWholesale
        ? tNav("topBar.tradeAnnouncement", { terms: incotermsList || "FOB, CFR, CIF, DAP" })
        : tNav("topBar.retailAnnouncement");

    return (
        <div className="h-9 bg-[#1a1a1a] text-white flex items-center justify-between px-4 sm:px-8 text-[11px] font-medium tracking-widest uppercase z-50">

            {/* Left: Spacer (or Currency Selector later) */}
            <div className="hidden sm:block w-32">
                {/* Placeholder for future functionality */}
            </div>

            {/* Center: Announcement */}
            <div className="flex-1 text-center truncate px-2">
                {announcement}
            </div>

            {/* Right: Secondary Links */}
            <div className="hidden sm:flex items-center justify-end w-32 gap-4">
                <Link href="/trade" className="hover:text-gray-300 transition-colors whitespace-nowrap">
                    {tNav("topBar.theTradeProgram") || "The Trade Program"}
                </Link>
                <span className="text-gray-600">|</span>
                <Link href="/login" className="hover:text-gray-300 transition-colors whitespace-nowrap">
                    {tNav("topBar.signIn") || "Sign In"}
                </Link>
            </div>

        </div>
    );
}
