"use client";

/**
 * Knotiq Rugs - Locale-Aware Navigation Utilities
 * Provides helpers for internal routing, path localization, Link, and router actions.
 */

import React from "react";
import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import {
  useRouter as useNextRouter,
  usePathname as useNextPathname,
  redirect as nextRedirect,
} from "next/navigation";
import { type Locale, DEFAULT_LOCALE } from "./config";

import { getLocalizedPath, stripLocaleFromPath } from "./paths";
export { getLocalizedPath, stripLocaleFromPath };

/**
 * Hook to retrieve the current locale directly from the pathname.
 */
export function usePathLocale(): Locale {
  const pathname = useNextPathname() || "/";
  return stripLocaleFromPath(pathname).locale;
}

export interface LocalizedLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof NextLinkProps>,
    NextLinkProps {
  locale?: Locale;
  children?: React.ReactNode;
}

/**
 * Locale-aware Link component.
 * Automatically prepends the current locale if non-default and not already prefixed.
 */
export const Link = React.forwardRef<HTMLAnchorElement, LocalizedLinkProps>(function Link(
  { href, locale: explicitLocale, prefetch = false, ...props },
  ref
) {
  const currentLocale = usePathLocale();
  const targetLocale = explicitLocale || currentLocale;

  let hrefString: string;
  if (typeof href === "string") {
    hrefString = getLocalizedPath(href, targetLocale);
  } else if (typeof href === "object" && href.pathname) {
    hrefString = getLocalizedPath(href.pathname, targetLocale);
    if (href.query) {
      const searchParams = new URLSearchParams(
        typeof href.query === "string" ? href.query : Object.entries(href.query).map(([k, v]) => [k, String(v)])
      );
      hrefString += `?${searchParams.toString()}`;
    }
    if (href.hash) {
      hrefString += href.hash;
    }
  } else {
    hrefString = String(href);
  }

  return <NextLink ref={ref} href={hrefString} prefetch={prefetch} {...props} />;
});

/**
 * Locale-aware useRouter hook.
 * router.push('/rugs') will navigate to '/ar/rugs' if active locale is 'ar'.
 */
export function useRouter() {
  const router = useNextRouter();
  const currentLocale = usePathLocale();

  return {
    ...router,
    push: (href: string, options?: Parameters<typeof router.push>[1]) => {
      return router.push(getLocalizedPath(href, currentLocale), options);
    },
    replace: (href: string, options?: Parameters<typeof router.replace>[1]) => {
      return router.replace(getLocalizedPath(href, currentLocale), options);
    },
  };
}

/**
 * Locale-aware redirect helper for Server Components and Server Actions.
 */
export function redirect(path: string, locale: Locale = DEFAULT_LOCALE): never {
  return nextRedirect(getLocalizedPath(path, locale));
}
