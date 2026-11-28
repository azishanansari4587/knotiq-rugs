import type { MetadataRoute } from "next";

const SITE_URL = "https://www.knotiqrugs.com";

/**
 * AI & Search Engine Crawler Access Policy Configuration
 *
 * Controls crawler permissions across traditional search, AI search/citation, and AI training bots:
 * - "CITATIONS_ONLY": Allows search/citation engines (SearchGPT, ChatGPT user browsing, Perplexity,
 *   Claude-SearchBot, ClaudeBot, Googlebot, Bingbot) to index and cite Knotiq, while disallowing
 *   bulk offline training crawlers (GPTBot, Google-Extended, CCBot, Bytespider, Diffbot).
 * - "ALLOW_ALL": Allows all verified AI search, citation, and training bots.
 * - "DISALLOW_ALL": Disallows all AI bots from scraping or citing the site.
 *
 * Verified Vendor Documentation Links:
 * 1. Googlebot:
 *    - Vendor: Google (https://developers.google.com/search/docs/crawling-indexing/googlebot)
 *    - Purpose: Primary Google Search crawler. Allowed across public routes.
 * 2. Bingbot:
 *    - Vendor: Microsoft (https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0)
 *    - Purpose: Microsoft Bing & Copilot web indexer. Allowed across public routes.
 * 3. OAI-SearchBot:
 *    - Vendor: OpenAI (https://platform.openai.com/docs/bots)
 *    - Purpose: SearchGPT indexer; does NOT train foundation models. Surfaces links in OpenAI search.
 * 4. ChatGPT-User:
 *    - Vendor: OpenAI (https://platform.openai.com/docs/bots)
 *    - Purpose: Live user-directed browsing sessions inside ChatGPT.
 * 5. GPTBot:
 *    - Vendor: OpenAI (https://platform.openai.com/docs/bots)
 *    - Purpose: Crawls web data to train OpenAI foundation models. Blocked by default.
 * 6. Claude-SearchBot:
 *    - Vendor: Anthropic (https://docs.anthropic.com/en/docs/claude-searchbot)
 *    - Purpose: Real-time search engine crawler for Claude search and live citations.
 * 7. ClaudeBot:
 *    - Vendor: Anthropic (https://docs.anthropic.com/en/docs/claude-searchbot)
 *    - Purpose: Anthropic web crawler for Claude assistant and knowledge grounding. Allowed per store owner directive.
 * 8. PerplexityBot:
 *    - Vendor: Perplexity AI (https://docs.perplexity.ai/docs/perplexitybot)
 *    - Purpose: Indexer used by Perplexity to discover and cite web sources in answers.
 * 9. Google-Extended:
 *    - Vendor: Google (https://developers.google.com/search/docs/crawling-indexing/google-extended)
 *    - Purpose: Controls Gemini and Vertex AI training. Does NOT affect Google Search ranking. Blocked by default.
 * 10. CCBot:
 *    - Vendor: Common Crawl (https://commoncrawl.org/faq)
 *    - Purpose: Open-web scraping dataset widely downloaded for LLM pre-training. Blocked.
 * 11. Bytespider:
 *    - Vendor: ByteDance (https://www.bytedance.com)
 *    - Purpose: ByteDance LLM scraping and content aggregation bot. Blocked.
 * 12. Diffbot:
 *    - Vendor: Diffbot (https://docs.diffbot.com)
 *    - Purpose: Automated knowledge graph and web extraction scraper. Blocked.
 */
export const AI_CRAWLER_POLICY: "CITATIONS_ONLY" | "ALLOW_ALL" | "DISALLOW_ALL" = "CITATIONS_ONLY";

export const AI_SEARCH_AND_CITATION_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Claude-SearchBot",
  "ClaudeBot",
] as const;

export const AI_TRAINING_BOTS = [
  "GPTBot",
  "Google-Extended",
  "CCBot",
  "Bytespider",
  "Diffbot",
] as const;

export const AGGRESSIVE_SCRAPERS = [
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "PetalBot",
  "Bytespider",
] as const;

