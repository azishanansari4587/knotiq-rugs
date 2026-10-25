"use client";

import Link from "next/link";
import { trackProductClick } from "@/actions/blog-public";
import { getSavedConsent } from "@/lib/consent-config";
import { ComponentProps } from "react";

interface TrackedProductLinkProps extends ComponentProps<typeof Link> {
  productSlug: string;
  source?: string;
}

/**
 * Client link that triggers click-through tracking if the visitor
 * has accepted cookies/analytics in the consent banner.
 */
export default function TrackedProductLink({
  productSlug,
  source = "blog",
  onClick,
  children,
  ...props
}: TrackedProductLinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    try {
      const consent = getSavedConsent();
      if (consent?.analytics) {
        trackProductClick(productSlug, source).catch(() => {});
      }
    } catch {
      // ignore
    }
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <Link {...props} onClick={handleClick}>
      {children}
    </Link>
  );
}
