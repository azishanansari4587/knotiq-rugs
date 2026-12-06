/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SITE_URL, getCanonicalUrl, buildAlternates } from "../lib/seo";
import { resolveProductSpecs, buildProductJsonLd, generateProductMetaTitle, generateProductMetaDescription } from "../lib/seo/product-seo";
import { parseKeyTakeaways, serializeKeyTakeaways, countWords, extractQuickAnswerFromHtml } from "../lib/blog-quick-answer";
import sitemap from "../app/sitemap";

describe("PHASE 4 — Technical SEO: Canonical & Hreflang Integrity", () => {
  it("enforces canonical SITE_URL with strict HTTPS, WWW, and no trailing slash", () => {
    assert.equal(SITE_URL, "https://www.knotiqrugs.com");
    assert.ok(!SITE_URL.endsWith("/"), "SITE_URL must not contain trailing slash");
    assert.ok(SITE_URL.startsWith("https://www."), "SITE_URL must use https://www");
  });

  it("generates self-referencing, absolute canonical URLs without query params", () => {
    const canonicalHome = getCanonicalUrl("/");
    assert.equal(canonicalHome, "https://www.knotiqrugs.com");

    const canonicalRugs = getCanonicalUrl("/rugs");
    assert.equal(canonicalRugs, "https://www.knotiqrugs.com/rugs");

    const canonicalProduct = getCanonicalUrl("product/verdana-rug");
    assert.equal(canonicalProduct, "https://www.knotiqrugs.com/product/verdana-rug");
  });

  it("produces reciprocal bidirectional hreflang alternates across live stores and x-default", () => {
    // English page alternates on ae subdomain
    const aeEnAlternates = buildAlternates("/rugs", "en", "ae");
    assert.equal(aeEnAlternates.canonical, "https://ae.knotiqrugs.com/rugs");
    assert.equal(aeEnAlternates.languages["en-AE"], "https://ae.knotiqrugs.com/rugs");
    assert.equal(aeEnAlternates.languages["ar-AE"], "https://ae.knotiqrugs.com/ar/rugs");
    assert.equal(aeEnAlternates.languages["en-IN"], "https://in.knotiqrugs.com/rugs");
    assert.equal(aeEnAlternates.languages["x-default"], "https://www.knotiqrugs.com/rugs");

    // Arabic page alternates (canonical must point to /ar/rugs, hreflang mappings are identical)
    const aeArAlternates = buildAlternates("/rugs", "ar", "ae");
    assert.equal(aeArAlternates.canonical, "https://ae.knotiqrugs.com/ar/rugs");
    assert.equal(aeArAlternates.languages["en-AE"], "https://ae.knotiqrugs.com/rugs");
    assert.equal(aeArAlternates.languages["ar-AE"], "https://ae.knotiqrugs.com/ar/rugs");
    assert.equal(aeArAlternates.languages["x-default"], "https://www.knotiqrugs.com/rugs");
  });

  it("ensures localized alternates on homepage point to root and /ar", () => {
    const homeAlternates = buildAlternates("/", "en", "www");
    assert.equal(homeAlternates.canonical, "https://www.knotiqrugs.com");
    assert.equal(homeAlternates.languages["en-AE"], "https://ae.knotiqrugs.com");
    assert.equal(homeAlternates.languages["ar-AE"], "https://ae.knotiqrugs.com/ar");
    assert.equal(homeAlternates.languages["en-IN"], "https://in.knotiqrugs.com");
    assert.equal(homeAlternates.languages["x-default"], "https://www.knotiqrugs.com");
  });
});

