import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatCurrency, formatNumber, formatDate } from "@/lib/i18n/formatters"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export { formatCurrency, formatNumber, formatDate };

/**
 * Format price with currency symbol and locale awareness.
 * @param amount - Price amount
 * @param currency - Currency symbol or ISO code (default: ₹)
 * @param locale - Target locale (default: en)
 */
export function formatPrice(amount: number, currency: string = "₹", locale: string = "en"): string {
  const symbolToCode: Record<string, string> = {
    "₹": "INR",
    "$": "USD",
    "€": "EUR",
    "£": "GBP",
    "AED": "AED",
    "AED ": "AED",
  };
  const code = symbolToCode[currency] || currency;
  return formatCurrency(amount, { currency: code, locale });
}
