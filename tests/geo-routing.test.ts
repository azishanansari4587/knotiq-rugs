import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  getStoreSubdomainFromHost,
  getTargetSubdomainForCountry,
  isBotUserAgent,
  isBypassHost,
  LIVE_STORE_SUBDOMAINS,
} from "../lib/geo-routing";
import { buildAlternates } from "../lib/seo";
import { middleware } from "../middleware";

const ORIGINAL_GEO_FLAG = process.env.GEO_REDIRECT_ENABLED;
const ORIGINAL_SUBDOMAIN_NOINDEX = process.env.GEO_SUBDOMAINS_NOINDEX;

afterEach(() => {
  if (ORIGINAL_GEO_FLAG === undefined) {
    delete process.env.GEO_REDIRECT_ENABLED;
  } else {
    process.env.GEO_REDIRECT_ENABLED = ORIGINAL_GEO_FLAG;
  }
  if (ORIGINAL_SUBDOMAIN_NOINDEX === undefined) {
    delete process.env.GEO_SUBDOMAINS_NOINDEX;
  } else {
    process.env.GEO_SUBDOMAINS_NOINDEX = ORIGINAL_SUBDOMAIN_NOINDEX;
  }
});

describe("Geo Routing Config", () => {
  it("maps live countries and returns null for non-live or unmapped countries", () => {
    assert.equal(getTargetSubdomainForCountry("AE"), "ae");
    assert.equal(getTargetSubdomainForCountry("SA"), "ae");
    assert.equal(getTargetSubdomainForCountry("QA"), "ae");
    assert.equal(getTargetSubdomainForCountry("KW"), "ae");
    assert.equal(getTargetSubdomainForCountry("BH"), "ae");
    assert.equal(getTargetSubdomainForCountry("OM"), "ae");
    assert.equal(getTargetSubdomainForCountry("IN"), "in");
    // Non-live stores must return null so visitors stay on www
    assert.equal(getTargetSubdomainForCountry("US"), null);
    assert.equal(getTargetSubdomainForCountry("GB"), null);
    assert.equal(getTargetSubdomainForCountry("CA"), null);
    assert.equal(getTargetSubdomainForCountry("AU"), null);
    // Unmapped countries
    assert.equal(getTargetSubdomainForCountry("DE"), null);
    assert.equal(getTargetSubdomainForCountry(null), null);
  });

  it("identifies search engine, social, and audit bots while ignoring normal in-app browsers", () => {
    const bots = [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
      "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
      "Twitterbot/1.0",
      "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
      "Pinterest/0.2 (+https://www.pinterest.com/bot.html)",
      "WhatsApp/2.23.20.0 A",
      "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
      "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 (compatible; Google-InspectionTool/1.0;)",
      "AdsBot-Google (+http://www.google.com/adsbot.html)",
      "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 PageSpeed/1.0",
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot/0.1)",
      "DuckDuckBot/1.0; (+http://duckduckgo.com/duckduckbot.html)",
      "GPTBot/1.0",
    ];
    for (const ua of bots) {
      assert.equal(isBotUserAgent(ua), true, `Expected bot UA to match: ${ua}`);
    }

    const normalBrowsers = [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0",
      "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21A329 [FBAN/FBIOS;FBAV/440.0.0.0;FBBV/123456;FBMD/iPhone;FBSN/iOS;FBSV/17.0]",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21A329 Instagram 305.0.0.0",
    ];
    for (const ua of normalBrowsers) {
      assert.equal(isBotUserAgent(ua), false, `Expected normal browser UA NOT to match: ${ua}`);
    }
  });

  it("bypasses localhost and Vercel preview domains", () => {
    assert.equal(isBypassHost("localhost:3000"), true);
    assert.equal(isBypassHost("127.0.0.1:3000"), true);
    assert.equal(isBypassHost("knotiq-rugs-git-feat.vercel.app"), true);
    assert.equal(isBypassHost("www.knotiqrugs.com"), false);
    assert.equal(isBypassHost("ae.knotiqrugs.com"), false);
  });

  it("extracts store subdomain from host header", () => {
    assert.equal(getStoreSubdomainFromHost("www.knotiqrugs.com"), "www");
    assert.equal(getStoreSubdomainFromHost("knotiqrugs.com"), "www");
    assert.equal(getStoreSubdomainFromHost("ae.knotiqrugs.com"), "ae");
    assert.equal(getStoreSubdomainFromHost("in.knotiqrugs.com"), "in");
    assert.equal(getStoreSubdomainFromHost("localhost:3000"), "www");
  });

  it("builds hreflang alternates only for live stores plus x-default", () => {
    assert.deepEqual(LIVE_STORE_SUBDOMAINS, ["www", "ae", "in"]);
    const alt = buildAlternates("/", "ar", "ae");
    assert.equal(alt.canonical, "https://ae.knotiqrugs.com/ar");
    assert.equal(alt.languages["en-AE"], "https://ae.knotiqrugs.com");
    assert.equal(alt.languages["ar-AE"], "https://ae.knotiqrugs.com/ar");
    assert.equal(alt.languages["en-SA"], "https://ae.knotiqrugs.com");
    assert.equal(alt.languages["ar-SA"], "https://ae.knotiqrugs.com/ar");
    assert.equal(alt.languages["en-IN"], "https://in.knotiqrugs.com");
    assert.equal(alt.languages["x-default"], "https://www.knotiqrugs.com");
    // Non-live stores excluded from hreflang
    assert.equal(alt.languages["en-US"], undefined);
    assert.equal(alt.languages["en-GB"], undefined);
  });

  it("guarantees full hreflang reciprocity across all live stores and x-default on www", () => {
    const baseline = buildAlternates("/rugs", "en", "www");
    assert.ok(baseline.languages["en-AE"]);
    assert.ok(baseline.languages["ar-AE"]);
    assert.ok(baseline.languages["en-IN"]);
    assert.equal(baseline.languages["x-default"], "https://www.knotiqrugs.com/rugs");

    for (const store of LIVE_STORE_SUBDOMAINS) {
      for (const locale of ["en", "ar"] as const) {
        const current = buildAlternates("/rugs", locale, store);
        assert.deepEqual(
          current.languages,
          baseline.languages,
          `Hreflang map on ${store}/${locale} must match www reciprocally`
        );
      }
    }
  });
});

