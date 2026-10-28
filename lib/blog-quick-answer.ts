/**
 * Blog & Guide Quick Answer Helper
 *
 * Implements Answer-First methodology for AI/GEO search visibility:
 * - 40–60 words concise executive summary
 * - Featured at the top of the article as a dedicated callout
 * - Injected into Article/BlogPosting schema abstract and FAQPage schema
 * - Seamlessly stored with keyTakeaways using QUICK_ANSWER: prefix
 */

export const QUICK_ANSWER_PREFIX = "QUICK_ANSWER:";

export interface ParsedKeyTakeaways {
  quickAnswer: string | null;
  bullets: string[];
}

/**
 * Counts words in a string (handling hyphenated and whitespace variations)
 */
export function countWords(text: string): number {
  if (!text) return 0;
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (!cleaned) return 0;
  return cleaned.split(" ").length;
}

/**
 * Parses raw keyTakeaways from Prisma (Json) into quickAnswer + bullet points
 */
export function parseKeyTakeaways(raw: unknown): ParsedKeyTakeaways {
  if (!raw) {
    return { quickAnswer: null, bullets: [] };
  }

  if (Array.isArray(raw)) {
    let quickAnswer: string | null = null;
    const bullets: string[] = [];

    for (const item of raw) {
      if (typeof item === "string") {
        const trimmed = item.trim();
        if (trimmed.startsWith(QUICK_ANSWER_PREFIX)) {
          quickAnswer = trimmed.slice(QUICK_ANSWER_PREFIX.length).trim();
        } else if (trimmed.length > 0) {
          bullets.push(trimmed);
        }
      }
    }

    return { quickAnswer, bullets };
  }

  if (typeof raw === "object" && raw !== null) {
    const obj = raw as Record<string, unknown>;
    const quickAnswer = typeof obj.quickAnswer === "string" ? obj.quickAnswer.trim() : null;
    const rawBullets = Array.isArray(obj.bullets) ? obj.bullets : [];
    const bullets = rawBullets.filter((b): b is string => typeof b === "string" && b.trim().length > 0);
    return { quickAnswer, bullets };
  }

  return { quickAnswer: null, bullets: [] };
}

/**
 * Packages quickAnswer and bullet points into a serializable array for Prisma JSON column
 */
export function serializeKeyTakeaways(quickAnswer: string | null | undefined, bullets: string[]): string[] {
  const result: string[] = [];

  if (quickAnswer && quickAnswer.trim().length > 0) {
    result.push(`${QUICK_ANSWER_PREFIX} ${quickAnswer.trim()}`);
  }

  for (const bullet of bullets) {
    const trimmed = bullet.trim();
    if (trimmed && !trimmed.startsWith(QUICK_ANSWER_PREFIX)) {
      result.push(trimmed);
    }
  }

  return result;
}

/**
 * Extracts a fallback quick answer from article HTML if no explicit quick answer was set
 * e.g., <p><strong>Quick Answer...:</strong> (text)</p>
 */
export function extractQuickAnswerFromHtml(html: string): string | null {
  if (!html) return null;
  const match = html.match(/<(?:p|div)[^>]*>\s*<strong[^>]*>(?:Quick Answer|Definitive Takeaway|Summary|The Verdict)[^<]*:?\s*<\/strong>\s*([^<]+)/i);
  if (match && match[1]) {
    const candidate = match[1].trim();
    if (candidate.length >= 30) {
      return candidate;
    }
  }
  return null;
}

