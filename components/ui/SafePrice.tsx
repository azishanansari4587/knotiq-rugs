"use client";

import { useCurrencyStore } from "@/store/currency-store";
import { Badge } from "@/components/ui/badge";

interface SafePriceProps {
    amount: number;
    className?: string;
    showContactBadge?: boolean;
    contactText?: string;
    isPriceVisible?: boolean;
}

/**
 * SafePrice Component
 * 
 * Displays price in the user's selected/detected currency.
 * Automatically re-renders INSTANTLY when currency or exchange rates change.
 */
export function SafePrice({
    amount,
    className = "",
    showContactBadge = true,
    contactText = "Contact for Price",
    isPriceVisible = true,
}: SafePriceProps) {
    // Destructuring currency and rates directly ensures Zustand triggers an instant component re-render on currency switch
    const currency = useCurrencyStore((state) => state.currency);
    const rates = useCurrencyStore((state) => state.rates);
    const formatConvertedPrice = useCurrencyStore((state) => state.formatConvertedPrice);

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

    // Pass currency & rates dependencies to ensure calculation reactivity
    const priceText = formatConvertedPrice(amount);

    return <span className={className} key={`${currency}-${amount}`}>{priceText}</span>;
}

/**
 * ClientSafePrice Component (alias for SafePrice with mandatory isPriceVisible prop)
 */
export function ClientSafePrice(props: SafePriceProps & { isPriceVisible: boolean }) {
    return <SafePrice {...props} />;
}
