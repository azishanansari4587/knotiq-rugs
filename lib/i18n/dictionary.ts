/**
 * Knotiq Rugs - Dictionary Loader & Translation Resolvers
 * Implements per-namespace lazy loading, English fallback, interpolation, and pseudo-localization.
 */

import { type Locale, DEFAULT_LOCALE, isValidLocale } from "./config";
import { pseudoLocalizeDictionary } from "./pseudo";

export type Namespace =
  | "common"
  | "nav"
  | "footer"
  | "home"
  | "shop"
  | "product"
  | "cart"
  | "checkout"
  | "auth"
  | "account"
  | "orders"
  | "blog"
  | "trade"
  | "forms"
  | "errors"
  | "seo"
  | "emails";

export type Messages = Record<string, unknown>;

/**
 * Loads a specific namespace dictionary for a given locale.
 */
async function loadNamespace(locale: Locale, ns: Namespace): Promise<Messages> {
  // If requesting pseudo-localization (en-XA), load English and transform
  if (locale === "en-XA") {
    const enDict = await loadNamespace("en", ns);
    return pseudoLocalizeDictionary(enDict);
  }

  try {
    if (locale === "ar") {
      const mod = await import(`./messages/ar/${ns}.json`);
      return mod.default || mod;
    }
  } catch {
    // Falls through to English fallback
  }

  try {
    const mod = await import(`./messages/en/${ns}.json`);
    return mod.default || mod;
  } catch {
    return {};
  }
}

/**
 * Recursively deep merges two objects, using fallback for missing keys.
 */
function deepMergeWithFallback(target: Messages, fallback: Messages): Messages {
  const result: Messages = { ...fallback, ...target };
  for (const key of Object.keys(fallback)) {
    const fallbackVal = fallback[key];
    const targetVal = target?.[key];
    if (
      typeof fallbackVal === "object" &&
      fallbackVal !== null &&
      !Array.isArray(fallbackVal)
    ) {
      result[key] = deepMergeWithFallback(
        (targetVal && typeof targetVal === "object" ? targetVal : {}) as Messages,
        fallbackVal as Messages
      );
    } else if (result[key] === undefined || result[key] === null || result[key] === "") {
      result[key] = fallbackVal;
    }
  }
  return result;
}

/**
 * Loads dictionary for the specified locale and requested namespaces.
 * Automatically deep-merges with English fallback for any missing keys.
 */
export async function getDictionary(
  locale: Locale = DEFAULT_LOCALE,
  namespaces: Namespace[] = ["common", "nav", "footer"]
): Promise<Messages> {
  const targetLocale = isValidLocale(locale) ? locale : DEFAULT_LOCALE;
  const mergedDict: Messages = {};

  for (const ns of namespaces) {
    const targetNsDict = await loadNamespace(targetLocale, ns);
    const fallbackNsDict =
      targetLocale !== DEFAULT_LOCALE && targetLocale !== "en-XA"
        ? await loadNamespace(DEFAULT_LOCALE, ns)
        : targetNsDict;

    mergedDict[ns] = deepMergeWithFallback(targetNsDict, fallbackNsDict);
  }

  return mergedDict;
}

/**
 * Safe interpolation replacing {key} placeholders with provided values.
 */
export function interpolate(text: string, params?: Record<string, string | number>): string {
  if (!text || !params) return text;
  return text.replace(/\{(\w+)\}/g, (_, key) => {
    return params[key] !== undefined ? String(params[key]) : `{${key}}`;
  });
}

/**
 * Creates a translation function scoped to a specific namespace.
 */
export function createTranslator(messages: Messages, namespace?: Namespace) {
  const root = (namespace ? messages[namespace] || {} : messages) as Record<string, unknown>;

  return function t(key: string, params?: Record<string, string | number>): string {
    const parts = key.split(".");
    let current: unknown = root;

    for (const part of parts) {
      if (current && typeof current === "object" && part in (current as Record<string, unknown>)) {
        current = (current as Record<string, unknown>)[part];
      } else {
        // Missing key: in development, warn
        if (process.env.NODE_ENV !== "production") {
          console.warn(`[i18n Warning]: Missing translation key "${namespace ? `${namespace}.${key}` : key}"`);
        }
        return key;
      }
    }

    if (typeof current === "string") {
      return interpolate(current, params);
    }

    return key;
  };
}
