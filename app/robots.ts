import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * AI & LLM Crawler Access Policy Configuration
 *
 * Controls crawler permissions across AI search, citation, and training bots:
 * - "CITATIONS_ONLY": Allows live search/citation engines (SearchGPT, ChatGPT user browsing, Perplexity, Claude search)
 *   to index and cite Knotiq, while disallowing offline training crawlers (GPTBot, ClaudeBot, Google-Extended).
 * - "ALLOW_ALL": Allows all verified AI search, citation, and training bots.
 * - "DISALLOW_ALL": Disallows all AI bots from scraping or citing the site.
 *
 * Vendor Documentation Verifications:
 * 1. OAI-SearchBot:
 *    - Vendor: OpenAI (https://platform.openai.com/docs/bots)
 *    - Purpose: SearchGPT indexer; does NOT train models. Surfaces links in OpenAI search products.
 * 2. ChatGPT-User:
 *    - Vendor: OpenAI (https://platform.openai.com/docs/bots)
 *    - Purpose: Live user-directed browsing sessions inside ChatGPT.
 * 3. GPTBot:
 *    - Vendor: OpenAI (https://platform.openai.com/docs/bots)
 *    - Purpose: Crawls web data to train OpenAI foundation models.
 * 4. Claude-SearchBot:
 *    - Vendor: Anthropic (https://docs.anthropic.com/en/docs/claude-searchbot)
 *    - Purpose: Real-time search engine crawler for Claude search and live citations.
 * 5. ClaudeBot:
 *    - Vendor: Anthropic (https://docs.anthropic.com/en/docs/claude-searchbot)
 *    - Purpose: Training crawler for Anthropic foundation models.
 * 6. PerplexityBot:
 *    - Vendor: Perplexity AI (https://docs.perplexity.ai/docs/perplexitybot)
 *    - Purpose: Indexer used by Perplexity to discover and cite web sources in answers.
 * 7. Google-Extended:
 *    - Vendor: Google (https://developers.google.com/search/docs/crawling-indexing/google-extended)
 *    - Purpose: Controls Gemini and Vertex AI generative model training. Does NOT affect Google Search ranking or Googlebot.
 * 8. CCBot:
 *    - Vendor: Common Crawl (https://commoncrawl.org/faq)
 *    - Purpose: Open-web scraping dataset widely downloaded for LLM pre-training.
 */
export const AI_CRAWLER_POLICY: "CITATIONS_ONLY" | "ALLOW_ALL" | "DISALLOW_ALL" = "CITATIONS_ONLY";

const AI_SEARCH_AND_CITATION_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "PerplexityBot",
];

const AI_TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "CCBot",
  "Bytespider",
  "Diffbot",
];

export default function robots(): MetadataRoute.Robots {
  const privateDisallow = [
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
  ];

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
      ...aiRules,
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
