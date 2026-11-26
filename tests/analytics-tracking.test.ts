import test from "node:test";
import assert from "node:assert/strict";
import { detectBot } from "../lib/tracking/bot-filter";
import {
  determineTrafficChannel,
  sanitizeUrlPath,
  hashIpAddress,
  parseEdgeGeo,
} from "../lib/tracking/enrich";
import {
  inMemoryAnalyticsStore,
  persistAnalyticsEvents,
  executeRetentionCleanup,
  deleteVisitorRecords,
} from "../lib/tracking/db";
import { ServerEnrichedEvent } from "../lib/tracking/types";

test("Analytics - Bot Detection Filter", async (t) => {
  await t.test("identifies known search engines, crawlers and test runners", () => {
    assert.equal(detectBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)").isBot, true);
    assert.equal(detectBot("Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)").isBot, true);
    assert.equal(detectBot("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/119.0.0.0").isBot, true);
    assert.equal(detectBot("Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)").isBot, true);
    assert.equal(detectBot("curl/8.4.0").isBot, true);
    assert.equal(detectBot("python-requests/2.31.0").isBot, true);
  });

  await t.test("rejects empty or whitespace-only user agent as bot", () => {
    assert.equal(detectBot("").isBot, true);
    assert.equal(detectBot(null).isBot, true);
    assert.equal(detectBot("   ").isBot, true);
  });

  await t.test("allows legitimate human mobile and desktop browsers", () => {
    const desktopChrome =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
    const iphoneSafari =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";

    assert.equal(detectBot(desktopChrome).isBot, false);
    assert.equal(detectBot(iphoneSafari).isBot, false);
  });
});

test("Analytics - Traffic Channel Attribution", async (t) => {
  await t.test("correctly attributes AI Assistants", () => {
    assert.equal(determineTrafficChannel("https://chatgpt.com/", undefined, undefined), "ai_assistant");
    assert.equal(determineTrafficChannel("https://www.perplexity.ai/search", undefined, undefined), "ai_assistant");
    assert.equal(determineTrafficChannel("https://gemini.google.com/", undefined, undefined), "ai_assistant");
  });

  await t.test("attributes Paid traffic from parameters and ad click IDs", () => {
    assert.equal(determineTrafficChannel(undefined, "cpc", "google"), "paid");
    assert.equal(determineTrafficChannel(undefined, "paid", "meta"), "paid");
    assert.equal(determineTrafficChannel(undefined, undefined, undefined, { gclid: "test_gclid_123" }), "paid");
    assert.equal(determineTrafficChannel(undefined, undefined, undefined, { fbclid: "test_fbclid_123" }), "paid");
  });

  await t.test("attributes Organic search engines", () => {
    assert.equal(determineTrafficChannel("https://www.google.com/", undefined, undefined), "organic");
    assert.equal(determineTrafficChannel("https://duckduckgo.com/?q=knotiq+rugs", undefined, undefined), "organic");
    assert.equal(determineTrafficChannel("https://www.bing.com/search", undefined, undefined), "organic");
  });

  await t.test("attributes Social platforms", () => {
    assert.equal(determineTrafficChannel("https://l.instagram.com/", undefined, undefined), "social");
    assert.equal(determineTrafficChannel("https://www.pinterest.com/", undefined, undefined), "social");
    assert.equal(determineTrafficChannel("https://t.co/xyz", undefined, undefined), "social");
  });

  await t.test("attributes Direct and Referral traffic", () => {
    assert.equal(determineTrafficChannel("", undefined, undefined), "direct");
    assert.equal(determineTrafficChannel("https://knotiqrugs.com/collections/heritage", undefined, undefined), "direct");
    assert.equal(determineTrafficChannel("https://architecturaldigest.com/story/rugs", undefined, undefined), "referral");
  });
});

