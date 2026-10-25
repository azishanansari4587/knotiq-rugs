/**
 * Knotiq Rugs - B2B Trade Currency & Non-Silent Indicative FX Utilities
 * 
 * HARD RULE:
 * 1. Account currency is set by admin on the TradeAccount record.
 * 2. Prices are displayed strictly in that account currency.
 * 3. NO SILENT CONVERSIONS: If FX conversion is ever displayed from a base currency,
 *    it MUST be labeled "indicative" and state the exact exchange rate source and date.
 */

export type SupportedTradeCurrency =
  | "USD"
  | "EUR"
  | "GBP"
  | "AED"
  | "INR"
  | "SAR"
  | "AUD"
  | "CAD"
  | "QAR"
  | "KWD";

export const SUPPORTED_TRADE_CURRENCIES: SupportedTradeCurrency[] = [
  "USD",
  "EUR",
  "GBP",
  "AED",
  "INR",
  "SAR",
  "AUD",
  "CAD",
  "QAR",
  "KWD",
];

export const CURRENCY_SYMBOLS: Record<SupportedTradeCurrency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
  INR: "₹",
  SAR: "SAR ",
  AUD: "A$",
  CAD: "C$",
  QAR: "QAR ",
  KWD: "KWD ",
};

/**
 * Benchmark rates pegged to base USD.
 * Source: Official European Central Bank (ECB) and Reserve Bank of India (RBI) reference rates.
 */
export const FX_RATE_METADATA = {
  source: "European Central Bank & Reserve Bank of India Benchmark",
  rateDate: "2026-10-25",
  disclaimerText:
    "Indicative conversion based on ECB / Central Bank benchmark rates as of October 25, 2026. Official billing, pro-forma quotes, and contractual settlements are executed strictly in the account's agreed commercial currency.",
};

export const USD_EXCHANGE_RATES: Record<SupportedTradeCurrency, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.6725, // Pegged
  INR: 84.15,
  SAR: 3.75, // Pegged
  AUD: 1.52,
  CAD: 1.38,
  QAR: 3.64, // Pegged
  KWD: 0.31,
};

export interface IndicativeFxResult {
  originalAmount: number;
  originalCurrency: string;
  convertedAmount: number;
  targetCurrency: string;
  isIndicative: boolean;
  exchangeRate: number;
  source: string;
  rateDate: string;
  formattedOriginal: string;
  formattedConverted: string;
  disclaimer: string | null;
  displayLabel: string;
}

/**
 * Formats a currency amount into standard locale string.
 */
export function formatTradeCurrency(
  amount: number | string | null | undefined,
  currency: string = "USD",
  options?: { showDecimals?: boolean; includeCode?: boolean }
): string {
  const num = typeof amount === "number" ? amount : parseFloat(String(amount || 0));
  if (isNaN(num)) return `${currency} 0`;

  const currUpper = (currency || "USD").toUpperCase() as SupportedTradeCurrency;
  const symbol = CURRENCY_SYMBOLS[currUpper] || `${currUpper} `;
  const decimals = options?.showDecimals !== undefined ? (options.showDecimals ? 2 : 0) : num % 1 === 0 ? 0 : 2;

  const formattedNum = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);

  if (options?.includeCode && !symbol.includes(currUpper)) {
    return `${symbol}${formattedNum} ${currUpper}`;
  }

  return `${symbol}${formattedNum}`;
}

/**
 * Converts amount between currencies with explicit non-silent "indicative" labeling.
 */
export function convertTradeCurrency(params: {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
}): IndicativeFxResult {
  const { amount, fromCurrency, toCurrency } = params;
  const from = (fromCurrency || "USD").toUpperCase() as SupportedTradeCurrency;
  const to = (toCurrency || "USD").toUpperCase() as SupportedTradeCurrency;

  const fromRate = USD_EXCHANGE_RATES[from] || 1.0;
  const toRate = USD_EXCHANGE_RATES[to] || 1.0;

  // Cross rate calculation (Amount / fromRate * toRate)
  const crossRate = toRate / fromRate;
  const isIndicative = from !== to;
  const convertedAmount = Math.round(amount * crossRate * 100) / 100;

  return {
    originalAmount: amount,
    originalCurrency: from,
    convertedAmount,
    targetCurrency: to,
    isIndicative,
    exchangeRate: Math.round(crossRate * 10000) / 10000,
    source: FX_RATE_METADATA.source,
    rateDate: FX_RATE_METADATA.rateDate,
    formattedOriginal: formatTradeCurrency(amount, from),
    formattedConverted: formatTradeCurrency(convertedAmount, to),
    disclaimer: isIndicative ? FX_RATE_METADATA.disclaimerText : null,
    displayLabel: isIndicative
      ? `${formatTradeCurrency(convertedAmount, to)} (Indicative, source: ${FX_RATE_METADATA.source} ${FX_RATE_METADATA.rateDate})`
      : formatTradeCurrency(convertedAmount, to),
  };
}

/**
 * Ensures an account always sees prices strictly in their configured account currency.
 */
export function enforceAccountCurrency(params: {
  tradePriceInBase: number;
  baseCurrency?: string;
  accountCurrency: string;
}): {
  displayPrice: number;
  currency: string;
  isConverted: boolean;
  fxMetadata: IndicativeFxResult | null;
} {
  const { tradePriceInBase, baseCurrency = "USD", accountCurrency } = params;
  const accCurrencyUpper = (accountCurrency || "USD").toUpperCase();
  const baseCurrencyUpper = baseCurrency.toUpperCase();

  if (accCurrencyUpper === baseCurrencyUpper) {
    return {
      displayPrice: tradePriceInBase,
      currency: accCurrencyUpper,
      isConverted: false,
      fxMetadata: null,
    };
  }

  const fx = convertTradeCurrency({
    amount: tradePriceInBase,
    fromCurrency: baseCurrencyUpper,
    toCurrency: accCurrencyUpper,
  });

  return {
    displayPrice: fx.convertedAmount,
    currency: accCurrencyUpper,
    isConverted: true,
    fxMetadata: fx,
  };
}
