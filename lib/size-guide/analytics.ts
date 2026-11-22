/**
 * Analytics tracking for Room Size Guide events
 * Safe for SSR, GTM dataLayer, and Google tag (gtag)
 */

export type SizeGuideAnalyticsEvent =
  | "size_guide_opened"
  | "room_size_entered"
  | "size_recommended"
  | "use_size_clicked"
  | "quote_clicked";

export interface AnalyticsPayload {
  product_id?: string;
  product_name?: string;
  room_type?: string;
  room_length?: number;
  room_width?: number;
  unit?: string;
  recommended_size?: string;
  selected_size?: string;
  tier?: string;
  layout?: string;
  [key: string]: unknown;
}

export function trackSizeGuideEvent(
  event: SizeGuideAnalyticsEvent,
  payload: AnalyticsPayload = {}
): void {
  if (typeof window === "undefined") return;

  try {
    const eventData = {
      event,
      timestamp: new Date().toISOString(),
      ...payload,
    };

    // 1. Push to dataLayer (Google Tag Manager)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).dataLayer = (window as any).dataLayer || [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).dataLayer.push(eventData);

    // 2. Direct gtag event call if available
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (typeof (window as any).gtag === "function") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).gtag("event", event, payload);
    }
  } catch (err) {
    // Fail silently in production
    if (process.env.NODE_ENV !== "production") {
      console.warn("[SizeGuideAnalytics]", event, err);
    }
  }
}