test("Analytics - Privacy & Edge Geolocation", async (t) => {
  await t.test("sanitizes URLs by scrubbing sensitive query params", () => {
    const dirtyUrl = "/checkout?token=secret123&code=482910&email=buyer@luxury.ae&currency=AED";
    const cleaned = sanitizeUrlPath(dirtyUrl);

    assert.equal(cleaned.includes("token="), false);
    assert.equal(cleaned.includes("code="), false);
    assert.equal(cleaned.includes("email="), false);
    assert.equal(cleaned.includes("currency=AED"), true);
  });

  await t.test("hashes IP addresses with rotating salt and never outputs raw IP", () => {
    const rawIp = "185.220.101.5";
    const hash1 = hashIpAddress(rawIp);
    const hash2 = hashIpAddress(rawIp);

    assert.notEqual(hash1, rawIp);
    assert.equal(hash1, hash2); // Deterministic within same month
    assert.equal(hash1.length, 32);
  });

  await t.test("parses edge geo and resolves UAE Emirates correctly", () => {
    const mockHeaders = new Map([
      ["x-vercel-ip-country", "AE"],
      ["x-vercel-ip-country-region", "Dubai"],
      ["x-vercel-ip-city", "Dubai Marina"],
    ]);

    const geo = parseEdgeGeo({
      get: (k) => mockHeaders.get(k) || null,
    });

    assert.equal(geo.country, "AE");
    assert.equal(geo.region, "Dubai");
  });
});

test("Analytics - Retention Cleanup & Visitor Data Deletion", async (t) => {
  // Clear in-memory store for isolated test
  inMemoryAnalyticsStore.events = [];
  inMemoryAnalyticsStore.sessions.clear();

  const now = Date.now();
  const recentEvent: ServerEnrichedEvent = {
    eventId: "ev-recent-1",
    eventName: "page_view",
    eventProps: {},
    timestamp: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
    path: "/collections",
    trafficChannel: "organic",
    device: "Desktop",
    browser: "Chrome",
    os: "Windows",
    country: "AE",
    region: "Dubai",
    city: "Dubai",
    isBot: false,
    visitorId: "visitor-alpha",
  };

  const ancientEvent: ServerEnrichedEvent = {
    eventId: "ev-ancient-1",
    eventName: "page_view",
    eventProps: {},
    timestamp: new Date(now - 450 * 24 * 60 * 60 * 1000).toISOString(), // ~15 months ago (older than 13 mo)
    path: "/about",
    trafficChannel: "direct",
    device: "Mobile",
    browser: "Safari",
    os: "iOS",
    country: "US",
    region: "NY",
    city: "New York",
    isBot: false,
    visitorId: "visitor-beta",
  };

  await persistAnalyticsEvents([recentEvent, ancientEvent]);
  assert.equal(inMemoryAnalyticsStore.events.length, 2);

  // 1. Retention cleanup (13 months)
  const cleanupRes = await executeRetentionCleanup(13);
  assert.equal(cleanupRes.deletedCount, 1);
  assert.equal(inMemoryAnalyticsStore.events.length, 1);
  assert.equal(inMemoryAnalyticsStore.events[0].eventId, "ev-recent-1");

  // 2. Visitor data deletion by ID (GDPR Article 17)
  const deleteRes = await deleteVisitorRecords("visitor-alpha");
  assert.equal(deleteRes.success, true);
  assert.equal(deleteRes.deletedEvents, 1);
  assert.equal(inMemoryAnalyticsStore.events.length, 0);
});

test("Analytics - Funnel & Idempotent Deduplication", async (t) => {
  inMemoryAnalyticsStore.events = [];
  inMemoryAnalyticsStore.sessions.clear();

  const testEvent: ServerEnrichedEvent = {
    eventId: "idempotent-uuid-101",
    eventName: "page_view",
    eventProps: {},
    timestamp: new Date().toISOString(),
    path: "/",
    trafficChannel: "organic",
    device: "Desktop",
    browser: "Chrome",
    os: "Windows",
    country: "AE",
    region: "Dubai",
    city: "Dubai",
    isBot: false,
    sessionId: "sess-1",
    visitorId: "vis-1",
  };

  // Dispatch twice with same eventId
  await persistAnalyticsEvents([testEvent]);
  await persistAnalyticsEvents([testEvent]);

  // Idempotency check: should only store once
  assert.equal(inMemoryAnalyticsStore.events.length, 1);
  assert.equal(inMemoryAnalyticsStore.events[0].eventId, "idempotent-uuid-101");
});

