import { describe, it } from "node:test";
import assert from "node:assert/strict";
import robots, {
  AI_CRAWLER_POLICY,
} from "../app/robots";

describe("PHASE 1 — Technical SEO: Robots.txt Rules & Bot Crawler Permissions", () => {
  const result = robots();
  const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

  // Helper to lookup rules for a given user-agent
  function getRule(userAgent: string) {
    return rules.find((r) => r.userAgent === userAgent);
  }

  it("exports valid robots config with canonical sitemap URL", () => {
    assert.ok(result.sitemap, "Sitemap URL must be defined");
    assert.match(
      result.sitemap as string,
      /^https:\/\/www\.knotiqrugs\.com\/sitemap\.xml$/,
      "Sitemap must be absolute canonical URL"
    );
  });

  it("verifies AI crawler policy is set to CITATIONS_ONLY", () => {
    assert.strictEqual(
      AI_CRAWLER_POLICY,
      "CITATIONS_ONLY",
      "AI crawler policy must default to CITATIONS_ONLY"
    );
  });

  it("allows general web search engines (*, Googlebot, Bingbot)", () => {
    const general = getRule("*");
    assert.ok(general, "General crawler rule '*' must exist");
    assert.strictEqual(general?.allow, "/");

    const google = getRule("Googlebot");
    assert.ok(google, "Explicit rule for Googlebot must exist");
    assert.strictEqual(google?.allow, "/");

    const bing = getRule("Bingbot");
    assert.ok(bing, "Explicit rule for Bingbot must exist");
    assert.strictEqual(bing?.allow, "/");
  });

  it("protects all private routes across allowed crawlers", () => {
    const requiredPrivateDisallows = [
      "/admin/",
      "/api/",
      "/checkout/",
      "/cart",
      "/wishlist",
      "/login",
      "/register",
      "/trade/portal",
    ];

    const general = getRule("*");
    const disallows = Array.isArray(general?.disallow) ? general?.disallow : [general?.disallow];

    for (const route of requiredPrivateDisallows) {
      assert.ok(
        disallows.includes(route),
        `Private route '${route}' must be disallowed in robots.txt`
      );
    }
  });

  it("allows all mandated search and citation bots (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, ClaudeBot)", () => {
    const allowedBots = [
      "OAI-SearchBot",
      "ChatGPT-User",
      "PerplexityBot",
      "Claude-SearchBot",
      "ClaudeBot",
    ];

    for (const bot of allowedBots) {
      const rule = getRule(bot);
      assert.ok(rule, `Rule for bot '${bot}' must exist`);
      assert.strictEqual(
        rule?.allow,
        "/",
        `Bot '${bot}' must be allowed on public root '/'`
      );
      assert.ok(
        rule?.disallow,
        `Bot '${bot}' must inherit private route disallows`
      );
    }
  });

  it("blocks AI foundation model training crawlers (GPTBot, Google-Extended, CCBot, Bytespider, Diffbot)", () => {
    const blockedBots = [
      "GPTBot",
      "Google-Extended",
      "CCBot",
      "Bytespider",
      "Diffbot",
    ];

    for (const bot of blockedBots) {
      const rule = getRule(bot);
      assert.ok(rule, `Rule for training crawler '${bot}' must exist`);
      const disallows = Array.isArray(rule?.disallow) ? rule?.disallow : [rule?.disallow];
      assert.ok(
        disallows.includes("/"),
        `Training crawler '${bot}' must be blocked from '/'`
      );
      assert.strictEqual(
        rule?.allow,
        undefined,
        `Training crawler '${bot}' must not have allow permissions`
      );
    }
  });
});
