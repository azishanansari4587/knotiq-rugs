import { TrafficChannel } from "./types";
import crypto from "crypto";

const SENSITIVE_QUERY_PARAMS = new Set([
  "token",
  "auth",
  "access_token",
  "id_token",
  "password",
  "secret",
  "code",
  "email",
  "phone",
  "card",
  "cvv",
  "address",
  "signature",
  "verification",
]);

const AI_ASSISTANT_DOMAINS = [
  "chatgpt.com",
  "chat.openai.com",
  "perplexity.ai",
  "gemini.google.com",
  "claude.ai",
  "copilot.microsoft.com",
  "poe.com",
  "you.com",
  "phind.com",
];

const SEARCH_ENGINE_DOMAINS = [
  "google.",
  "bing.",
  "duckduckgo.",
  "yahoo.",
  "baidu.",
  "yandex.",
  "ecosia.",
  "qwant.",
];

const SOCIAL_DOMAINS = [
  "instagram.com",
  "facebook.com",
  "m.facebook.com",
  "l.instagram.com",
  "pinterest.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "t.co",
  "tiktok.com",
  "youtube.com",
  "reddit.com",
];

const PAID_MEDIUMS = new Set(["cpc", "ppc", "paid", "ad", "cpa", "cpm", "display", "retargeting"]);

function matchesDomain(ref: string, domain: string): boolean {
  try {
    const isUrl = ref.startsWith("http://") || ref.startsWith("https://");
    const parsed = isUrl ? new URL(ref) : new URL(ref, "https://placeholder.com");
    const host = parsed.hostname.toLowerCase();
    return host === domain || host.endsWith(`.${domain}`);
  } catch {
    return ref.includes(`//${domain}`) || ref.includes(`.${domain}`);
  }
}

/**
 * Classifies the traffic channel based on referrer and UTM parameters.
 */
export function determineTrafficChannel(
  referrer: string | null | undefined,
  utmMedium: string | null | undefined,
  utmSource: string | null | undefined,
  searchParams?: Record<string, string>
): TrafficChannel {
  const medium = (utmMedium || "").toLowerCase().trim();
  const source = (utmSource || "").toLowerCase().trim();
  const ref = (referrer || "").toLowerCase().trim();

  // 1. Paid parameters take top precedence
  if (PAID_MEDIUMS.has(medium) || source.includes("googleads") || source.includes("meta_ad")) {
    return "paid";
  }
  if (searchParams) {
    if (searchParams.gclid || searchParams.fbclid || searchParams.msclkid || searchParams.ttclid) {
      return "paid";
    }
  }

  // 2. Email channel
  if (medium === "email" || source.includes("newsletter") || ref.includes("mail.google.com") || ref.includes("outlook.live.com")) {
    return "email";
  }

  // 3. AI Assistants
  if (AI_ASSISTANT_DOMAINS.some((domain) => matchesDomain(ref, domain)) || source.includes("chatgpt") || source.includes("perplexity")) {
    return "ai_assistant";
  }

  // 4. Social Networks
  if (medium === "social" || SOCIAL_DOMAINS.some((domain) => matchesDomain(ref, domain))) {
    return "social";
  }

  // 5. Organic Search
  if (medium === "organic" || SEARCH_ENGINE_DOMAINS.some((domain) => ref.includes(domain))) {
    return "organic";
  }

  // 6. Direct (No referrer, or internal referrer to knotiqrugs.com)
  if (!ref || ref === "" || ref.includes("knotiqrugs.com") || ref.includes("localhost")) {
    return "direct";
  }

  // 7. External Referral
  return "referral";
}

/**
 * Strips sensitive PII and auth credentials from query strings in logged URLs.
 */
export function sanitizeUrlPath(rawUrlOrPath: string): string {
  if (!rawUrlOrPath) return "/";

  try {
    const isAbsolute = rawUrlOrPath.startsWith("http://") || rawUrlOrPath.startsWith("https://");
    const parsed = isAbsolute ? new URL(rawUrlOrPath) : new URL(rawUrlOrPath, "https://knotiqrugs.com");

    const searchParams = new URLSearchParams(parsed.search);
    for (const key of Array.from(searchParams.keys())) {
      if (SENSITIVE_QUERY_PARAMS.has(key.toLowerCase())) {
        searchParams.delete(key);
      }
    }

    const cleanQuery = searchParams.toString();
    return `${parsed.pathname}${cleanQuery ? `?${cleanQuery}` : ""}`;
  } catch {
    // If parsing fails, do basic regex stripping
    return rawUrlOrPath.replace(/([?&])(token|password|code|email|phone)=[^&]*/gi, "");
  }
}

/**
 * Hashes an IP address with a rotating monthly salt for privacy compliance (GDPR/UAE).
 * Never returns or stores the raw IP address.
 */
export function hashIpAddress(rawIp: string | null | undefined): string {
  if (!rawIp || rawIp === "Unknown") return "anonymous";

  // Use a rotating monthly salt
  const now = new Date();
  const monthlySalt = process.env.ANALYTICS_SALT || `knotiq_privacy_salt_${now.getFullYear()}_${now.getMonth() + 1}`;

  return crypto
    .createHmac("sha256", monthlySalt)
    .update(rawIp)
    .digest("hex")
    .substring(0, 32);
}

/**
 * Extracts and maps edge geolocation headers.
 * Resolves specific UAE Emirates for UAE visitors.
 */
export function parseEdgeGeo(headersList: { get: (key: string) => string | null }): {
  country: string;
  region: string;
  city: string;
} {
  const country =
    headersList.get("x-vercel-ip-country") ||
    headersList.get("cf-ipcountry") ||
    headersList.get("x-country-code") ||
    "Global";

  const rawRegion =
    headersList.get("x-vercel-ip-country-region") ||
    headersList.get("cf-region") ||
    "Unknown";

  const rawCity =
    headersList.get("x-vercel-ip-city") ||
    headersList.get("cf-ipcity") ||
    "Unknown";

  let region = rawRegion;
  let city = rawCity;

  // UAE Emirates Resolution
  if (country.toUpperCase() === "AE") {
    const combined = `${rawRegion} ${rawCity}`.toLowerCase();
    if (combined.includes("dubai") || combined.includes("dxb")) {
      region = "Dubai";
    } else if (combined.includes("abu dhabi") || combined.includes("auh")) {
      region = "Abu Dhabi";
    } else if (combined.includes("sharjah") || combined.includes("shj")) {
      region = "Sharjah";
    } else if (combined.includes("ajman") || combined.includes("ajm")) {
      region = "Ajman";
    } else if (combined.includes("ras al khaimah") || combined.includes("rak")) {
      region = "Ras Al Khaimah";
    } else if (combined.includes("fujairah") || combined.includes("fuj")) {
      region = "Fujairah";
    } else if (combined.includes("umm al quwain") || combined.includes("uaq")) {
      region = "Umm Al Quwain";
    }
  }

  return {
    country: country.toUpperCase(),
    region,
    city,
  };
}
