/**
 * Knotiq Rugs - Internationalized Currency, Number, and Date Formatters
 * Pure functions compatible with both Server Components and Client Components.
 */

export interface FormatCurrencyOptions {
  currency?: string;
  locale?: string;
  showDecimals?: boolean | "auto";
  /** If true, formats numbers using Eastern Arabic numerals (٠-٩). Default is false (Western 0-9). */
  useArabicNumerals?: boolean;
  /** Whether to append the ISO currency code (e.g. "AED") */
  includeCode?: boolean;
}

export interface FormatNumberOptions {
  locale?: string;
  decimals?: number;
  useArabicNumerals?: boolean;
}

/** Localized Arabic currency symbols and representations */
export const ARABIC_CURRENCY_SYMBOLS: Record<string, string> = {
  AED: "د.إ",
  SAR: "ر.س",
  QAR: "ر.ق",
  KWD: "د.ك",
  OMR: "ر.ع",
  BHD: "د.ب",
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
  CAD: "C$",
  AUD: "A$",
};

/** Localized English currency symbols */
export const ENGLISH_CURRENCY_SYMBOLS: Record<string, string> = {
  AED: "AED ",
  SAR: "SAR ",
  QAR: "QAR ",
  KWD: "KWD ",
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
  CAD: "CA$",
  AUD: "A$",
};

/**
 * Formats a numeric price into a localized currency string.
 * Uses Western Arabic numerals (0-9) by default to prevent checkout/payment ambiguity,
 * while respecting RTL/LTR symbol position.
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  options: FormatCurrencyOptions = {}
): string {
  const num = typeof amount === "number" ? amount : parseFloat(String(amount || 0));
  if (isNaN(num)) return "—";

  const {
    currency = "INR",
    locale = "en",
    showDecimals = "auto",
    useArabicNumerals = false,
    includeCode = false,
  } = options;

  const currCode = currency.toUpperCase();
  const isAr = locale.startsWith("ar");

  // Determine fraction digits
  let fractionDigits = 0;
  if (showDecimals === true) {
    fractionDigits = 2;
  } else if (showDecimals === "auto") {
    // Show 2 decimals only if amount has a fractional part
    fractionDigits = num % 1 !== 0 ? 2 : 0;
  }

  // Number format: use ar-AE with latin numerals (standard in UAE e-commerce) or eastern if requested
  const intlLocale = isAr
    ? useArabicNumerals
      ? "ar-AE-u-nu-arab"
      : "ar-AE-u-nu-latn"
    : "en-US";

  const formattedNumber = new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(num);

  if (isAr) {
    const symbol = ARABIC_CURRENCY_SYMBOLS[currCode] || currCode;
    // In Arabic typography, standard luxury layout is: "12,500 د.إ"
    const result = `${formattedNumber} ${symbol}`.trim();
    return includeCode && !symbol.includes(currCode) ? `${result} (${currCode})` : result;
  }

  // English formatting
  const symbol = ENGLISH_CURRENCY_SYMBOLS[currCode] || `${currCode} `;
  if (includeCode && !symbol.includes(currCode)) {
    return `${symbol}${formattedNumber} ${currCode}`;
  }
  return `${symbol}${formattedNumber}`;
}

/**
 * Formats a generic number with localized thousands grouping.
 */
export function formatNumber(
  value: number | string | null | undefined,
  options: FormatNumberOptions = {}
): string {
  const num = typeof value === "number" ? value : parseFloat(String(value || 0));
  if (isNaN(num)) return "0";

  const { locale = "en", decimals, useArabicNumerals = false } = options;
  const isAr = locale.startsWith("ar");

  const intlLocale = isAr
    ? useArabicNumerals
      ? "ar-AE-u-nu-arab"
      : "ar-AE-u-nu-latn"
    : "en-US";

  return new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

/**
 * Formats a date localized to English or Arabic.
 */
export function formatDate(
  date: Date | string | number,
  locale: string = "en",
  options?: Intl.DateTimeFormatOptions
): string {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "—";

  const isAr = locale.startsWith("ar");
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };

  return new Intl.DateTimeFormat(
    isAr ? "ar-AE-u-nu-latn" : "en-US",
    options || defaultOptions
  ).format(d);
}

/**
 * Formats rug dimensions (width × length).
 * E.g. "240 × 300 cm" in English vs "240 × 300 سم" in Arabic.
 */
export function formatDimension(
  width: number | string,
  length: number | string,
  locale: string = "en",
  unit: "cm" | "ft" = "cm"
): string {
  const isAr = locale.startsWith("ar");
  const unitText = isAr
    ? unit === "cm"
      ? "سم"
      : "قدم"
    : unit === "cm"
      ? "cm"
      : "ft";

  return `${width} × ${length} ${unitText}`;
}

/**
 * Formats rug area (e.g. 7.20 sq.m vs 7.20 متر مربع).
 */
export function formatArea(sqm: number, locale: string = "en"): string {
  const isAr = locale.startsWith("ar");
  const formatted = formatNumber(sqm, { locale, decimals: 2 });
  return isAr ? `${formatted} متر مربع` : `${formatted} sq.m`;
}

/**
 * Formats knot density (e.g. 120 KPSI vs 120 عقدة/بوصة²).
 */
export function formatKnotDensity(kpsi: number, locale: string = "en"): string {
  const isAr = locale.startsWith("ar");
  const formatted = formatNumber(kpsi, { locale });
  return isAr ? `${formatted} عقدة/بوصة²` : `${formatted} KPSI`;
}
