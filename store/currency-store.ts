import { create } from "zustand";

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
  formatConvertedPrice: (baseAmountInINR: number) => string;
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
    set({ currency: code });
  },

  autoDetectAndFetchRates: async () => {
    set({ isLoading: true });

    // 1. Check if user already manually selected a currency
    let savedCurrency: string | null = null;
    let isManual = false;
    try {
      savedCurrency = localStorage.getItem("splendid_selected_currency");
      isManual = localStorage.getItem("splendid_manual_currency") === "true";
    } catch {
      // ignore
    }

    // 2. Fetch live exchange rates relative to INR
    let liveRates: Record<string, number> = { ...get().rates };
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/INR", {
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.rates) {
          liveRates = {
            INR: 1,
            USD: data.rates.USD || 0.012,
            EUR: data.rates.EUR || 0.011,
            GBP: data.rates.GBP || 0.0094,
            AED: data.rates.AED || 0.044,
            CAD: data.rates.CAD || 0.016,
            AUD: data.rates.AUD || 0.018,
          };
        }
      }
    } catch {
      // Fallback to static rates
    }

    // 3. Country Auto-Detection via IP API with timeout
    let detectedCountry: string | null = null;
    let detectedCountryName: string | null = null;
    let detectedCurr = "INR";

    if (!isManual || !savedCurrency) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);

        const geoRes = await fetch("https://ipapi.co/json/", {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (geoRes.ok) {
          const geoData = await geoRes.json();
          detectedCountry = geoData.country_code || null;
          detectedCountryName = geoData.country_name || null;

          if (detectedCountry) {
            const countryToCurr: Record<string, string> = {
              IN: "INR",
              US: "USD",
              GB: "GBP",
              AE: "AED",
              CA: "CAD",
              AU: "AUD",
              DE: "EUR",
              FR: "EUR",
              IT: "EUR",
              ES: "EUR",
              NL: "EUR",
              BE: "EUR",
              AT: "EUR",
              IE: "EUR",
              PT: "EUR",
              FI: "EUR",
              GR: "EUR",
            };

            detectedCurr = countryToCurr[detectedCountry] || "USD";
          }
        }
      } catch {
        // Fallback: Check browser timezone / locale
        try {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (tz.includes("Asia/Kolkata") || tz.includes("India")) {
            detectedCurr = "INR";
            detectedCountry = "IN";
            detectedCountryName = "India";
          } else if (tz.includes("Europe/London")) {
            detectedCurr = "GBP";
            detectedCountry = "GB";
            detectedCountryName = "United Kingdom";
          } else if (tz.includes("Europe")) {
            detectedCurr = "EUR";
          } else if (tz.includes("America")) {
            detectedCurr = "USD";
            detectedCountry = "US";
            detectedCountryName = "United States";
          }
        } catch {
          // ignore
        }
      }
    }

    const finalCurrency = isManual && savedCurrency && CURRENCIES[savedCurrency]
      ? savedCurrency
      : detectedCurr;

    set({
      currency: finalCurrency,
      rates: liveRates,
      countryCode: detectedCountry,
      countryName: detectedCountryName,
      isAutoDetected: !isManual,
      isLoading: false,
    });
  },

  formatConvertedPrice: (baseAmountInINR: number) => {
    const { currency, rates } = get();
    const currConfig = CURRENCIES[currency] || CURRENCIES.INR;
    const rate = rates[currency] || currConfig.fallbackRateFromINR || 1;

    const converted = baseAmountInINR * rate;

    // Formatting based on locale
    const formattedNumber = converted.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    return `${currConfig.symbol}${formattedNumber}`;
  },
}));
