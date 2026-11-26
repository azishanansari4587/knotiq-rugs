# Knotiq Rugs - First-Party Analytics & Tracking Plan

**Version:** 1.0  
**Status:** Active  
**Compliance Standards:** GDPR (Article 6 & 17), CCPA/CPRA, UAE Federal Privacy Law, Google Consent Mode v2, Microsoft Clarity Consent v2.

---

## 1. Executive Summary & Principles

The Knotiq Rugs tracking infrastructure is an ultra-lightweight (< 5 KB gzipped), consent-gated, first-party analytics engine. It provides architectural visibility into visitor journeys, room sizing demand patterns, catalog engagement velocity, and lead attribution without degrading Core Web Vitals (LCP, CLS, INP) or compromising visitor privacy.

### Core Privacy Guarantees
1. **Strict Opt-In by Default:** No persistent cookies (`visitor_id`), third-party tags (GA4 / Clarity / Meta), or identifying telemetry are activated for visitors in the UAE, EU, or UK prior to explicit consent.
2. **Zero Raw IP Persistence:** Raw IP addresses are read strictly in-memory from edge headers (`x-vercel-ip-country`, `x-vercel-ip-city`), mapped to geographical regions (including UAE Emirates), and immediately salted and hashed with a rotating monthly key.
3. **Form PII Immunity:** Text inputs (passwords, email addresses, phone numbers, customer notes) are strictly prohibited from event payloads. Only clean IDs and high-level interaction flags are captured.
4. **Do Not Track (DNT) & Global Privacy Control (GPC):** Any active privacy signal emitted by the user's browser immediately disables tracking cookies and suppresses event transmission.
5. **Data Erasure & 13-Month Retention:** Visitors can execute their Right to be Forgotten by submitting their `visitor_id` at `/data-deletion`. All events older than 13 months are automatically purged by scheduled retention jobs.

---

## 2. Identity Architecture

| Identifier | Type | Persistence / Scope | Consent Requirement | Description |
|---|---|---|---|---|
| `visitor_id` | UUID v4 | 1 Year (First-Party Cookie: `knotiq_visitor_id`, SameSite=Lax, Secure) | **Required (`analytics === true`)** | Anonymous, stable identifier for multi-session journey analysis. Strictly omitted if consent is pending or denied. |
| `session_id` | UUID v4 | 30 Minutes of Inactivity (`sessionStorage`) | Cookieless / Ephemeral | Distinguishes distinct browsing visits. Regenerates automatically after 30 minutes of idle time. |
| `user_id` | UUID v4 | Database / Server Session | Authenticated Session | Attached automatically when a customer signs into their Knotiq Rugs account. |

---

## 3. Traffic Channel Attribution Logic

Incoming sessions and landing pages are classified into seven deterministic acquisition channels based on referrer domains and standard UTM parameters:

