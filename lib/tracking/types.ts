/**
 * Knotiq Rugs - First-Party Analytics Event Type Definitions
 * Complete tracking specification adhering to consent & privacy rules.
 */

export type TrackingEventName =
  | "page_view"
  | "product_view"
  | "product_image_zoom"
  | "video_play"
  | "search"
  | "filter_used"
  | "collection_view"
  | "size_selected"
  | "shape_selected"
  | "size_guide_opened"
  | "room_size_entered"
  | "size_recommended"
  | "use_size_clicked"
  | "swatch_order_clicked"
  | "room_preview_clicked"
  | "add_to_quote_list"
  | "wishlist_add"
  | "wishlist_remove"
  | "whatsapp_click"
  | "quote_request_submitted"
  | "custom_inquiry_submitted"
  | "newsletter_signup"
  | "catalogue_request"
  | "trade_application_submitted"
  | "scroll_depth"
  | "time_on_page"
  | "outbound_click"
  | "error_404"
  | "recently_viewed_card_click";

export type TrafficChannel =
  | "direct"
  | "organic"
  | "social"
  | "paid"
  | "email"
  | "referral"
  | "ai_assistant";

export interface EventProperties {
  // Page View
  path?: string;
  title?: string;
  referrer?: string;
  isLandingPage?: boolean;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;

  // Product View & Interactions
  productId?: string;
  productName?: string;
  slug?: string;
  collection?: string;
  construction?: string;
  shape?: string;
  size?: string;
  placement?: string;
  source?: string;

  // Search & Catalog
  query?: string;
  resultsCount?: number;
  filters?: Record<string, string | number | boolean | string[]>;

  // Room Size Guide
  roomType?: string;
  roomLengthCm?: number;
  roomWidthCm?: number;
  recommendedSize?: string;
  recommendedGrade?: string;
  furnitureLayout?: string;

  // Media
  videoTitle?: string;
  zoomLevel?: number;

  // Engagement
  depthPercent?: 25 | 50 | 75 | 100;
  engagedTimeSeconds?: number;
  outboundUrl?: string;

  // General / Extensible (no personal contact data)
  [key: string]: unknown;
}

export interface ClientEnrichedPayload {
  eventId: string; // Client-generated UUID for deduplication / idempotency
  eventName: TrackingEventName;
  eventProps: EventProperties;
  timestamp: string; // ISO 8601
  path: string;
  referrer?: string;
  screenResolution?: string;
  language?: string;
  currency?: string;
  sessionId?: string;
  visitorId?: string; // Present only if analytics consent granted
}

export interface ServerEnrichedEvent extends ClientEnrichedPayload {
  userId?: string | null;
  trafficChannel: TrafficChannel;
  device: string;
  browser: string;
  os: string;
  country: string;
  region: string;
  city: string;
  isBot: boolean;
  botName?: string;
}

export interface TrackingBatchPayload {
  events: ClientEnrichedPayload[];
  sentAt: string;
}
