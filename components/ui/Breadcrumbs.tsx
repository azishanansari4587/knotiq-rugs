import React from "react";
import Link from "next/link";
import { SITE_URL } from "@/lib/seo";

export interface BreadcrumbItem {
  name: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  locale?: string;
  className?: string;
  renderJsonLd?: boolean;
}

/**
 * Normalizes an internal path with the current active locale.
 * Default locale ('en') has no prefix; other locales are prefixed with /${locale}.
 */
function resolveLocaleHref(href: string, locale?: string): string {
  if (!href) return "";
  if (href.startsWith("http://") || href.startsWith("https://")) return href;

  const cleanPath = href.startsWith("/") ? href : `/${href}`;
  if (!locale || locale === "en") {
    return cleanPath;
  }

  // If already prefixed with /${locale}, don't duplicate
  if (cleanPath === `/${locale}` || cleanPath.startsWith(`/${locale}/`)) {
    return cleanPath;
  }

  return cleanPath === "/" ? `/${locale}` : `/${locale}${cleanPath}`;
}

/**
 * Unified Breadcrumbs Component for Knotiq Rugs.
 * Ensures 100% data parity between visible UI breadcrumbs and JSON-LD BreadcrumbList schema.
 */
export default function Breadcrumbs({
  items,
  locale = "en",
  className = "",
  renderJsonLd = true,
}: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  // Build JSON-LD BreadcrumbList from the exact same item definitions
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => {
      let itemUrl = SITE_URL;
      if (item.href) {
        if (item.href.startsWith("http://") || item.href.startsWith("https://")) {
          itemUrl = item.href;
        } else {
          const localizedPath = resolveLocaleHref(item.href, locale);
          itemUrl = localizedPath === "/" ? SITE_URL : `${SITE_URL}${localizedPath}`;
        }
      }

      return {
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        ...(item.href ? { item: itemUrl } : {}),
      };
    }),
  };

  const jsonLdString = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      {renderJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString }}
        />
      )}

      <nav
        aria-label="Breadcrumb"
        className={`flex items-center text-xs text-stone-500 font-sans ${className}`}
      >
        <ol className="flex items-center gap-1.5 flex-wrap list-none p-0 m-0">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            const resolvedHref = item.href ? resolveLocaleHref(item.href, locale) : undefined;

            return (
              <li key={index} className="inline-flex items-center gap-1.5">
                {index > 0 && (
                  <span
                    className="text-stone-300 select-none text-[10px]"
                    aria-hidden="true"
                  >
                    /
                  </span>
                )}
                {isLast || !resolvedHref ? (
                  <span
                    className="text-stone-900 font-medium truncate max-w-[200px] sm:max-w-[320px]"
                    aria-current="page"
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={resolvedHref}
                    className="hover:text-stone-900 transition-colors underline-offset-2 hover:underline"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