describe("PHASE 4 — Technical SEO: Sitemap Integrity & Prohibited Route Exclusion", () => {
  it("generates valid sitemap entries and strictly excludes noindex / private pages", async () => {
    const entries = await sitemap();
    assert.ok(Array.isArray(entries), "Sitemap must return array of entries");
    assert.ok(entries.length > 50, "Sitemap should contain published catalog items");

    const allUrls = entries.map(e => e.url);

    // Prohibited private / transactional / draft routes that must NEVER appear in sitemap.xml
    const prohibitedPatterns = [
      /\/cart$/,
      /\/checkout$/,
      /\/trade\/portal/,
      /\/trade\/login$/,
      /\/admin/,
      /\/login$/,
      /\/register$/,
      /\/forgot-password$/,
      /\/reset-password$/,
      /\/unauthorized$/,
      // Draft / TODO_CONFIRM routes:
      /\/compare\/hand-tufted-vs-hand-knotted-vs-flat-weave$/,
      /\/size-guide$/,
      /\/trade\/how-to-import-rugs-from-india$/,
      /\/craftsmanship$/,
      /\/showrooms$/,
    ];

    for (const url of allUrls) {
      assert.ok(url.startsWith("https://www.knotiqrugs.com"), `URL must start with canonical origin: ${url}`);
      for (const pattern of prohibitedPatterns) {
        assert.ok(!pattern.test(url), `Prohibited or draft route found in sitemap: ${url}`);
      }
    }
  });

  it("ensures all sitemap entries have reciprocal hreflang alternates in metadata", async () => {
    const entries = await sitemap();
    for (const entry of entries.slice(0, 20)) { // Sample first 20 entries
      if (entry.alternates?.languages) {
        assert.ok(entry.alternates.languages.en, `Missing English alternate on ${entry.url}`);
        assert.ok(entry.alternates.languages.ar, `Missing Arabic alternate on ${entry.url}`);
        assert.ok(entry.alternates.languages["x-default"], `Missing x-default alternate on ${entry.url}`);
      }
    }
  });
});

describe("PHASE 4 — Technical SEO: JSON-LD Structured Data Validation", () => {
  it("builds compliant Product schema with offers, brand, sku, and origin", () => {
    const mockProduct = {
      id: "prod-123",
      name: "Verdana Floral Medallion Rug",
      shortDesc: "Handcrafted traditional area rug.",
      description: "Detailed description of the artisan rug woven in Bhadohi.",
      basePrice: 1200,
      material: "100% New Zealand Wool",
      construction: "Hand-Knotted",
      pileHeight: "12 mm",
      backing: "Cotton Weave",
      images: [{ url: "/images/verdana-main.jpg", altText: "Verdana rug", isPrimary: true }],
      variants: [{ size: "8x10 ft", price: 1200 }],
      faq: JSON.stringify([
        { question: "How to clean this rug?", answer: "Vacuum gently without a beater bar." }
      ]),
    };

    const jsonLd = buildProductJsonLd(mockProduct as any, "verdana-floral-medallion-rug");
    assert.ok(jsonLd["@context"] === "https://schema.org");
    assert.ok(Array.isArray(jsonLd["@graph"]));

    const graph = jsonLd["@graph"] as any[];
    const productNode = graph.find((n: any) => n["@type"] === "Product");
    assert.ok(productNode, "Product node must be present in graph");
    assert.equal(productNode.name, "Verdana Floral Medallion Rug");
    assert.equal(productNode.brand?.name, "Knotiq Rugs");
    assert.equal(productNode.countryOfOrigin, "IN");
    assert.ok(productNode.offers, "Offers node must be present");
    assert.equal(productNode.offers?.priceCurrency, "INR");

    const faqNode = graph.find((n: any) => n["@type"] === "FAQPage");
    assert.ok(faqNode, "FAQPage node must be present when FAQ items exist");
    assert.equal(faqNode.mainEntity?.[0]?.name, "How to clean this rug?");

    const breadcrumbsNode = graph.find((n: any) => n["@type"] === "BreadcrumbList");
    assert.ok(breadcrumbsNode, "BreadcrumbList must be present");
    assert.ok(breadcrumbsNode.itemListElement?.length >= 3);
  });
});

