/**
 * Edge-safe, lightweight routing & country-to-subdomain configuration.
 * Imported by middleware.ts — MUST NOT contain Node-only APIs, next/server imports,
 * or heavy marketing/SEO copy.
 */

export const ROOT_DOMAIN = "knotiqrugs.com";
export const COOKIE_DOMAIN = `.${ROOT_DOMAIN}`;

export type StoreSubdomain = "www" | "ae" | "in" | "us" | "uk" | "ca" | "au";
export type StoreCurrency = "USD" | "AED" | "INR" | "GBP" | "CAD" | "AUD";

export interface StoreRoutingMeta {
  subdomain: StoreSubdomain;
  host: string;
  origin: string;
  currency: StoreCurrency;
  countryCode: string;
  live: boolean;
}

export const STORE_ROUTING: Record<StoreSubdomain, StoreRoutingMeta> = {
  www: {
    subdomain: "www",
    host: `www.${ROOT_DOMAIN}`,
    origin: `https://www.${ROOT_DOMAIN}`,
    currency: "USD",
    countryCode: "US",
    live: true,
  },
  ae: {
    subdomain: "ae",
    host: `ae.${ROOT_DOMAIN}`,
    origin: `https://ae.${ROOT_DOMAIN}`,
    currency: "AED",
    countryCode: "AE",
    live: true,
  },
  in: {
    subdomain: "in",
    host: `in.${ROOT_DOMAIN}`,
    origin: `https://in.${ROOT_DOMAIN}`,
    currency: "INR",
    countryCode: "IN",
    live: true,
  },
  us: {
    subdomain: "us",
    host: `us.${ROOT_DOMAIN}`,
    origin: `https://us.${ROOT_DOMAIN}`,
    currency: "USD",
    countryCode: "US",
    live: false,
  },
  uk: {
    subdomain: "uk",
    host: `uk.${ROOT_DOMAIN}`,
    origin: `https://uk.${ROOT_DOMAIN}`,
    currency: "GBP",
    countryCode: "GB",
    live: false,
  },
  ca: {
    subdomain: "ca",
    host: `ca.${ROOT_DOMAIN}`,
    origin: `https://ca.${ROOT_DOMAIN}`,
    currency: "CAD",
    countryCode: "CA",
    live: false,
  },
  au: {
    subdomain: "au",
    host: `au.${ROOT_DOMAIN}`,
    origin: `https://au.${ROOT_DOMAIN}`,
    currency: "AUD",
    countryCode: "AU",
    live: false,
  },
};

export const ALL_STORE_SUBDOMAINS: readonly StoreSubdomain[] = [
  "www",
  "ae",
  "in",
  "us",
  "uk",
  "ca",
  "au",
] as const;

export const LIVE_STORE_SUBDOMAINS: StoreSubdomain[] = ALL_STORE_SUBDOMAINS.filter(
  (sub) => STORE_ROUTING[sub].live
);

/**
 * Country ISO-3166-1 alpha-2 -> Store Subdomain mapping.
 * Unmapped countries or non-live stores stay on www (no redirect).
 */
export const COUNTRY_TO_SUBDOMAIN: Record<string, StoreSubdomain> = {
  AE: "ae",
  SA: "ae",
  QA: "ae",
  KW: "ae",
  BH: "ae",
  OM: "ae",
  IN: "in",
  US: "us",
  GB: "uk",
  CA: "ca",
  AU: "au",
};

const BOT_USER_AGENT_REGEX =
  /googlebot|adsbot|mediapartners-google|apis-google|google-inspectiontool|chrome-lighthouse|pagespeed|bingbot|msnbot|bingpreview|adidxbot|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebookexternalhit|facebot|twitterbot|linkedinbot|pinterest|whatsapp|slackbot|applebot|ia_archiver|telegrambot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|gptbot|oai-searchbot|chatgpt-user|perplexitybot|claudebot|claude-searchbot|google-extended|ccbot|diffbot|crawler|spider|bot\b/i;

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_USER_AGENT_REGEX.test(userAgent);
}

/**
 * Strips port from host header and returns lowercase hostname.
 */
export function normalizeHostname(host: string | null | undefined): string {
  if (!host) return "";
  return host.split(":")[0].trim().toLowerCase();
}

/**
 * Returns true if host is localhost or a Vercel preview deployment (*.vercel.app),
 * where geo subdomain redirects and production-only cookie domains must not run.
 */
export function isBypassHost(host: string | null | undefined): boolean {
  const hostname = normalizeHostname(host);
  if (!hostname) return true;
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".vercel.app")
  ) {
    return true;
  }
  return false;
}

/**
 * Checks if a string is a valid StoreSubdomain key.
 */
export function isValidStoreSubdomain(value: string | null | undefined): value is StoreSubdomain {
  if (!value) return false;
  return (ALL_STORE_SUBDOMAINS as readonly string[]).includes(value);
}

/**
 * Checks if a store subdomain is marked live.
 */
export function isStoreLive(subdomain: StoreSubdomain): boolean {
  return Boolean(STORE_ROUTING[subdomain]?.live);
}

/**
 * Extracts StoreSubdomain from a Host header.
 * Defaults to "www" for apex, www, localhost, or unknown hosts.
 */
export function getStoreSubdomainFromHost(host: string | null | undefined): StoreSubdomain {
  const hostname = normalizeHostname(host);
  if (!hostname || hostname === ROOT_DOMAIN || hostname === `www.${ROOT_DOMAIN}`) {
    return "www";
  }

  const suffix = `.${ROOT_DOMAIN}`;
  if (hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length);
    if (isValidStoreSubdomain(sub)) {
      return sub;
    }
  }

  // Support local subdomain testing (e.g. ae.localhost)
  const firstPart = hostname.split(".")[0];
  if (hostname !== "localhost" && isValidStoreSubdomain(firstPart)) {
    return firstPart;
  }

  return "www";
}

/**
 * Maps an ISO country code to a LIVE store subdomain.
 * Returns null if the country is unmapped or its target store is not live.
 */
export function getTargetSubdomainForCountry(
  countryCode: string | null | undefined
): StoreSubdomain | null {
  if (!countryCode) return null;
  const upper = countryCode.trim().toUpperCase();
  const target = COUNTRY_TO_SUBDOMAIN[upper];
  if (!target || target === "www") return null;
  return isStoreLive(target) ? target : null;
}

/**
 * Checks if a host belongs to the primary production domain (*.knotiqrugs.com).
 */
export function isProductionKnotiqHost(host: string | null | undefined): boolean {
  const hostname = normalizeHostname(host);
  return hostname === ROOT_DOMAIN || hostname.endsWith(`.${ROOT_DOMAIN}`);
}

/**
 * Builds the full URL for a target store subdomain while preserving path and query string.
 */
export function buildTargetSubdomainUrl(
  targetSubdomain: StoreSubdomain,
  pathname: string,
  search: string = "",
  currentHost?: string | null
): string {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const cleanSearch = search
    ? search.startsWith("?")
      ? search
      : `?${search}`
    : "";

  if (currentHost && isBypassHost(currentHost)) {
    return `${cleanPath}${cleanSearch}`;
  }

  const meta = STORE_ROUTING[targetSubdomain] || STORE_ROUTING.www;
  return `${meta.origin}${cleanPath}${cleanSearch}`;
}
