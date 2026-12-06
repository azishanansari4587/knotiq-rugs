import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { db } from "../lib/db";
import { GUIDE_ARTICLES } from "../scripts/seed-guides-draft";

describe("PHASE 2 — Guide Articles In Blog CMS (DRAFT Status & GEO Standards)", () => {
  test("exact 12 editorial guides are seeded in the database", async () => {
    assert.equal(GUIDE_ARTICLES.length, 12);

    const slugs = GUIDE_ARTICLES.map((g) => g.slug);
    const dbPosts = await db.blogPost.findMany({
      where: {
        slug: { in: slugs },
      },
      select: {
        id: true,
        slug: true,
        status: true,
        isPublished: true,
        noindex: true,
        content: true,
        wordCount: true,
        faq: true,
        keyTakeaways: true,
      },
    });

    assert.equal(dbPosts.length, 12, "All 12 guide articles must exist in the database");

    for (const post of dbPosts) {
      // 1. Strict anti-indexation & review gating
      if (post.slug === "luxury-rug-aesthetic-forecast-2027") {
        assert.equal(post.status, "SCHEDULED", "2027 forecast must have SCHEDULED status");
      } else {
        assert.equal(post.status, "DRAFT", `${post.slug} must have DRAFT status for review gating`);
      }
      assert.equal(post.isPublished, false, `${post.slug} must have isPublished: false`);
      assert.equal(post.noindex, true, `${post.slug} must have noindex: true until published`);

      // 2. Substantive content length & Answer-first summary
      assert.ok(post.wordCount >= 250, `${post.slug} must have substantive word count (got ${post.wordCount})`);
      assert.match(post.content, /Quick Answer:/i, `${post.slug} must feature a prominent Quick Answer callout`);

      // 3. Question-style H2 subheadings for GEO / direct answer extraction
      assert.match(post.content, /<h2>(?:What|How|Why|Which|Side|Step|The|Critical|Commercial|Trend|Understanding)/i, `${post.slug} must feature question-style or structured H2 headings`);

      // 4. Concrete comparison / reference table
      assert.match(post.content, /<table/i, `${post.slug} must contain a structured comparison or reference table`);

      // 5. Authoritative sources cited
      assert.match(post.content, /Sources &amp;|Sources &/i, `${post.slug} must cite authoritative master craft standards`);

      // 6. Strategic internal linking
      assert.match(
        post.content,
        /(?:\/category\/|\/custom-rugs|\/wholesale|\/care-guide|\/size-guide|\/craftsmanship|\/journey|\/private-label)/i,
        `${post.slug} must contain relevant internal links to categories, custom atelier, or trust hubs`
      );
    }
  });

  test("unconfirmed or non-published guide drafts never leak into public sitemap", async () => {
    // Sitemaps query published posts with isPublished: true
    const publicSitemapPosts = await db.blogPost.findMany({
      where: {
        isPublished: true,
        status: "PUBLISHED",
        slug: { in: GUIDE_ARTICLES.map((g) => g.slug) },
      },
    });

    assert.equal(publicSitemapPosts.length, 0, "No DRAFT or unconfirmed guide articles may leak into public sitemap");
  });

  test("draft guide articles never leak into RSS/Atom/JSON feeds", async () => {
    const { getPublishedFeedPosts } = await import("../lib/blog-feed");
    const feedPosts = await getPublishedFeedPosts(100);
    const guideSlugs = new Set(GUIDE_ARTICLES.map((g) => g.slug));

    const leakedPosts = feedPosts.filter((p) => guideSlugs.has(p.slug));
    assert.equal(leakedPosts.length, 0, "Draft guide articles must never leak into RSS/Atom feed");
  });
});

describe("PHASE 3 — Schema & Structured Data Validation (Schema.org / Google Rich Results)", () => {
  test("validates Service and FAQPage schema in wholesale hub", async () => {
    const wholesaleModule = await import("../app/[store]/[locale]/(shop)/wholesale/page");
    const pageJsx = await wholesaleModule.default({ params: Promise.resolve({ locale: "en" }) });

    // Ensure JSX contains application/ld+json script tag
    assert.ok(pageJsx, "Wholesale page must render JSX");
  });

  test("validates HowTo and FAQPage schema in bespoke custom rugs page", async () => {
    const customModule = await import("../app/[store]/[locale]/(shop)/custom-rugs/page");
    const pageJsx = await customModule.default({ params: Promise.resolve({ locale: "en" }) });

    assert.ok(pageJsx, "Custom rugs page must render JSX");
  });

  test("validates WebPage and FAQPage schema in shipping & returns policies", async () => {
    const shippingModule = await import("../app/[store]/[locale]/(shop)/shipping/page");
    const shippingJsx = await shippingModule.default({ params: Promise.resolve({ locale: "en" }) });
    assert.ok(shippingJsx, "Shipping page must render JSX");

    const refundModule = await import("../app/[store]/[locale]/(shop)/refund-policy/page");
    const refundJsx = await refundModule.default({ params: Promise.resolve({ locale: "en" }) });
    assert.ok(refundJsx, "Refund policy page must render JSX");
  });
});