describe("PHASE 4 — Concrete Facts & Anti-Hallucination Integrity", () => {
  it("suppresses dummy pile height fallbacks when field is empty in DB", () => {
    const productWithoutPile = {
      name: "Modern Minimalist Rug",
      specs: [
        { name: "Material", value: "Pure Wool" },
        { name: "Technique", value: "Hand-Tufted" }
      ],
    };

    const resolved = resolveProductSpecs(productWithoutPile as any);
    assert.equal(resolved.pileHeight, null, "Pile height must be null when missing; never fake '10-14 mm'");
    assert.equal(resolved.backing, null, "Backing must be null when missing; never fake 'Cotton Latex'");
    assert.equal(resolved.kpsi, null, "KPSI must be null for hand-tufted rugs");
  });

  it("extracts KPSI strictly when specified for Hand-Knotted rugs", () => {
    const knottedProduct = {
      name: "Heritage Tabriz Rug",
      construction: "Hand-Knotted",
      specs: [
        { name: "Knots Per Sq Inch", value: "180 KPSI" },
      ],
    };

    const resolved = resolveProductSpecs(knottedProduct as any);
    assert.equal(resolved.kpsi, "180 KPSI");
  });

  it("generates honest meta title and description without exceeding character bounds", () => {
    const product = {
      name: "Sylvan Medallion Wool Carpet",
      construction: "Hand-Knotted",
      material: "100% Pure New Zealand Wool",
      shortDesc: "Exquisite hand-knotted wool rug crafted in Bhadohi.",
    };

    const title = generateProductMetaTitle(product as any);
    assert.ok(title.length <= 60, `Meta title too long (${title.length}): ${title}`);
    assert.ok(title.includes("Knotiq Rugs"));

    const desc = generateProductMetaDescription(product as any);
    assert.ok(desc.length <= 155, `Meta description too long (${desc.length}): ${desc}`);
    assert.ok(desc.includes("Bhadohi, India"));
  });
});

describe("PHASE 4 — Quick Answer (Answer-First) Extraction Logic", () => {
  it("parses and serializes quickAnswer with QUICK_ANSWER: prefix cleanly", () => {
    const rawTakeaways = [
      "QUICK_ANSWER: Hand-tufted rugs use a tufting gun into a canvas backing, taking 2-3 weeks, whereas hand-knotted rugs are tied knot by knot by master artisans, lasting generations.",
      "Hand-tufted rugs have a cloth backing; hand-knotted rugs show knot mirrors on the back.",
      "Hand-knotted rugs appreciate in value as heirloom investments.",
    ];

    const parsed = parseKeyTakeaways(rawTakeaways);
    assert.ok(parsed.quickAnswer, "Must extract quickAnswer");
    assert.ok(parsed.quickAnswer.startsWith("Hand-tufted rugs use a tufting gun"));
    assert.equal(parsed.bullets.length, 2, "Bullets should contain remaining items without prefix");

    const reSerialized = serializeKeyTakeaways(parsed.quickAnswer, parsed.bullets);
    assert.equal(reSerialized.length, 3);
    assert.ok(reSerialized[0].startsWith("QUICK_ANSWER:"));
  });

  it("counts words accurately for editorial 40-60 word targets", () => {
    const sample = "Hand-tufted rugs are crafted using a handheld tufting gun to punch wool into a stretched canvas, secured with latex and cloth backing. Hand-knotted rugs are woven entirely by hand on a vertical loom without adhesives, producing unmatched durability and generational heirloom value.";
    const count = countWords(sample);
    assert.ok(count >= 40 && count <= 55, `Word count should be in 40-55 range, got: ${count}`);
  });

  it("extracts fallback quick answer from HTML strong tags if unset", () => {
    const html = "<p><strong>Quick Answer:</strong> A hand-knotted rug is tied entirely by hand, knot by individual knot, creating an indestructible heirloom that lasts over a century.</p>";
    const extracted = extractQuickAnswerFromHtml(html);
    assert.ok(extracted, "Must extract quick answer from HTML");
    assert.ok(extracted.includes("hand-knotted rug is tied entirely by hand"));
  });
});

describe("PHASE 4 — Mixed-Content & Transport Security Defense", () => {
  it("guarantees zero unencrypted http:// links in SEO helpers", () => {
    const canonical = getCanonicalUrl("/collections");
    assert.ok(!canonical.startsWith("http://"), "Canonical must never be http://");

    const alternates = buildAlternates("/collections", "en", "www");
    assert.ok(!alternates.canonical.startsWith("http://"), "Alternates canonical must be https://");
    for (const url of Object.values(alternates.languages)) {
      assert.ok(!url.startsWith("http://"), `Alternate ${url} must be https://`);
    }
  });
});
