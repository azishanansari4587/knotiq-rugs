import { getGlobalSettings } from "@/actions/global-settings";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";

interface SafePriceProps {
    amount: number;
    className?: string;
    showContactBadge?: boolean;
    contactText?: string;
}

/**
 * SafePrice Component
 * 
 * Displays price only if isPriceVisible is true in global settings.
 * Otherwise shows a "Contact for Price" badge.
 * 
 * @param amount - Price amount to display
 * @param className - Optional CSS classes for styling
 * @param showContactBadge - Whether to show badge when price is hidden (default: true)
 * @param contactText - Custom text for contact badge (default: "Contact for Price")
 */
export async function SafePrice({
    amount,
    className = "",
    showContactBadge = true,
    contactText = "Contact for Price",
}: SafePriceProps) {
    const settings = await getGlobalSettings();

    // If prices are hidden
    if (!settings.isPriceVisible) {
        // Return null if badge shouldn't be shown
        if (!showContactBadge) {
            return null;
        }

        // Return contact badge
        return (
            <Badge
                variant="outline"
                className={`border-stone-300 text-stone-700 bg-stone-50 ${className}`}
            >
                {contactText}
            </Badge>
        );
    }

    // Return formatted price
    return <span className={className}>{formatPrice(amount)}</span>;
}

/**
 * Client-side version for use in client components
 * Pass isPriceVisible as a prop from server component
 */
interface ClientSafePriceProps extends SafePriceProps {
    isPriceVisible: boolean;
}

export function ClientSafePrice({
    amount,
    className = "",
    showContactBadge = true,
    contactText = "Contact for Price",
    isPriceVisible,
}: ClientSafePriceProps) {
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

    return <span className={className}>{formatPrice(amount)}</span>;
}