describe("Middleware Geo Redirect & Rewrites", () => {
  it("does NOT geo-redirect when GEO_REDIRECT_ENABLED is off", async () => {
    delete process.env.GEO_REDIRECT_ENABLED;
    const req = new NextRequest("https://www.knotiqrugs.com/", {
      headers: {
        host: "www.knotiqrugs.com",
        "x-forwarded-proto": "https",
        "x-vercel-ip-country": "SA",
        "user-agent": "Mozilla/5.0",
      },
    });
    const res = await middleware(req);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("location"), null);
  });

  it("redirects mapped country on www with 307 and Cache-Control: private, no-store when enabled", async () => {
    process.env.GEO_REDIRECT_ENABLED = "true";
    const req = new NextRequest("https://www.knotiqrugs.com/rugs?size=8x10", {
      headers: {
        host: "www.knotiqrugs.com",
        "x-forwarded-proto": "https",
        "x-vercel-ip-country": "SA",
        "user-agent": "Mozilla/5.0",
      },
    });
    const res = await middleware(req);
    assert.equal(res.status, 307);
    assert.equal(res.headers.get("location"), "https://ae.knotiqrugs.com/rugs?size=8x10");
    assert.equal(res.headers.get("cache-control"), "private, no-store");
  });

  it("skips geo-redirect for Googlebot", async () => {
    process.env.GEO_REDIRECT_ENABLED = "true";
    const req = new NextRequest("https://www.knotiqrugs.com/", {
      headers: {
        host: "www.knotiqrugs.com",
        "x-forwarded-proto": "https",
        "x-vercel-ip-country": "IN",
        "user-agent": "Googlebot/2.1",
      },
    });
    const res = await middleware(req);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("location"), null);
  });

  it("skips geo-redirect when geo_choice cookie is present", async () => {
    process.env.GEO_REDIRECT_ENABLED = "true";
    const req = new NextRequest("https://www.knotiqrugs.com/", {
      headers: {
        host: "www.knotiqrugs.com",
        "x-forwarded-proto": "https",
        "x-vercel-ip-country": "IN",
        cookie: "geo_choice=1",
        "user-agent": "Mozilla/5.0",
      },
    });
    const res = await middleware(req);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("location"), null);
  });

  it("prevents redirect loops when already on a country subdomain", async () => {
    process.env.GEO_REDIRECT_ENABLED = "true";
    const req = new NextRequest("https://ae.knotiqrugs.com/", {
      headers: {
        host: "ae.knotiqrugs.com",
        "x-forwarded-proto": "https",
        "x-vercel-ip-country": "IN",
        "user-agent": "Mozilla/5.0",
      },
    });
    const res = await middleware(req);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("location"), null);
  });

  it("canonicalizes apex domain to www and http to https on subdomains", async () => {
    const apexReq = new NextRequest("https://knotiqrugs.com/rugs", {
      headers: { host: "knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const apexRes = await middleware(apexReq);
    assert.equal(apexRes.status, 301);
    assert.equal(apexRes.headers.get("location"), "https://www.knotiqrugs.com/rugs");

    const httpSubReq = new NextRequest("http://ae.knotiqrugs.com/rugs", {
      headers: { host: "ae.knotiqrugs.com", "x-forwarded-proto": "http" },
    });
    const httpSubRes = await middleware(httpSubReq);
    assert.equal(httpSubRes.status, 301);
    assert.equal(httpSubRes.headers.get("location"), "https://ae.knotiqrugs.com/rugs");
  });

  it("blocks direct access to internal [store] paths and restricts /admin to www", async () => {
    const directStoreReq = new NextRequest("https://www.knotiqrugs.com/ae/rugs", {
      headers: { host: "www.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const directStoreRes = await middleware(directStoreReq);
    assert.equal(directStoreRes.status, 404);

    const adminSubReq = new NextRequest("https://ae.knotiqrugs.com/admin/dashboard", {
      headers: { host: "ae.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const adminSubRes = await middleware(adminSubReq);
    assert.equal(adminSubRes.status, 404);
  });

  it("rewrites homepage spike to /[store]/[locale] without setting cookies", async () => {
    const reqEn = new NextRequest("https://ae.knotiqrugs.com/", {
      headers: { host: "ae.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const resEn = await middleware(reqEn);
    assert.equal(resEn.status, 200);
    assert.equal(resEn.headers.get("x-middleware-rewrite"), "https://ae.knotiqrugs.com/ae/en");
    assert.equal(resEn.headers.get("set-cookie"), null);

    const reqAr = new NextRequest("https://ae.knotiqrugs.com/ar", {
      headers: { host: "ae.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const resAr = await middleware(reqAr);
    assert.equal(resAr.status, 200);
    assert.equal(resAr.headers.get("x-middleware-rewrite"), "https://ae.knotiqrugs.com/ae/ar");
    assert.equal(resAr.headers.get("set-cookie"), null);
  });

  it("rewrites /x and /ar/x to /[store]/[locale]/x and preserves /en/x -> /x 301", async () => {
    const enStripReq = new NextRequest("https://ae.knotiqrugs.com/en/rugs?size=8x10", {
      headers: { host: "ae.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const enStripRes = await middleware(enStripReq);
    assert.equal(enStripRes.status, 301);
    assert.equal(enStripRes.headers.get("location"), "https://ae.knotiqrugs.com/rugs?size=8x10");

    const arReq = new NextRequest("https://in.knotiqrugs.com/ar/rugs", {
      headers: { host: "in.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const arRes = await middleware(arReq);
    assert.equal(arRes.status, 200);
    assert.equal(arRes.headers.get("x-middleware-rewrite"), "https://in.knotiqrugs.com/in/ar/rugs");

    const defaultReq = new NextRequest("https://www.knotiqrugs.com/product/sample-rug", {
      headers: { host: "www.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const defaultRes = await middleware(defaultReq);
    assert.equal(defaultRes.status, 200);
    assert.equal(defaultRes.headers.get("x-middleware-rewrite"), "https://www.knotiqrugs.com/www/en/product/sample-rug");
  });

  it("overwrites spoofed incoming x-store-subdomain header", async () => {
    const spoofReq = new NextRequest("https://www.knotiqrugs.com/rugs", {
      headers: {
        host: "www.knotiqrugs.com",
        "x-forwarded-proto": "https",
        "x-store-subdomain": "ae",
      },
    });
    const spoofRes = await middleware(spoofReq);
    assert.equal(spoofRes.status, 200);
    assert.equal(spoofRes.headers.get("x-middleware-rewrite"), "https://www.knotiqrugs.com/www/en/rugs");
    // Verify forwarded request header override set by NextResponse.rewrite
    assert.equal(spoofRes.headers.get("x-middleware-request-x-store-subdomain"), "www");
  });

  it("sets X-Robots-Tag noindex on Vercel preview hosts and when GEO_SUBDOMAINS_NOINDEX is enabled", async () => {
    const previewReq = new NextRequest("https://knotiq-git-feat.vercel.app/", {
      headers: { host: "knotiq-git-feat.vercel.app", "x-forwarded-proto": "https" },
    });
    const previewRes = await middleware(previewReq);
    assert.equal(previewRes.headers.get("x-robots-tag"), "noindex, nofollow");

    const prodWwwReq = new NextRequest("https://www.knotiqrugs.com/", {
      headers: { host: "www.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const prodWwwRes = await middleware(prodWwwReq);
    assert.equal(prodWwwRes.headers.get("x-robots-tag"), null);

    process.env.GEO_SUBDOMAINS_NOINDEX = "true";
    const aeNoindexReq = new NextRequest("https://ae.knotiqrugs.com/", {
      headers: { host: "ae.knotiqrugs.com", "x-forwarded-proto": "https" },
    });
    const aeNoindexRes = await middleware(aeNoindexReq);
    assert.equal(aeNoindexRes.headers.get("x-robots-tag"), "noindex, nofollow");

    const wwwStillIndexableRes = await middleware(prodWwwReq);
    assert.equal(wwwStillIndexableRes.headers.get("x-robots-tag"), null);
  });
});
