/**
 * Knotiq Rugs Atelier - Core Internationalization (i18n) Configuration
 * Single source of truth for supported locales, directions, and formatting rules.
 */

export const SUPPORTED_LOCALES = ["en", "ar", "en-XA"] as const;
export const DEFAULT_LOCALE = "en" as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export interface LocaleMetadata {
  code: Locale;
  englishName: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  direction: "ltr" | "rtl";
  hreflang: string;
  intlLocale: string;
  fontClass: string;
  dateFormat: string;
  currency: string;
  numberingSystem?: "latn" | "arab";
}

export const LOCALES_METADATA: Record<Locale, LocaleMetadata> = {
  en: {
    code: "en",
    englishName: "English",
    nativeName: "English",
    dir: "ltr",
    direction: "ltr",
    hreflang: "en",
    intlLocale: "en-US",
    fontClass: "font-sans",
    dateFormat: "YYYY-MM-DD",
    currency: "USD",
    numberingSystem: "latn",
  },
  ar: {
    code: "ar",
    englishName: "Arabic",
    nativeName: "العربية",
    dir: "rtl",
    direction: "rtl",
    hreflang: "ar",
    intlLocale: "ar-AE",
    fontClass: "font-sans font-arabic",
    dateFormat: "DD/MM/YYYY",
    currency: "AED",
    numberingSystem: "latn", // Western numerals by default for clarity in prices
  },
  "en-XA": {
    code: "en-XA",
    englishName: "Pseudo (QA)",
    nativeName: "[!!! Pşêũđô !!!]",
    dir: "ltr",
    direction: "ltr",
    hreflang: "en-XA",
    intlLocale: "en-US",
    fontClass: "font-sans",
    dateFormat: "YYYY-MM-DD",
    currency: "USD",
    numberingSystem: "latn",
  },
};

/**
 * Validates whether a given string is a supported locale code.
 */
export function isValidLocale(locale: string | undefined | null): locale is Locale {
  if (!locale) return false;
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale);
}

/**
 * Returns metadata for a locale, falling back to default locale metadata if invalid.
 */
export function getLocaleMetadata(locale: string | undefined | null): LocaleMetadata {
  if (isValidLocale(locale)) {
    return LOCALES_METADATA[locale];
  }
  return LOCALES_METADATA[DEFAULT_LOCALE];
}

/**
 * Returns layout direction ("ltr" or "rtl") for a given locale.
 */
export function getLocaleDirection(locale: string | undefined | null): "ltr" | "rtl" {
  return getLocaleMetadata(locale).dir;
}

/**
 * Returns true if the locale is RTL (e.g. Arabic).
 */
export function isRtlLocale(locale: string | undefined | null): boolean {
  return getLocaleDirection(locale) === "rtl";
}