test("Analytics - Consent Lifecycle & Cookie Gating", async (t) => {
  // Setup simulated browser DOM
  const storage = new Map<string, string>();
  let cookieStore = "";

  (global as any).window = {
    location: { hostname: "knotiqrugs.com", protocol: "https:", pathname: "/product/test-rug", search: "" },
    screen: { width: 1440, height: 900 },
    dispatchEvent: () => true,
  };

  (global as any).document = {
    get cookie() {
      return cookieStore;
    },
    set cookie(val: string) {
      if (val.includes("Max-Age=0") || val.includes("Expires=Thu, 01 Jan 1970")) {
        const key = val.split("=")[0].trim();
        const cookies = cookieStore.split(";").map((c) => c.trim()).filter((c) => !c.startsWith(key + "="));
        cookieStore = cookies.join("; ");
      } else {
        const parts = val.split(";")[0].trim();
        cookieStore = cookieStore ? `${cookieStore}; ${parts}` : parts;
      }
    },
  };

  (global as any).localStorage = {
    getItem: (k: string) => storage.get(k) || null,
    setItem: (k: string, v: string) => storage.set(k, String(v)),
    removeItem: (k: string) => storage.delete(k),
    clear: () => storage.clear(),
  };

  Object.defineProperty(globalThis, "navigator", {
    value: {
      language: "en-US",
      doNotTrack: null,
      globalPrivacyControl: false,
    },
    configurable: true,
    writable: true,
  });

  const { hasAnalyticsConsent, getOrCreateVisitorId, VISITOR_COOKIE_KEY } = await import(
    "../lib/tracking/consent"
  );
  const { saveConsent } = await import("../lib/consent-config");

  await t.test("STAGE 1: Before consent - no analytics cookie is created", () => {
    storage.clear();
    cookieStore = "";

    assert.equal(hasAnalyticsConsent(), false);
    const visitorId = getOrCreateVisitorId();
    assert.equal(visitorId, null);
    assert.equal(cookieStore.includes(VISITOR_COOKIE_KEY), false);
  });

  await t.test("STAGE 2: After accepting analytics consent - creates knotiq_visitor_id", () => {
    saveConsent(true, false);

    assert.equal(hasAnalyticsConsent(), true);
    const visitorId = getOrCreateVisitorId();
    assert.ok(visitorId);
    assert.equal(typeof visitorId, "string");
    assert.equal(cookieStore.includes(`${VISITOR_COOKIE_KEY}=${visitorId}`), true);
  });

  await t.test("STAGE 3: Declining after accepting - purges knotiq_visitor_id immediately", () => {
    // User changes cookie preferences to reject all
    saveConsent(false, false);

    assert.equal(hasAnalyticsConsent(), false);
    // Cookie was deleted via max-age=0 / expires=1970
    assert.equal(cookieStore.includes(VISITOR_COOKIE_KEY), false);

    // Subsequent calls return null
    const visitorId = getOrCreateVisitorId();
    assert.equal(visitorId, null);
  });

  await t.test("STAGE 4: Global Privacy Control (GPC) prevents tracking even if consent stored", () => {
    saveConsent(true, false);
    // User has GPC signal enabled
    (global as any).navigator.globalPrivacyControl = true;

    assert.equal(hasAnalyticsConsent(), false);
    const visitorId = getOrCreateVisitorId();
    assert.equal(visitorId, null);

    // Reset GPC
    (global as any).navigator.globalPrivacyControl = false;
  });
});

