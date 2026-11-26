"use client";

import { TrackingEventName, EventProperties, ClientEnrichedPayload } from "./types";
import {
  hasAnalyticsConsent,
  hasMarketingConsent,
  getOrCreateVisitorId,
  getOrCreateSessionId,
} from "./consent";

// In-memory dispatch queue
let eventQueue: ClientEnrichedPayload[] = [];
let dispatchTimer: NodeJS.Timeout | null = null;
const BATCH_INTERVAL_MS = 2500; // 2.5 seconds debounce

/**
 * Strips any accidental PII (email, phone, long strings) from event properties.
 */
function sanitizeEventProps(props: EventProperties): EventProperties {
  const clean: EventProperties = {};
  for (const [key, value] of Object.entries(props)) {
    const lowerKey = key.toLowerCase();
    if (
      lowerKey.includes("password") ||
      lowerKey.includes("token") ||
      lowerKey.includes("secret") ||
      lowerKey.includes("card") ||
      lowerKey.includes("email") ||
      lowerKey.includes("phone")
    ) {
      continue; // Exclude form text contents
    }
    clean[key] = value;
  }
  return clean;
}

/**
 * Dispatches queued events via navigator.sendBeacon or fetch keepalive.
 */
function flushQueue() {
  if (typeof window === "undefined" || eventQueue.length === 0) {
    return;
  }

  const batch = [...eventQueue];
  eventQueue = [];

  if (dispatchTimer) {
    clearTimeout(dispatchTimer);
    dispatchTimer = null;
  }

  const payload = JSON.stringify({
    events: batch,
    sentAt: new Date().toISOString(),
  });

  const endpoint = "/api/track";

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      const sent = navigator.sendBeacon(endpoint, blob);
      if (!sent) {
        // Fallback to fetch
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } else {
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-blocking catch
  }
}

/**
 * Consolidated third-party tag forwarder.
 * Forwards consented events to GA4 and Meta without duplicate script tags.
 */
function forwardToThirdParties(eventName: string, props: EventProperties) {
  if (typeof window === "undefined") return;

  // 1. Google Analytics 4 (Consented Analytics)
  if (hasAnalyticsConsent() && (window as any).gtag) {
    try {
      (window as any).gtag("event", eventName, props);
    } catch {
      // Ignore
    }
  }

  // 2. Meta Pixel (Consented Marketing)
  if (hasMarketingConsent() && (window as any).fbq) {
    try {
      if (eventName === "page_view") {
        (window as any).fbq("track", "PageView");
      } else if (eventName === "product_view") {
        (window as any).fbq("track", "ViewContent", { content_ids: [props.productId] });
      } else if (eventName === "quote_request_submitted" || eventName === "custom_inquiry_submitted") {
        (window as any).fbq("track", "Lead");
      }
    } catch {
      // Ignore
    }
  }
}

/**
 * Primary First-Party Tracking Function
 * Usage: track("size_guide_opened", { productId: "...", roomType: "Living Room" })
 */
export function track(eventName: TrackingEventName, props: EventProperties = {}): void {
  if (typeof window === "undefined") return;

  const visitorId = getOrCreateVisitorId();
  const sessionId = getOrCreateSessionId();
  const cleanProps = sanitizeEventProps(props);

  const payload: ClientEnrichedPayload = {
    eventId: crypto.randomUUID(),
    eventName,
    eventProps: cleanProps,
    timestamp: new Date().toISOString(),
    path: window.location.pathname + window.location.search,
    referrer: document.referrer || undefined,
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language || undefined,
    sessionId,
    visitorId: visitorId || undefined,
  };

  eventQueue.push(payload);

  // Consolidate third-party events
  forwardToThirdParties(eventName, cleanProps);

  // Schedule batched transmission on idle
  if (!dispatchTimer) {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(() => {
        dispatchTimer = setTimeout(flushQueue, BATCH_INTERVAL_MS);
      });
    } else {
      dispatchTimer = setTimeout(flushQueue, BATCH_INTERVAL_MS);
    }
  }
}

/**
 * Initializes automatic background listeners:
 * - Scroll depth milestones (25%, 50%, 75%, 100%)
 * - Engaged time on page
 * - Page unload flush
 */
export function initAutoTracking(): () => void {
  if (typeof window === "undefined") return () => {};

  // Flush on visibility change / page hide
  const handleVisibilityOrUnload = () => {
    if (document.visibilityState === "hidden") {
      flushQueue();
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityOrUnload);
  window.addEventListener("pagehide", flushQueue);
  window.addEventListener("beforeunload", flushQueue);

  // Scroll depth tracking
  const milestonesReached = new Set<number>();
  const handleScroll = () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight <= 0) return;
    const currentPercent = Math.round((window.scrollY / scrollHeight) * 100);

    const milestones = [25, 50, 75, 100] as const;
    for (const m of milestones) {
      if (currentPercent >= m && !milestonesReached.has(m)) {
        milestonesReached.add(m);
        track("scroll_depth", { depthPercent: m });
      }
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });

  // Engaged time accumulator
  let startTime = Date.now();
  let accumulatedEngagedSec = 0;
  const timeInterval = setInterval(() => {
    if (document.visibilityState === "visible") {
      accumulatedEngagedSec += 5;
      // Send engagement heartbeat every 30s
      if (accumulatedEngagedSec > 0 && accumulatedEngagedSec % 30 === 0) {
        track("time_on_page", { engagedTimeSeconds: accumulatedEngagedSec });
      }
    }
  }, 5000);

  return () => {
    document.removeEventListener("visibilitychange", handleVisibilityOrUnload);
    window.removeEventListener("pagehide", flushQueue);
    window.removeEventListener("beforeunload", flushQueue);
    window.removeEventListener("scroll", handleScroll);
    clearInterval(timeInterval);
  };
}
