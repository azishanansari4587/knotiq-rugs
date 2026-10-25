/**
 * Knotiq Rugs - B2B Trade Portal Internationalization (i18n) & RTL Readiness
 * 
 * HARD RULE FROM USER:
 * "English first; structure strings so Arabic (RTL) can be added for GCC buyers (ask me before building it). Stop and wait for 'go'."
 * 
 * This module establishes the type-safe dictionary schema and RTL directional scaffolding.
 * Arabic translation payload will be added upon explicit owner confirmation.
 */

export type TradeLocale = "en" | "ar";

export interface LocaleMetadata {
  code: TradeLocale;
  name: string;
  nativeName: string;
  direction: "ltr" | "rtl";
  dateFormat: string;
}

export const LOCALES: Record<TradeLocale, LocaleMetadata> = {
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    direction: "ltr",
    dateFormat: "YYYY-MM-DD",
  },
  ar: {
    code: "ar",
    name: "Arabic",
    nativeName: "العربية",
    direction: "rtl",
    dateFormat: "DD/MM/YYYY",
  },
};

export interface TradeDictionary {
  metadata: LocaleMetadata;
  nav: {
    dashboard: string;
    catalogue: string;
    quickOrder: string;
    quotes: string;
    orders: string;
    samplesAndMemo: string;
    projects: string;
    documents: string;
    invoicesAndPayments: string;
    account: string;
    messages: string;
  };
  compliance: {
    masterAgreement: string;
    acceptAgreement: string;
    agreementVersion: string;
    privacyAndDataExport: string;
    requestDataExport: string;
    requestErasure: string;
    securitySettings: string;
    twoFactorAuthentication: string;
    activeSessions: string;
    revokeAllSessions: string;
    customsAndHsCode: string;
    countryOfOrigin: string;
    taxCompliance: string;
    incotermsTitle: string;
  };
  currency: {
    accountCurrencyOnly: string;
    indicativeFxNotice: string;
    sourceBenchmark: string;
  };
  common: {
    save: string;
    cancel: string;
    confirm: string;
    download: string;
    pending: string;
    approved: string;
    rejected: string;
    close: string;
    status: string;
  };
}

export const ENGLISH_TRADE_DICTIONARY: TradeDictionary = {
  metadata: LOCALES.en,
  nav: {
    dashboard: "Dashboard",
    catalogue: "Catalogue",
    quickOrder: "Quick Order",
    quotes: "Quotes",
    orders: "Orders",
    samplesAndMemo: "Samples & Memo",
    projects: "Projects",
    documents: "Documents",
    invoicesAndPayments: "Invoices & Payments",
    account: "Account",
    messages: "Messages",
  },
  compliance: {
    masterAgreement: "Master Commercial Trade Agreement",
    acceptAgreement: "I accept the Master Trade Agreement",
    agreementVersion: "Agreement Version",
    privacyAndDataExport: "Privacy & GDPR Data Takeout",
    requestDataExport: "Export All Account Data (JSON)",
    requestErasure: "Request Account Erasure",
    securitySettings: "Security & Two-Factor Authentication",
    twoFactorAuthentication: "Two-Factor Authentication (2FA)",
    activeSessions: "Active Login Sessions",
    revokeAllSessions: "Revoke Other Sessions",
    customsAndHsCode: "Customs Tariff & HS Code",
    countryOfOrigin: "Country of Origin",
    taxCompliance: "Tax & EU VAT Compliance",
    incotermsTitle: "International Commercial Terms (Incoterms 2020)",
  },
  currency: {
    accountCurrencyOnly: "All trade billing is strictly processed in your approved account currency.",
    indicativeFxNotice:
      "*Indicative conversion based on ECB/Central Bank rates. Official contract and invoices are in account currency.",
    sourceBenchmark: "Source: European Central Bank / Reserve Bank of India",
  },
  common: {
    save: "Save Changes",
    cancel: "Cancel",
    confirm: "Confirm",
    download: "Download",
    pending: "Pending Review",
    approved: "Approved",
    rejected: "Rejected",
    close: "Close",
    status: "Status",
  },
};

/**
 * Returns the active trade dictionary.
 * Currently serves English first; structured to load Arabic upon owner "go".
 */
export function getTradeDictionary(locale: TradeLocale = "en"): TradeDictionary {
  if (locale === "ar") {
    // Waiting for owner's explicit "go" before populating full Arabic translation
    return {
      ...ENGLISH_TRADE_DICTIONARY,
      metadata: LOCALES.ar,
    };
  }

  return ENGLISH_TRADE_DICTIONARY;
}
