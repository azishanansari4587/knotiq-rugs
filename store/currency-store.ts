import { create } from "zustand";
import { formatCurrency } from "@/lib/i18n/formatters";

export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  fallbackRateFromINR: number; // 1 INR = X Currency
}

export const CURRENCIES: Record<string, CurrencyOption> = {
  INR: { code: "INR", name: "Indian Rupee", symbol: "₹", flag: "🇮🇳", fallbackRateFromINR: 1 },
  USD: { code: "USD", name: "US Dollar", symbol: "$", flag: "🇺🇸", fallbackRateFromINR: 0.012 },
  AED: { code: "AED", name: "UAE Dirham", symbol: "AED ", flag: "🇦🇪", fallbackRateFromINR: 0.044 },
  GBP: { code: "GBP", name: "British Pound", symbol: "£", flag: "🇬🇧", fallbackRateFromINR: 0.0094 },
  EUR: { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺", fallbackRateFromINR: 0.011 },
  CAD: { code: "CAD", name: "Canadian Dollar", symbol: "CA$", flag: "🇨🇦", fallbackRateFromINR: 0.016 },
  AUD: { code: "AUD", name: "Australian Dollar", symbol: "A$", flag: "🇦🇺", fallbackRateFromINR: 0.018 },
};

interface CurrencyState {
  currency: string;
  rates: Record<string, number>;
  countryCode: string | null;
  countryName: string | null;
  isAutoDetected: boolean;
  isLoading: boolean;

  setCurrency: (code: string) => void;
  autoDetectAndFetchRates: () => Promise<void>;
  formatConvertedPrice: (baseAmountInINR: number, locale?: string) => string;
}

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  currency: "INR",
  rates: {
    INR: 1,
    USD: 0.012,
    EUR: 0.011,
    GBP: 0.0094,
    AED: 0.044,
    CAD: 0.016,
    AUD: 0.018,
  },
  countryCode: null,
  countryName: null,
  isAutoDetected: false,
  isLoading: false,

  setCurrency: (code: string) => {
    if (!CURRENCIES[code]) return;
    try {
      localStorage.setItem("splendid_selected_currency", code);
      localStorage.setItem("splendid_manual_currency", "true");
    } catch {
      // ignore SSR/quota errors
    }

    if (typeof document !== "undefined") {
      document.cookie = `user-currency=${encodeURIComponent(code)}; path=/; max-age=31536000; SameSite=Lax`;
      try {
        window.dispatchEvent(
          new CustomEvent("currency-change", { detail: { currency: code } })
        );
      } catch {
        // ignore in non-browser environments
      }
    }

    set({ currency: code });
  },

  autoDetectAndFetchRates: async () => {
    set({ isLoading: true });

    // 1. Check if user already manually selected a currency
    let savedCurrency: string | null = null;
    let isManual = false;
    try {
      if (typeof window !== "undefined") {
        savedCurrency = localStorage.getItem("splendid_selected_currency");
        isManual = localStorage.getItem("splendid_manual_currency") === "true";
      }
    } catch {
      // ignore SSR/quota error
    }

    // 2. Fetch exchange rates via server route (cached for 12h on server)
    let liveRates: Record<string, number> = { ...get().rates };
    try {
      const res = await fetch("/api/currency/rates");
      if (res.ok) {
        const data = await res.json();
        if (data && data.rates) {
          liveRates = { ...liveRates, ...data.rates };
        }
      }
    } catch {
      // Keep static fallback rates
    }

    // 3. Country detection via server-set cookie 'user-country' (from x-vercel-ip-country)
    let detectedCountry: string | null = null;
    let detectedCountryName: string | null = null;
    let detectedCurr = "INR";

    if (!isManual || !savedCurrency) {
      try {
        if (typeof document !== "undefined") {
          const cookieMatch = document.cookie.match(/(?:^|; )user-country=([^;]+)/);
          if (cookieMatch) {
            detectedCountry = decodeURIComponent(cookieMatch[1]);
          } else {
            // Client-side fallback: fetch /api/geo once if cookie is absent
            try {
              const geoRes = await fetch("/api/geo");
              if (geoRes.ok) {
                const geoData = await geoRes.json();
                if (geoData?.country) {
                  detectedCountry = geoData.country;
                }
              }
            } catch {
              // Ignore network failure and proceed with timezone fallback
            }
          }
        }

        const countryToCurr: Record<string, { curr: string; name: string }> = {
          IN: { curr: "INR", name: "India" },
          US: { curr: "USD", name: "United States" },
          GB: { curr: "GBP", name: "United Kingdom" },
          AE: { curr: "AED", name: "United Arab Emirates" },
          CA: { curr: "CAD", name: "Canada" },
          AU: { curr: "AUD", name: "Australia" },
          DE: { curr: "EUR", name: "Germany" },
          FR: { curr: "EUR", name: "France" },
          IT: { curr: "EUR", name: "Italy" },
          ES: { curr: "EUR", name: "Spain" },
          NL: { curr: "EUR", name: "Netherlands" },
          BE: { curr: "EUR", name: "Belgium" },
          AT: { curr: "EUR", name: "Austria" },
          IE: { curr: "EUR", name: "Ireland" },
          PT: { curr: "EUR", name: "Portugal" },
          FI: { curr: "EUR", name: "Finland" },
          GR: { curr: "EUR", name: "Greece" },
        };

        if (detectedCountry && countryToCurr[detectedCountry]) {
          detectedCurr = countryToCurr[detectedCountry].curr;
          detectedCountryName = countryToCurr[detectedCountry].name;
        } else if (typeof Intl !== "undefined") {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
          if (tz.includes("Asia/Kolkata") || tz.includes("India")) {
            detectedCurr = "INR";
            detectedCountry = "IN";
            detectedCountryName = "India";
          } else if (tz.includes("Europe/London")) {
            detectedCurr = "GBP";
            detectedCountry = "GB";
            detectedCountryName = "United Kingdom";
          } else if (tz.includes("Dubai") || tz.includes("Asia/Dubai")) {
            detectedCurr = "AED";
            detectedCountry = "AE";
            detectedCountryName = "United Arab Emirates";
          } else if (tz.includes("Europe")) {
            detectedCurr = "EUR";
          } else if (tz.includes("America")) {
            detectedCurr = "USD";
            detectedCountry = "US";
            detectedCountryName = "United States";
          }
        }
      } catch {
        detectedCurr = "INR";
      }
    }

    const finalCurrency = isManual && savedCurrency && CURRENCIES[savedCurrency]
      ? savedCurrency
      : detectedCurr;

    if (typeof document !== "undefined") {
      document.cookie = `user-currency=${encodeURIComponent(finalCurrency)}; path=/; max-age=31536000; SameSite=Lax`;
    }

    set({
      currency: finalCurrency,
      rates: liveRates,
      countryCode: detectedCountry,
      countryName: detectedCountryName,
      isAutoDetected: !isManual,
      isLoading: false,
    });
  },

  formatConvertedPrice: (baseAmountInINR: number, locale: string = "en") => {
    const { currency, rates } = get();
    const currConfig = CURRENCIES[currency] || CURRENCIES.INR;
    const rate = rates[currency] || currConfig.fallbackRateFromINR || 1;

    const converted = baseAmountInINR * rate;

    return formatCurrency(converted, {
      currency,
      locale,
      showDecimals: false,
    });
  },
}));