export const PRIVATE_DISALLOW = [
  // Admin & Internal API
  "/admin/",
  "/api/",

  // Private User & Transactional Routes (Root & Locale-Prefixed)
  "/cart",
  "/cart/",
  "/*/cart",
  "/*/cart/",
  "/checkout",
  "/checkout/",
  "/*/checkout",
  "/*/checkout/",
  "/account",
  "/account/",
  "/*/account",
  "/*/account/",
  "/profile",
  "/profile/",
  "/*/profile",
  "/*/profile/",
  "/orders",
  "/orders/",
  "/*/orders",
  "/*/orders/",
  "/wishlist",
  "/wishlist/",
  "/*/wishlist",
  "/*/wishlist/",
  "/login",
  "/login/",
  "/*/login",
  "/*/login/",
  "/register",
  "/register/",
  "/*/register",
  "/*/register/",
  "/trade/portal",
  "/trade/portal/",
  "/*/trade/portal",
  "/*/trade/portal/",
  "/showrooms",
  "/showrooms/",
  "/*/showrooms",
  "/*/showrooms/",

  // Internal Search Pages
  "/search",
  "/search/",
  "/*/search",
  "/*/search/",

  // Parameter Wildcards (Prevents crawl budget waste and duplicate ISR generation)
  "/*?*sort=",
  "/*?*filter=",
  "/*?*page=",
  "/*?*utm_",
  "/*?*variant=",
  "/*?*currency=",

  // Selective Non-Indexable Query Parameter Wildcards (Exact two-form matching: ?param= and &param=)
  // Internal search query params
  "/*?q=",
  "/*&q=",
  "/*?search=",
  "/*&search=",

  // Sorting & Reordering params (duplicate content prevention)
  "/*?sort=",
  "/*&sort=",
  "/*?sortBy=",
  "/*&sortBy=",

  // Tracking & Attribution params
  "/*?utm_",
  "/*&utm_",
  "/*?gclid=",
  "/*&gclid=",
  "/*?gbraid=",
  "/*&gbraid=",
  "/*?wbraid=",
  "/*&wbraid=",
  "/*?fbclid=",
  "/*&fbclid=",
  "/*?msclkid=",
  "/*&msclkid=",
  "/*?mc_cid=",
  "/*&mc_cid=",
  "/*?mc_eid=",
  "/*&mc_eid=",
  "/*?ref=",
  "/*&ref=",

  // Auth, Session & Security Tokens
  "/*?token=",
  "/*&token=",
  "/*?secret=",
  "/*&secret=",
  "/*?sessionid=",
  "/*&sessionid=",
  "/*?callbackUrl=",
  "/*&callbackUrl=",
] as const;

export default function robots(): MetadataRoute.Robots {
  const privateDisallow = [...PRIVATE_DISALLOW];

  // Build AI policy rules based on configured policy constant
  const aiRules: MetadataRoute.Robots["rules"] = [];

  if (AI_CRAWLER_POLICY === "CITATIONS_ONLY") {
    // Permit search/citation bots to index public pages
    for (const bot of AI_SEARCH_AND_CITATION_BOTS) {
      aiRules.push({
        userAgent: bot,
        allow: "/",
        disallow: privateDisallow,
      });
    }
    // Block training crawlers across the entire site
    for (const bot of AI_TRAINING_BOTS) {
      aiRules.push({
        userAgent: bot,
        disallow: ["/"],
      });
    }
  } else if (AI_CRAWLER_POLICY === "ALLOW_ALL") {
    for (const bot of [...AI_SEARCH_AND_CITATION_BOTS, ...AI_TRAINING_BOTS]) {
      aiRules.push({
        userAgent: bot,
        allow: "/",
        disallow: privateDisallow,
      });
    }
  } else if (AI_CRAWLER_POLICY === "DISALLOW_ALL") {
    for (const bot of [...AI_SEARCH_AND_CITATION_BOTS, ...AI_TRAINING_BOTS]) {
      aiRules.push({
        userAgent: bot,
        disallow: ["/"],
      });
    }
  }

  // Build aggressive scraper block rules
  const scraperRules: MetadataRoute.Robots["rules"] = AGGRESSIVE_SCRAPERS.map((scraper) => ({
    userAgent: scraper,
    disallow: ["/"],
  }));

  return {
    rules: [
      ...scraperRules,
      {
        userAgent: "*",
        allow: "/",
        disallow: privateDisallow,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: privateDisallow,
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: privateDisallow,
      },
      ...aiRules,
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
