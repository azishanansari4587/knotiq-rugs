/**
 * Google Consent Mode v2 & Microsoft Clarity Cookie Consent Configuration
 * Site: knotiqrugs.com
 */

export const CONSENT_COOKIE_KEY = "knotiq_consent_v1";
export const CONSENT_VERSION = 1; // Bump to re-prompt users if cookie policy changes
export const CONSENT_EVENT_NAME = "consent_updated";
export const OPEN_SETTINGS_EVENT = "knotiq:open-cookie-settings";

export interface UserConsentState {
  version: number;
  timestamp: number;
  analytics: boolean;
  marketing: boolean;
}

/**
 * Default Consent Settings according to Google Consent Mode v2 specification
 * All denied by default for maximum privacy compliance (EEA/UK/US/Global)
 */
export const DEFAULT_CONSENT_SETTINGS = {
  ad_storage: "denied" as const,
  ad_user_data: "denied" as const,
  ad_personalization: "denied" as const,
  analytics_storage: "denied" as const,
  functionality_storage: "granted" as const,
  security_storage: "granted" as const,
  wait_for_update: 500,
};

/**
 * Region-specific settings (can be leveraged in middleware or edge functions if geo-targeting is added)
 */
export const REGION_CONSENT_CONFIG = {
  default: {
    name: "Global (Safe Default)",
    analytics: false,
    marketing: false,
    strictOptIn: true,
  },
  eea_uk: {
    name: "European Economic Area & UK (GDPR Compliant)",
    analytics: false,
    marketing: false,
    strictOptIn: true,
  },
  us: {
    name: "United States (CCPA / CPRA Compliant)",
    analytics: false,
    marketing: false,
    strictOptIn: false,
  },
  uae: {
    name: "United Arab Emirates (UAE Federal Privacy Compliant)",
    analytics: false,
    marketing: false,
    strictOptIn: true,
  },
};

/**
 * Clear Microsoft Clarity tracking cookies when consent is rejected or revoked
 */
export function clearClarityCookies() {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const cookiesToClear = ["_clck", "_clsk", "CLID", "MUID", "MR", "ANONCHK"];
  const hostname = window.location?.hostname || "";
  const domainParts = hostname ? hostname.split(".") : [];

  cookiesToClear.forEach((name) => {
    // Current path
    document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0;`;
    // Current hostname
    document.cookie = `${name}=; Path=/; Domain=${hostname}; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0;`;

    // Root domain for subdomains (e.g., .knotiqrugs.com)
    if (domainParts.length >= 2) {
      const rootDomain = "." + domainParts.slice(-2).join(".");
      document.cookie = `${name}=; Path=/; Domain=${rootDomain}; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0;`;
    }
  });
}

/**
 * Read saved user consent from localStorage (client-side only)
 */
export function getSavedConsent(): UserConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_COOKIE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserConsentState;
    if (parsed && parsed.version === CONSENT_VERSION) {
      return parsed;
    }
  } catch (error) {
    console.warn("Could not read cookie consent from localStorage:", error);
  }
  return null;
}

/**
 * Single Unified Consent Dispatcher:
 * Synchronizes Google Consent Mode v2 and Microsoft Clarity Consent v2 simultaneously.
 */
export function applyConsent({
  analytics,
  marketing,
}: {
  analytics: boolean;
  marketing: boolean;
}) {
  if (typeof window === "undefined") return;

  // 1. --- Google Consent Mode v2 Update ---
  const googleConsent = {
    analytics_storage: analytics ? "granted" : "denied",
    ad_storage: marketing ? "granted" : "denied",
    ad_user_data: marketing ? "granted" : "denied",
    ad_personalization: marketing ? "granted" : "denied",
  };

  if (typeof (window as any).gtag === "function") {
    (window as any).gtag("consent", "update", googleConsent);
  } else {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push(["consent", "update", googleConsent]);
  }

  // 2. --- Microsoft Clarity Consent v2 Update ---
  // Ensure stub exists if script hasn't fully loaded
  (window as any).clarity =
    (window as any).clarity ||
    function () {
      ((window as any).clarity.q = (window as any).clarity.q || []).push(
        arguments
      );
    };

  (window as any).clarity("consentv2", {
    ad_Storage: marketing ? "granted" : "denied",
    analytics_Storage: analytics ? "granted" : "denied",
  });

  // 3. --- Clear Clarity & First-Party Visitor Cookies on Reject / Analytics Denied ---
  if (!analytics) {
    clearClarityCookies();
    if (typeof document !== "undefined") {
      document.cookie = "knotiq_visitor_id=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0;";
    }
  }

  // 4. --- GTM / Custom Analytics event push ---
  (window as any).dataLayer = (window as any).dataLayer || [];
  (window as any).dataLayer.push({
    event: CONSENT_EVENT_NAME,
    consent_analytics: analytics,
    consent_marketing: marketing,
  });

  window.dispatchEvent(
    new CustomEvent(CONSENT_EVENT_NAME, {
      detail: { analytics, marketing },
    })
  );
}

/**
 * Backward-compatible wrapper for applyConsent
 */
export function applyConsentToGtag(analytics: boolean, marketing: boolean) {
  applyConsent({ analytics, marketing });
}

/**
 * Persist consent choices to localStorage and notify Google + Clarity
 */
export function saveConsent(analytics: boolean, marketing: boolean): UserConsentState {
  const consentState: UserConsentState = {
    version: CONSENT_VERSION,
    timestamp: Date.now(),
    analytics,
    marketing,
  };

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CONSENT_COOKIE_KEY, JSON.stringify(consentState));
    } catch (e) {
      console.warn("Could not persist cookie consent to localStorage:", e);
    }

    applyConsent({ analytics, marketing });
  }

  return consentState;
}

/**
 * Open the cookie preferences modal from anywhere (Footer, Privacy Policy, etc.)
 */
export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT));
  }
}
