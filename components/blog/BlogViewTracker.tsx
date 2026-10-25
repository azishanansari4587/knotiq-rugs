"use client";

import { useEffect, useRef } from "react";
import { trackPostView } from "@/actions/blog-public";

/** Respects consent: only fires if 'analytics' key is 'granted' in localStorage */
export default function BlogViewTracker({ postId }: { postId: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    // Respect consent banner — check localStorage key set by CookieConsent component
    const consent = (() => {
      try {
        return localStorage.getItem("cookie_consent");
      } catch {
        return null;
      }
    })();
    // Only track if user accepted analytics (value is 'all' or includes 'analytics')
    if (consent === "all" || consent === "analytics") {
      tracked.current = true;
      const search = typeof window !== "undefined" ? window.location.search : "";
      const params = new URLSearchParams(search);
      const utmSource = params.get("utm_source") || undefined;
      trackPostView(postId, utmSource).catch(() => {});
    }
  }, [postId]);

  return null;
}