1. **`paid`**: Matches `utm_medium` in `["cpc", "ppc", "paid", "ad", "cpa", "cpm"]` or presence of click IDs (`gclid`, `fbclid`, `msclkid`, `ttclid`).
2. **`email`**: Matches `utm_medium === "email"` or referrers from webmail providers (`mail.google.com`, `outlook.live.com`).
3. **`ai_assistant`**: Matches referrers or UTM sources from conversational AI systems (`chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `claude.ai`, `copilot.microsoft.com`).
4. **`social`**: Matches referrers from verified social networks (`instagram.com`, `facebook.com`, `pinterest.com`, `linkedin.com`, `twitter.com`, `x.com`, `tiktok.com`, `youtube.com`).
5. **`organic`**: Matches referrers from search engines (`google.`, `bing.`, `duckduckgo.`, `yahoo.`, `baidu.`, `yandex.`, `ecosia.`).
6. **`direct`**: No referrer header present, or internal navigation within `knotiqrugs.com`.
7. **`referral`**: Any third-party editorial publication, architecture blog, or unclassified external backlink.

---

## 4. Complete Event Catalog

All telemetry flows through the single typed dispatcher `track(eventName, props)` and is queued in non-blocking batches via `navigator.sendBeacon("/api/track")` with fallback to `fetch(..., { keepalive: true })`.

| Event Name | Trigger Condition | Properties Captured | Business Purpose |
|---|---|---|---|
| `page_view` | Initial page load and Next.js route transition | `path`, `title`, `referrer`, `isLandingPage`, `utmSource`, `utmMedium`, `utmCampaign` | Core traffic volume and landing page bounce analysis. |
| `product_view` | PDP visible for $\ge 2$ seconds | `productId`, `productName`, `slug`, `collection`, `construction`, `shape` | Product discovery and catalog interest tracking. |
| `product_image_zoom` | User clicks to open zoom view or LightGallery | `productId`, `zoomLevel` | High-intent visual inspection indicator. |
| `video_play` | User initiates loom or craftsmanship video | `videoTitle`, `placement` | Brand storytelling and artisan trust engagement. |
| `search` | User submits text search in catalog header | `query`, `resultsCount` | Demand discovery and unmet keyword analysis. |
| `filter_used` | User applies construction, color, or shape filter | `filters` (facet key-value map) | Catalog navigation preference monitoring. |
| `collection_view` | User opens a specific collection showcase | `collectionSlug`, `collectionName` | Collection-level demand monitoring. |
| `size_selected` | User chooses a specific size chip on PDP | `productId`, `size`, `isCustom` | Stock size preference analysis. |
| `shape_selected` | User switches shape tab (Rectangle, Round, Runner) | `productId`, `shape` | Room geometry demand tracking. |
| `size_guide_opened` | User opens interactive Room Sizing Guide | `productId`, `roomType` | Sizing uncertainty and assistance demand. |
| `room_size_entered` | User inputs room length & width in cm/ft | `roomType`, `roomLengthCm`, `roomWidthCm`, `furnitureLayout` | Architectural floorplan demand analytics. |
| `size_recommended` | Engine calculates recommendation grade | `productId`, `recommendedSize`, `recommendedGrade` | Sizing algorithm effectiveness and stock fit rate. |
| `use_size_clicked` | User clicks "Use this size" from guide | `productId`, `size`, `isCustom` | Guided sizing conversion rate. |
| `swatch_order_clicked` | User opens memo swatch modal or adds swatch | `productId`, `color` | Physical memo strike-off purchase intent. |
| `room_preview_clicked` | User clicks 3D / AR Room Visualizer tool | `productId` | AR/visualizer engagement velocity. |
| `add_to_quote_list` | User adds item to quote list / bag | `productId`, `variantId`, `price`, `quantity` | Pre-conversion intent tracking. |
| `wishlist_add` | User clicks heart icon to save favorite | `productId`, `source` | Consideration and wishlist velocity. |
| `wishlist_remove` | User removes favorite rug | `productId`, `source` | Churn and preference abandonment. |
| `whatsapp_click` | User clicks "Inquire via WhatsApp" or concierge | `productId`, `placement` | High-value conversational trade lead intent. |
| `quote_request_submitted` | User submits customized quote inquiry | `productId`, `source` | High-value conversion milestone (no form PII). |
| `custom_inquiry_submitted` | Bespoke atelier request submitted | `productId`, `source` | Bespoke trade lead conversion milestone. |
| `newsletter_signup` | User enters email into footer newsletter | `placement` | Brand subscriber acquisition (no email logged). |
| `catalogue_request` | User downloads or requests trade lookbook | `catalogueId` | Designer & architect lead generation. |
| `trade_application_submitted` | Designer or wholesale application dispatched | `track` | B2B trade onboarding milestone. |
| `scroll_depth` | Milestone reached: 25%, 50%, 75%, 100% | `depthPercent` (fired once per milestone) | Editorial reading depth and engagement. |
| `time_on_page` | Heartbeat emitted every 30s while tab visible | `engagedTimeSeconds` | True engaged dwell time. |
| `outbound_click` | User clicks external partner or supplier link | `outboundUrl` | External referral monitoring. |
| `error_404` | Visitor lands on retirement / missing page | `path`, `referrer` | Broken link and redirected inventory tracking. |
| `recently_viewed_card_click` | Visitor clicks a recently viewed product card | `productId`, `slug`, `placement` | Re-engagement and cross-sell velocity. |

---

## 5. Storage & Database Schema

The analytics pipeline writes to indexed MySQL models:

1. **`AnalyticsSession`**: Captures session metadata, landing page, acquisition channel, UTM campaign, country, and UAE Emirate.
2. **`AnalyticsEvent`**: Monthly partitioned event log indexed on `[visitor_id, created_at]`, `[session_id]`, and `[event_name, created_at]`. Each event carries a unique client-generated `eventId` ensuring strict idempotency.
3. **`AnalyticsBotHit`**: Log of quarantined search engine spiders, automated crawlers, and headless harnesses.
4. **`UserRecentlyViewed`**: Synchronized list of up to 12 recently viewed products per authenticated customer account.

---

## 6. Admin Analytics Intelligence Dashboard

The role-protected admin intelligence hub is accessible at `/admin/analytics`:

- **Overview:** Real-time "Active Now" counter (5-min window), unique visitor volume, session counts, new vs. returning visitor ratio, and consent opt-in percentage.
- **Acquisition Breakdown:** Channel distribution (highlighting AI Assistants like ChatGPT/Perplexity) and country-level traffic with a dedicated UAE Emirates breakdown card.
- **Conversion Funnel:** Five-stage conversion velocity:
  $$\text{Visit} \longrightarrow \text{Product View} \longrightarrow \text{Size Selected} \longrightarrow \text{Quote/WhatsApp Click} \longrightarrow \text{Enquiry Submitted}$$
- **Catalog Performance:** Product-level view velocity, wishlist additions, quote inquiries, and view-to-enquiry conversion percentage.
- **Lead Attribution:** First-touch channel, last-touch channel, landing page, and catalog browsing history prior to enquiry submission.
- **Size Guide Demand Signals:** Top requested room types, most entered floorplan dimensions, and unmet stock size alerts ("no size fits" counter).
- **Data Export:** Filterable by date range (Today, 7D, 30D, 90D, All) and downloadable via one-click CSV export.
