import { describe, it } from "node:test";
import assert from "node:assert/strict";
import robots, {
  AI_CRAWLER_POLICY,
} from "../app/robots.ts";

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
      "/*/cart",
      "/*/checkout",
      "/*/trade/portal",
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

  it("verifies /*?* is removed and selective query parameter rules are enforced", () => {
    const general = getRule("*");
    const disallows = Array.isArray(general?.disallow) ? (general?.disallow as string[]) : [(general?.disallow as string)];

    // Must NOT contain broad blanket query string blocker
    assert.strictEqual(
      disallows.includes("/*?*"),
      false,
      "Broad wildcard /*?* must be removed to allow legitimate filter crawling"
    );

    // Must contain selective tracking & query rules with exact two forms (?param= and &param=)
    const requiredQueryPatterns = [
      "/*?q=",
      "/*&q=",
      "/*?search=",
      "/*&search=",
      "/*?sort=",
      "/*&sort=",
      "/*?sortBy=",
      "/*&sortBy=",
      "/*?utm_",
      "/*&utm_",
      "/*?gclid=",
      "/*&gclid=",
      "/*?fbclid=",
      "/*&fbclid=",
      "/*?ref=",
      "/*&ref=",
      "/*?token=",
      "/*&token=",
      "/*?secret=",
      "/*&secret=",
      "/*?sessionid=",
      "/*&sessionid=",
      "/*?callbackUrl=",
      "/*&callbackUrl=",
    ];

    for (const pattern of requiredQueryPatterns) {
      assert.ok(
        disallows.includes(pattern),
        `Selective rule '${pattern}' must be present in disallows`
      );
    }
  });

  it("confirms each allowed user-agent group has explicit complete disallow list", () => {
    const allowedUserAgents = [
      "*",
      "Googlebot",
      "Bingbot",
      "OAI-SearchBot",
      "ChatGPT-User",
      "PerplexityBot",
      "Claude-SearchBot",
      "ClaudeBot",
    ];

    for (const ua of allowedUserAgents) {
      const rule = getRule(ua);
      assert.ok(rule, `Rule for '${ua}' must exist`);
      const disallows = Array.isArray(rule?.disallow) ? (rule?.disallow as string[]) : [(rule?.disallow as string)];
      assert.ok(
        disallows.includes("/*?sort="),
        `Crawler '${ua}' must explicitly disallow '/*?sort=' without relying on fallback`
      );
      assert.ok(
        disallows.includes("/*/cart"),
        `Crawler '${ua}' must explicitly disallow '/*/cart' without relying on fallback`
      );
      assert.ok(
        disallows.includes("/*?utm_"),
        `Crawler '${ua}' must explicitly disallow '/*?utm_' without relying on fallback`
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
