/**
 * Consent & Privacy Gatekeeper for Knotiq Rugs Analytics
 * Enforces strict DNT, GPC, and Cookie Consent specifications.
 */

import { getSavedConsent } from "@/lib/consent-config";

export const VISITOR_COOKIE_KEY = "knotiq_visitor_id";
export const SESSION_STORAGE_KEY = "knotiq_session_id";
export const SESSION_TIMESTAMP_KEY = "knotiq_session_last_active";
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 Minutes of inactivity

/**
 * Checks whether user has explicitly enabled Do Not Track (DNT) or Global Privacy Control (GPC).
 */
export function isPrivacySignalActive(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  // 1. Global Privacy Control (GPC)
  if ((navigator as any).globalPrivacyControl === true) {
    return true;
  }

  // 2. Do Not Track (DNT)
  const dnt = navigator.doNotTrack || (window as any).doNotTrack;
  if (dnt === "1" || dnt === "yes") {
    return true;
  }

  return false;
}

/**
 * Checks whether the visitor has explicitly granted Analytics tracking consent.
 * Returns false if DNT/GPC is active or if user did not opt in.
 */
export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;

  // Honor privacy signals immediately
  if (isPrivacySignalActive()) {
    return false;
  }

  const saved = getSavedConsent();
  return Boolean(saved && saved.analytics === true);
}

/**
 * Checks whether the visitor has granted Marketing / Ad pixel consent.
 */
export function hasMarketingConsent(): boolean {
  if (typeof window === "undefined") return false;

  if (isPrivacySignalActive()) {
    return false;
  }

  const saved = getSavedConsent();
  return Boolean(saved && saved.marketing === true);
}

/**
 * Retrieves or establishes the first-party persistent visitor ID.
 * CRITICAL RULE: Created and stored ONLY AFTER analytics consent is granted!
 */
export function getOrCreateVisitorId(): string | null {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }

  // Strictly no identifying cookies before explicit consent
  if (!hasAnalyticsConsent()) {
    return null;
  }

  // 1. Read existing cookie
  const match = document.cookie.match(new RegExp(`(^|;\\s*)${VISITOR_COOKIE_KEY}=([^;]*)`));
  if (match && match[2]) {
    return decodeURIComponent(match[2]);
  }

  // 2. Generate new UUID
  const newVisitorId = crypto.randomUUID();
  const maxAge = 60 * 60 * 24 * 365; // 1 Year
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${VISITOR_COOKIE_KEY}=${encodeURIComponent(
    newVisitorId
  )}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;

  return newVisitorId;
}

/**
 * Manages the 30-minute rolling session ID.
 */
export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") {
    return "ephemeral_session";
  }

  const now = Date.now();
  try {
    const existingSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
    const lastActiveStr = sessionStorage.getItem(SESSION_TIMESTAMP_KEY);
    const lastActive = lastActiveStr ? parseInt(lastActiveStr, 10) : 0;

    if (existingSession && now - lastActive < SESSION_TIMEOUT_MS) {
      sessionStorage.setItem(SESSION_TIMESTAMP_KEY, now.toString());
      return existingSession;
    }

    // Session expired or new session
    const newSessionId = crypto.randomUUID();
    sessionStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
    sessionStorage.setItem(SESSION_TIMESTAMP_KEY, now.toString());
    return newSessionId;
  } catch {
    return "in_memory_session";
  }
}
