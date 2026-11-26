"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { track, initAutoTracking } from "@/lib/tracking/client";
import { CONSENT_EVENT_NAME } from "@/lib/consent-config";
import { getRawRecentlyViewed } from "@/lib/recently-viewed/storage";
import { syncUserRecentlyViewedAction } from "@/actions/recently-viewed";

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);

  // 1. Initialize auto-tracking (scroll depth, engaged time, visibility flush)
  useEffect(() => {
    const cleanup = initAutoTracking();
    return cleanup;
  }, []);

  // 2. Track page_view on initial load and route transitions
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Avoid double firing identical route immediately
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const isLanding = !sessionStorage.getItem("knotiq_visited_session");
    sessionStorage.setItem("knotiq_visited_session", "1");

    track("page_view", {
      path: pathname,
      title: document.title,
      referrer: document.referrer || undefined,
      isLandingPage: isLanding,
    });
  }, [pathname]);

  // 3. Sync guest recently-viewed list on login / session update
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleConsentOrAuthChange = () => {
      const guestItems = getRawRecentlyViewed();
      if (guestItems.length > 0) {
        syncUserRecentlyViewedAction(guestItems).catch(() => {});
      }
    };

    window.addEventListener(CONSENT_EVENT_NAME, handleConsentOrAuthChange);
    // Initial sync check
    handleConsentOrAuthChange();

    return () => {
      window.removeEventListener(CONSENT_EVENT_NAME, handleConsentOrAuthChange);
    };
  }, []);

  return null;
}
