"use client";

import { useEffect, useRef } from "react";
import { trackPostView } from "@/actions/blog-public";
import { getSavedConsent } from "@/lib/consent-config";

/** Respects consent: only fires if 'analytics' is granted */
export default function BlogViewTracker({ postId }: { postId: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    const consent = getSavedConsent();
    if (consent?.analytics) {
      tracked.current = true;
      const search = typeof window !== "undefined" ? window.location.search : "";
      const params = new URLSearchParams(search);
      const utmSource = params.get("utm_source") || undefined;
      trackPostView(postId, utmSource).catch(() => {});
    }
  }, [postId]);

  return null;
}
