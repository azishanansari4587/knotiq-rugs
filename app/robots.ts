import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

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

export const PRIVATE_DISALLOW = [
  "/admin/",
  "/api/",
  "/checkout/",
  "/profile/",
  "/orders/",
  "/account/",
  "/cart",
  "/cart/",
  "/wishlist",
  "/wishlist/",
  "/login",
  "/login/",
  "/register",
  "/register/",
  "/trade/portal",
  "/trade/portal/",
  "/showrooms",
  "/showrooms/",
  "/*?*",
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

  return {
    rules: [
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
