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

afterEach(() => {
  if (ORIGINAL_GEO_FLAG === undefined) {
    delete process.env.GEO_REDIRECT_ENABLED;
  } else {
    process.env.GEO_REDIRECT_ENABLED = ORIGINAL_GEO_FLAG;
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

  it("identifies search engine and AI bots accurately", () => {
    assert.equal(isBotUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
    assert.equal(isBotUserAgent("Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"), true);
    assert.equal(isBotUserAgent("GPTBot/1.0"), true);
    assert.equal(isBotUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0"), false);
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
});
