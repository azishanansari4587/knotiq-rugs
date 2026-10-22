/**
 * Google Enhanced Conversions for Leads & Conversion Event Dispatcher
 * Site: knotiqrugs.com
 *
 * Implements Google tag (gtag.js) Enhanced Conversions specification:
 * - Reads user consent via getSavedConsent()
 * - Strictly gates user_data (email & phone) behind marketing consent (ad_user_data / ad_storage)
 * - Normalizes email (trim + lowercase)
 * - Normalizes phone to E.164 (+[country code][number])
 * - Never pre-hashes: Google Tag automatically applies SHA-256 in-browser
 * - Dispatches 'generate_lead' event for GA4 / Google Ads conversion tracking
 */

import { getSavedConsent } from "./consent-config";

// Map of common ISO-2 country codes to dialing prefixes
const COUNTRY_DIAL_CODES: Record<string, string> = {
  IN: "91",
  US: "1",
  CA: "1",
  GB: "44",
  UK: "44",
  AE: "971",
  SA: "966",
  AU: "61",
  DE: "49",
  FR: "33",
  IT: "39",
  ES: "34",
  NL: "31",
  SG: "65",
  NZ: "64",
  ZA: "27",
  QA: "974",
  KW: "965",
  OM: "968",
  BH: "973",
};

/**
 * Normalizes email address for Google Enhanced Conversions:
 * - Trims leading/trailing whitespace
 * - Converts to lower-case
 * - Validates standard email pattern
 */
export function normalizeEmail(email?: string | null): string | null {
  if (!email || typeof email !== "string") return null;
  const trimmed = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmed) ? trimmed : null;
}

/**
 * Normalizes phone number to E.164 standard (+[country][national_number])
 * Google Ads requirement: Leading '+', followed strictly by 8 to 15 digits.
 * No spaces, dashes, or parentheses.
 */
export function normalizePhoneToE164(
  phone?: string | null,
  countryHint?: string | null
): string | null {
  if (!phone || typeof phone !== "string") return null;

  // 1. Remove all spaces, dashes, dots, parentheses
  let cleaned = phone.trim().replace(/[\s\-\(\)\.]/g, "");
  if (!cleaned) return null;

  // 2. Handle international prefix '00'
  if (cleaned.startsWith("00")) {
    cleaned = "+" + cleaned.slice(2);
  }

  // 3. If already has leading '+'
  if (cleaned.startsWith("+")) {
    const digitsOnly = cleaned.slice(1).replace(/\D/g, "");
    if (digitsOnly.length >= 8 && digitsOnly.length <= 15) {
      return "+" + digitsOnly;
    }
    return null;
  }

  // 4. Digits only
  const digits = cleaned.replace(/\D/g, "");
  if (!digits) return null;

  // If phone input already contains country code (e.g. react-phone-input-2 returns full number with prefix, e.g. '919876543210' or '15551234567')
  // Check if country hint dialing code matches start
  if (countryHint) {
    const hintUpper = countryHint.toUpperCase();
    const dialCode =
      COUNTRY_DIAL_CODES[hintUpper] ||
      (hintUpper.startsWith("+")
        ? hintUpper.replace(/\D/g, "")
        : hintUpper.replace(/\D/g, ""));

    if (dialCode && !digits.startsWith(dialCode)) {
      // Prepend country code
      const combined = dialCode + digits;
      if (combined.length >= 8 && combined.length <= 15) {
        return "+" + combined;
      }
    }
  }

  // If number has 10-15 digits, prepend '+'
  if (digits.length >= 10 && digits.length <= 15) {
    return "+" + digits;
  }

  return null;
}

export interface LeadTrackingPayload {
  email?: string | null;
  phone?: string | null;
  formName: string;
  countryCode?: string | null;
  value?: number;
  currency?: string;
  transactionId?: string;
  additionalParams?: Record<string, any>;
}

/**
 * Tracks lead conversion and safely transmits Google Enhanced Conversions (user_data)
 * ONLY when marketing consent (ad_user_data / ad_storage) has been explicitly granted.
 */
export function trackEnhancedConversionLead({
  email,
  phone,
  formName,
  countryCode,
  value,
  currency = "USD",
  transactionId,
  additionalParams = {},
}: LeadTrackingPayload) {
  if (typeof window === "undefined") return;

  // 1. Check user consent status
  const savedConsent = getSavedConsent();
  const hasMarketingConsent = savedConsent?.marketing === true;

  // 2. Normalize contact data
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhoneToE164(phone, countryCode);

  const userData: { email?: string; phone_number?: string } = {};
  if (normalizedEmail) userData.email = normalizedEmail;
  if (normalizedPhone) userData.phone_number = normalizedPhone;

  const hasUserData = Object.keys(userData).length > 0;

  // 3. Enhanced Conversions (user_data): SEND ONLY IF MARKETING CONSENT IS GRANTED
  if (hasMarketingConsent && hasUserData) {
    // Set user_data for Google Tag (Google automatically SHA-256 hashes this in memory)
    if (typeof (window as any).gtag === "function") {
      (window as any).gtag("set", "user_data", userData);
    } else {
      (window as any).dataLayer = (window as any).dataLayer || [];
      (window as any).dataLayer.push(["set", "user_data", userData]);
    }

    if (process.env.NODE_ENV === "development") {
      console.log(
        "[Enhanced Conversions] user_data sent with marketing consent:",
        {
          hasEmail: !!userData.email,
          hasPhone: !!userData.phone_number,
          formName,
        }
      );
    }
  } else {
    if (process.env.NODE_ENV === "development") {
      console.log(
        "[Enhanced Conversions] user_data omitted. Marketing consent status:",
        hasMarketingConsent ? "granted but no contact data" : "denied / unselected"
      );
    }
  }

  // 4. Build standard 'generate_lead' conversion event
  const leadEventParams: Record<string, any> = {
    form_name: formName,
    currency,
    ...(value !== undefined ? { value } : {}),
    ...(transactionId ? { transaction_id: transactionId } : {}),
    ...additionalParams,
  };

  // Dispatch gtag event
  if (typeof (window as any).gtag === "function") {
    (window as any).gtag("event", "generate_lead", leadEventParams);
  } else {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push(["event", "generate_lead", leadEventParams]);
  }

  // Push to dataLayer for GTM triggers
  (window as any).dataLayer = (window as any).dataLayer || [];
  (window as any).dataLayer.push({
    event: "generate_lead",
    ...leadEventParams,
    enhanced_conversions_attached: hasMarketingConsent && hasUserData,
  });
}
