"use client";

import { useCurrencyStore } from "@/store/currency-store";
import { Badge } from "@/components/ui/badge";
import { usePathLocale } from "@/lib/i18n/navigation";

interface SafePriceProps {
    amount: number;
    className?: string;
    showContactBadge?: boolean;
    contactText?: string;
    isPriceVisible?: boolean;
    locale?: string;
}

/**
 * SafePrice Component
 * 
 * Displays price in the user's selected/detected currency and locale format.
 * Automatically re-renders INSTANTLY when currency, locale, or exchange rates change.
 */
export function SafePrice({
    amount,
    className = "",
    showContactBadge = true,
    contactText = "Contact for Price",
    isPriceVisible = true,
    locale,
}: SafePriceProps) {
    // Destructuring currency and rates directly ensures Zustand triggers an instant component re-render on currency switch
    const currency = useCurrencyStore((state) => state.currency);
    const rate = useCurrencyStore((state) => state.rates[state.currency] || 1);
    const formatConvertedPrice = useCurrencyStore((state) => state.formatConvertedPrice);
    const pathLocale = usePathLocale();
    const activeLocale = locale || pathLocale || "en";

    if (!isPriceVisible) {
        if (!showContactBadge) {
            return null;
        }

        return (
            <Badge
                variant="outline"
                className={`border-stone-300 text-stone-700 bg-stone-50 ${className}`}
            >
                {contactText}
            </Badge>
        );
    }

    // Pass currency, rates & locale dependencies to ensure calculation reactivity
    const priceText = formatConvertedPrice(amount, activeLocale);

    return <span className={className} key={`${currency}-${rate}-${activeLocale}-${amount}`}>{priceText}</span>;
}

/**
 * ClientSafePrice Component (alias for SafePrice with mandatory isPriceVisible prop)
 */
export function ClientSafePrice(props: SafePriceProps & { isPriceVisible: boolean }) {
    return <SafePrice {...props} />;
}
