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

    // 3. Country detection: server cookie/geo header -> browser locale region -> timezone.
    //    Unknown countries get USD (international default); only India gets INR.
    let detectedCountry: string | null = null;
    let detectedCountryName: string | null = null;
    let detectedCurr = "USD";

    if (!isManual || !savedCurrency) {
      try {
        if (typeof document !== "undefined") {
          const cookieMatch = document.cookie.match(/(?:^|; )user-country=([^;]+)/);
          if (cookieMatch) {
            detectedCountry = decodeURIComponent(cookieMatch[1]);
          } else {
            try {
              const geoRes = await fetch("/api/geo");
              if (geoRes.ok) detectedCountry = (await geoRes.json())?.country || null;
            } catch {
              // fall through to locale/timezone
            }
          }
        }

        if (!detectedCountry && typeof navigator !== "undefined") {
          const region = (navigator.languages?.[0] || navigator.language || "").split("-")[1];
          if (region && /^[A-Za-z]{2}$/.test(region)) detectedCountry = region.toUpperCase();
        }

        if (!detectedCountry && typeof Intl !== "undefined") {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
          if (/Kolkata|Calcutta/.test(tz)) detectedCountry = "IN";
          else if (/Dubai/.test(tz)) detectedCountry = "AE";
          else if (tz === "Europe/London") detectedCountry = "GB";
          else if (/^Australia\//.test(tz)) detectedCountry = "AU";
          else if (/Toronto|Vancouver|Edmonton|Winnipeg|Halifax/.test(tz)) detectedCountry = "CA";
          else if (/^America\//.test(tz)) detectedCountry = "US";
        }

        const EUR = ["DE", "FR", "IT", "ES", "NL", "BE", "AT", "IE", "PT", "FI", "GR", "LU", "SK", "SI", "EE", "LV", "LT", "MT", "CY", "HR"];
        const code = (detectedCountry || "").toUpperCase();
        const direct: Record<string, string> = { IN: "INR", US: "USD", GB: "GBP", AE: "AED", CA: "CAD", AU: "AUD" };
        detectedCurr = direct[code] || (EUR.includes(code) ? "EUR" : "USD");
        try {
          detectedCountryName = code ? new Intl.DisplayNames(["en"], { type: "region" }).of(code) || null : null;
        } catch {
          detectedCountryName = null;
        }
      } catch {
        detectedCurr = "USD";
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
