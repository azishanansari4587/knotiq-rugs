/**
 * Bot & Crawler Detection Filter
 * Filters out search spiders, uptime monitors, and headless testing harnesses.
 */

const KNOWN_BOT_PATTERNS: Array<{ name: string; pattern: RegExp }> = [
  { name: "Googlebot", pattern: /Googlebot|Google-InspectionTool|Mediapartners-Google/i },
  { name: "Bingbot", pattern: /bingbot|msnbot|BingPreview/i },
  { name: "Baiduspider", pattern: /Baiduspider/i },
  { name: "YandexBot", pattern: /YandexBot|YandexImages/i },
  { name: "DuckDuckBot", pattern: /DuckDuckBot/i },
  { name: "AhrefsBot", pattern: /AhrefsBot/i },
  { name: "SemrushBot", pattern: /SemrushBot/i },
  { name: "Applebot", pattern: /Applebot/i },
  { name: "MJ12bot", pattern: /MJ12bot/i },
  { name: "PetalBot", pattern: /PetalBot/i },
  { name: "Bytespider", pattern: /Bytespider/i },
  { name: "DotBot", pattern: /DotBot/i },
  { name: "HeadlessChrome", pattern: /HeadlessChrome/i },
  { name: "Puppeteer", pattern: /Puppeteer/i },
  { name: "Playwright", pattern: /Playwright/i },
  { name: "Selenium", pattern: /Selenium|WebDriver/i },
  { name: "Lighthouse", pattern: /Lighthouse|Chrome-Lighthouse/i },
  { name: "Crawler/Scraper", pattern: /bot|spider|crawl|scraper|curl|wget|python-requests|Go-http-client|axios/i },
  { name: "SocialPreview", pattern: /facebookexternalhit|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Discordbot/i },
];

export function detectBot(userAgent: string | null | undefined): { isBot: boolean; botName?: string } {
  if (!userAgent || typeof userAgent !== "string" || userAgent.trim() === "") {
    return { isBot: true, botName: "Empty User-Agent" };
  }

  for (const { name, pattern } of KNOWN_BOT_PATTERNS) {
    if (pattern.test(userAgent)) {
      return { isBot: true, botName: name };
    }
  }

  return { isBot: false };
}
