import { type Locale, DEFAULT_LOCALE, isValidLocale } from "./config";

/**
 * Strips supported locale prefixes from a pathname.
 * e.g. '/ar/rugs' -> { locale: 'ar', cleanPath: '/rugs' }
 * e.g. '/rugs' -> { locale: 'en', cleanPath: '/rugs' }
 */
export function stripLocaleFromPath(pathname: string): {
  locale: Locale;
  cleanPath: string;
} {
  if (!pathname || pathname === "/") {
    return { locale: DEFAULT_LOCALE, cleanPath: "/" };
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0 && isValidLocale(segments[0])) {
    const locale = segments[0] as Locale;
    const cleanSegments = segments.slice(1);
    const cleanPath = cleanSegments.length === 0 ? "/" : `/${cleanSegments.join("/")}`;
    return { locale, cleanPath };
  }

  return { locale: DEFAULT_LOCALE, cleanPath: pathname.startsWith("/") ? pathname : `/${pathname}` };
}

/**
 * Returns a localized path string.
 * Rule: Default locale ('en') has NO prefix (/rugs).
 * Non-default locales have prefix (e.g. /ar/rugs, /en-XA/rugs).
 */
export function getLocalizedPath(path: string, targetLocale: Locale = DEFAULT_LOCALE): string {
  // If external URL, mailto, tel, or hash-only, do not modify
  if (
    !path ||
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("mailto:") ||
    path.startsWith("tel:") ||
    path.startsWith("#")
  ) {
    return path;
  }

  // Preserve query string and hash
  const [pathnameAndQuery, hash] = path.split("#");
  const [pathname, search] = pathnameAndQuery.split("?");

  // If path is an admin or API route, never add locale prefix
  if (pathname.startsWith("/admin") || pathname.startsWith("/api")) {
    return path;
  }

  // Strip any existing locale prefix
  const { cleanPath } = stripLocaleFromPath(pathname);

  // Default locale gets clean no-prefix path
  let localizedPath = cleanPath || "/";
  if (targetLocale !== DEFAULT_LOCALE) {
    localizedPath = cleanPath === "/" ? `/${targetLocale}` : `/${targetLocale}${cleanPath}`;
  }

  if (search) {
    localizedPath += `?${search}`;
  }
  if (hash) {
    localizedPath += `#${hash}`;
  }

  return localizedPath;
}
