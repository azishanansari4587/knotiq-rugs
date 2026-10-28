/**
 * Knotiq Rugs - Automated Technical SEO Crawl Audit Script
 * Free Screaming Frog alternative tailored for Next.js App Router.
 *
 * Usage:
 *   npm run seo:audit
 *   node --experimental-strip-types scripts/seo-audit.ts
 *   AUDIT_BASE_URL=http://localhost:3000 npm run seo:audit
 */

import * as fs from "node:fs";
import * as path from "node:path";
import * as http from "node:http";
import * as https from "node:https";

interface CrawlResult {
  url: string;
  finalUrl: string;
  statusCode: number;
  redirectChain: Array<{ from: string; to: string; status: number }>;
  canonical: string | null;
  canonicalChecks: {
    present: boolean;
    isAbsolute: boolean;
    isHttps: boolean;
    isWww: boolean;
    isSelfReferencing: boolean;
  };
  metaRobots: string | null;
  xRobotsTag: string | null;
  isIndexable: boolean;
  title: string | null;
  titleLength: number;
  description: string | null;
  descriptionLength: number;
  h1Count: number;
  h1Texts: string[];
  hreflangs: Array<{ lang: string; href: string }>;
  jsonLdBlocks: Array<{
    valid: boolean;
    types: string[];
    rawSnippet?: string;
    error?: string;
  }>;
  totalImages: number;
  imagesWithoutAlt: number;
  missingAltSamples: string[];
  internalLinks: string[];
  error?: string;
}

interface AuditSummary {
  auditDate: string;
  targetOrigin: string;
  sitemapUrl: string;
  totalUrls: number;
  crawledUrls: number;
  statusCodes: Record<string, number>;
  issues: {
    brokenUrls: Array<{ url: string; status: number }>;
    redirectChains: Array<{ url: string; hops: number; chain: string[] }>;
    missingCanonical: string[];
    nonSelfReferencingCanonical: Array<{ url: string; canonical: string }>;
    nonWwwCanonical: Array<{ url: string; canonical: string }>;
    nonHttpsCanonical: Array<{ url: string; canonical: string }>;
    noIndexUrls: string[];
    missingH1: string[];
    multipleH1: Array<{ url: string; count: number; h1s: string[] }>;
    duplicateTitles: Array<{ title: string; count: number; urls: string[] }>;
    missingTitle: string[];
    duplicateDescriptions: Array<{ description: string; count: number; urls: string[] }>;
    missingDescription: string[];
    hreflangReciprocityErrors: Array<{
      url: string;
      targetLang: string;
      targetHref: string;
      issue: string;
    }>;
    jsonLdErrors: Array<{ url: string; error: string }>;
    imagesMissingAlt: Array<{ url: string; count: number; samples: string[] }>;
    brokenInternalLinks: Array<{ source: string; target: string; status: number }>;
    orphanPages: Array<{ url: string; inboundCount: number }>;
  };
  results: CrawlResult[];
}

const DEFAULT_ORIGIN = process.env.AUDIT_BASE_URL || "https://www.knotiqrugs.com";
const AUDIT_TARGET = process.env.AUDIT_TARGET;
const SITEMAP_URL = process.env.SITEMAP_URL || `${DEFAULT_ORIGIN}/sitemap.xml`;
const CONCURRENCY = 4;
const USER_AGENT = "Knotiq-SEO-Crawler/1.0 (+https://www.knotiqrugs.com/seo-bot)";

/**
 * Fetch a URL with redirect detection (doesn't follow redirects automatically)
 */
function fetchSingle(rawUrl: string, method: string = "GET", retries: number = 2): Promise<{
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  body: string;
}> {
  return new Promise((resolve, reject) => {
    function attempt(remaining: number) {
      try {
        let requestUrl = rawUrl;
        const parsedOriginal = new URL(rawUrl);
        const headers: Record<string, string> = {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
        };
        if (AUDIT_TARGET) {
          const target = new URL(AUDIT_TARGET);
          requestUrl = `${target.origin}${parsedOriginal.pathname}${parsedOriginal.search}`;
          headers["Host"] = parsedOriginal.host;
          headers["x-forwarded-proto"] = parsedOriginal.protocol.replace(":", "");
        }
        const parsed = new URL(requestUrl);
        const isHttps = parsed.protocol === "https:";
        const client = isHttps ? https : http;

        const req = client.request(
          parsed,
          {
            method,
            headers,
            timeout: 35000,
          },
          (res) => {
            let body = "";
            res.on("data", (chunk) => {
              if (body.length < 2 * 1024 * 1024) {
                body += chunk.toString();
              }
            });
            res.on("end", () => {
              resolve({
                statusCode: res.statusCode || 0,
                headers: res.headers,
                body,
              });
            });
          }
        );

        req.on("timeout", () => {
          req.destroy();
          if (remaining > 0) {
            setTimeout(() => attempt(remaining - 1), 1500);
          } else {
            reject(new Error(`Timeout fetching ${rawUrl}`));
          }
        });

        req.on("error", (err) => {
          if (remaining > 0) {
            setTimeout(() => attempt(remaining - 1), 1500);
          } else {
            reject(err);
          }
        });

        req.end();
      } catch (e) {
        reject(e);
      }
    }

    attempt(retries);
  });
}

/**
 * Fetch URL following redirects and record the entire chain
 */
async function fetchWithChain(
  initialUrl: string
): Promise<{
  finalUrl: string;
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  body: string;
  chain: Array<{ from: string; to: string; status: number }>;
}> {
  const chain: Array<{ from: string; to: string; status: number }> = [];
  let currentUrl = initialUrl;
  let hops = 0;
  const maxHops = 8;

  while (hops < maxHops) {
    const res = await fetchSingle(currentUrl);
    const status = res.statusCode;

    // Check for redirect
    if ([301, 302, 307, 308].includes(status) && res.headers.location) {
      const nextLocation = new URL(res.headers.location, currentUrl).toString();
      chain.push({ from: currentUrl, to: nextLocation, status });
      currentUrl = nextLocation;
      hops++;
      continue;
    }

    return {
      finalUrl: currentUrl,
      statusCode: status,
      headers: res.headers,
      body: res.body,
      chain,
    };
  }

  throw new Error(`Max redirect hops (${maxHops}) exceeded for ${initialUrl}`);
}

/**
 * Extract XML sitemap URLs and alternates
 */
async function getSitemapUrls(sitemapUrl: string): Promise<string[]> {
  console.log(`[Crawler] Fetching sitemap from: ${sitemapUrl}`);
  const res = await fetchSingle(sitemapUrl);
  if (res.statusCode !== 200) {
    throw new Error(`Failed to load sitemap: HTTP ${res.statusCode}`);
  }

  const urls: Set<string> = new Set();
  const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/gi;
  let match: RegExpExecArray | null;
  while ((match = locRegex.exec(res.body)) !== null) {
    const u = match[1].trim();
    if (!u.endsWith(".xml")) {
      urls.add(u);
    }
  }

  // Also extract alternates from sitemap if present
  const altRegex = /<xhtml:link[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*\/>/gi;
  while ((match = altRegex.exec(res.body)) !== null) {
    urls.add(match[1].trim());
  }

  return Array.from(urls);
}

/**
 * Parse an HTML document and extract SEO metrics
 */
function parseHtmlSeo(url: string, finalUrl: string, body: string, headers: http.IncomingHttpHeaders): Omit<CrawlResult, "url" | "finalUrl" | "statusCode" | "redirectChain"> {
  // Canonical tag
  const canonicalMatch = body.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) ||
    body.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : null;

  const canonicalChecks = {
    present: Boolean(canonical),
    isAbsolute: Boolean(canonical && /^https?:\/\//i.test(canonical)),
    isHttps: Boolean(canonical && /^https:\/\//i.test(canonical)),
    isWww: Boolean(canonical && /^https?:\/\/www\./i.test(canonical)),
    isSelfReferencing: false,
  };

  if (canonical) {
    const normCanonical = canonical.replace(/\/+$/, "").toLowerCase();
    const normFinal = finalUrl.replace(/\/+$/, "").toLowerCase();
    canonicalChecks.isSelfReferencing = normCanonical === normFinal;
  }

  // Meta robots
  const metaRobotsMatch = body.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i);
  const metaRobots = metaRobotsMatch ? metaRobotsMatch[1].trim() : null;
  const xRobotsTag = (headers["x-robots-tag"] as string) || null;

  const robotsCombined = `${metaRobots || ""} ${xRobotsTag || ""}`.toLowerCase();
  const isNoIndex = robotsCombined.includes("noindex");
  const isIndexable = !isNoIndex;

  // Title
  const titleMatch = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : null;
  const titleLength = title ? title.length : 0;

  // Meta description
  const descMatch = body.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
    body.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
  const description = descMatch ? descMatch[1].replace(/\s+/g, " ").trim() : null;
  const descriptionLength = description ? description.length : 0;

  // H1 tags
  const h1Regex = /<h1[^>]*>([\s\S]*?)<\/h1>/gi;
  const h1Texts: string[] = [];
  let h1M: RegExpExecArray | null;
  while ((h1M = h1Regex.exec(body)) !== null) {
    const text = h1M[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (text) h1Texts.push(text);
  }
  const h1Count = h1Texts.length;

  // Hreflang alternates
  const hreflangs: Array<{ lang: string; href: string }> = [];
  const hreflangRegex = /<link[^>]*rel=["']alternate["'][^>]*hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)["']/gi;
  let hfM: RegExpExecArray | null;
  while ((hfM = hreflangRegex.exec(body)) !== null) {
    hreflangs.push({ lang: hfM[1].trim(), href: hfM[2].trim() });
  }
  const hreflangRegex2 = /<link[^>]*href=["']([^"']+)["'][^>]*hreflang=["']([^"']+)["'][^>]*rel=["']alternate["']/gi;
  while ((hfM = hreflangRegex2.exec(body)) !== null) {
    hreflangs.push({ lang: hfM[2].trim(), href: hfM[1].trim() });
  }

  // JSON-LD scripts
  const jsonLdBlocks: Array<{ valid: boolean; types: string[]; rawSnippet?: string; error?: string }> = [];
  const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ldM: RegExpExecArray | null;
  while ((ldM = jsonLdRegex.exec(body)) !== null) {
    const content = ldM[1].trim();
    try {
      const parsed = JSON.parse(content);
      const types: string[] = [];

      function extractTypes(obj: any) {
        if (!obj || typeof obj !== "object") return;
        if (obj["@type"]) {
          if (Array.isArray(obj["@type"])) types.push(...obj["@type"]);
          else types.push(String(obj["@type"]));
        }
        if (Array.isArray(obj["@graph"])) {
          for (const item of obj["@graph"]) extractTypes(item);
        }
        if (Array.isArray(obj.itemListElement)) {
          for (const item of obj.itemListElement) extractTypes(item);
        }
      }
      extractTypes(parsed);

      jsonLdBlocks.push({ valid: true, types });
    } catch (err: any) {
      jsonLdBlocks.push({
        valid: false,
        types: [],
        rawSnippet: content.slice(0, 120),
        error: err.message,
      });
    }
  }

  // Images without alt
  const imgRegex = /<img\b([^>]*?)>/gi;
  let totalImages = 0;
  let imagesWithoutAlt = 0;
  const missingAltSamples: string[] = [];
  let imgM: RegExpExecArray | null;
  while ((imgM = imgRegex.exec(body)) !== null) {
    totalImages++;
    const attrs = imgM[1];
    const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
    const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
    const src = srcMatch ? srcMatch[1] : "unknown";

    if (!altMatch || !altMatch[1].trim()) {
      imagesWithoutAlt++;
      if (missingAltSamples.length < 5) {
        missingAltSamples.push(src);
      }
    }
  }

  // Internal links
  const aRegex = /<a\b[^>]*href=["']([^"'#]+)["']/gi;
  const internalLinks: Set<string> = new Set();
  let aM: RegExpExecArray | null;
  while ((aM = aRegex.exec(body)) !== null) {
    const rawHref = aM[1].trim();
    if (rawHref.startsWith("/") || rawHref.startsWith(DEFAULT_ORIGIN)) {
      try {
        const full = new URL(rawHref, DEFAULT_ORIGIN).toString();
        internalLinks.add(full);
      } catch {
        // ignore invalid url
      }
    }
  }

  return {
    canonical,
    canonicalChecks,
    metaRobots,
    xRobotsTag,
    isIndexable,
    title,
    titleLength,
    description,
    descriptionLength,
    h1Count,
    h1Texts,
    hreflangs,
    jsonLdBlocks,
    totalImages,
    imagesWithoutAlt,
    missingAltSamples,
    internalLinks: Array.from(internalLinks),
  };
}

/**
 * Worker pool to process URLs with concurrency
 */
async function runCrawler(urls: string[]): Promise<CrawlResult[]> {
  const results: CrawlResult[] = [];
  let index = 0;
  const total = urls.length;

  console.log(`[Crawler] Starting crawl of ${total} URLs (Concurrency: ${CONCURRENCY})...`);

  async function worker(workerId: number) {
    while (index < total) {
      const myIdx = index++;
      const targetUrl = urls[myIdx];
      const percent = Math.round(((myIdx + 1) / total) * 100);

      try {
        const fetched = await fetchWithChain(targetUrl);
        const parsed = parseHtmlSeo(targetUrl, fetched.finalUrl, fetched.body, fetched.headers);

        results.push({
          url: targetUrl,
          finalUrl: fetched.finalUrl,
          statusCode: fetched.statusCode,
          redirectChain: fetched.chain,
          ...parsed,
        });

        const statusTag = fetched.statusCode === 200 ? "OK" : `HTTP ${fetched.statusCode}`;
        process.stdout.write(`\r[${percent}%] (${myIdx + 1}/${total}) ${targetUrl.replace(DEFAULT_ORIGIN, "") || "/"} [${statusTag}]   `);
      } catch (err: any) {
        results.push({
          url: targetUrl,
          finalUrl: targetUrl,
          statusCode: 0,
          redirectChain: [],
          canonical: null,
          canonicalChecks: {
            present: false,
            isAbsolute: false,
            isHttps: false,
            isWww: false,
            isSelfReferencing: false,
          },
          metaRobots: null,
          xRobotsTag: null,
          isIndexable: false,
          title: null,
          titleLength: 0,
          description: null,
          descriptionLength: 0,
          h1Count: 0,
          h1Texts: [],
          hreflangs: [],
          jsonLdBlocks: [],
          totalImages: 0,
          imagesWithoutAlt: 0,
          missingAltSamples: [],
          internalLinks: [],
          error: err.message,
        });
        process.stdout.write(`\r[${percent}%] (${myIdx + 1}/${total}) ${targetUrl.replace(DEFAULT_ORIGIN, "")} [ERROR]   `);
      }
    }
  }

  const workers = Array.from({ length: CONCURRENCY }, (_, i) => worker(i + 1));
  await Promise.all(workers);
  console.log("\n[Crawler] Crawl completed.");
  return results;
}

/**
 * Cross-page post processing analysis
 */
function analyzeAudit(results: CrawlResult[], sitemapUrl: string): AuditSummary {
  const statusCodes: Record<string, number> = {};
  const brokenUrls: Array<{ url: string; status: number }> = [];
  const redirectChains: Array<{ url: string; hops: number; chain: string[] }> = [];
  const missingCanonical: string[] = [];
  const nonSelfReferencingCanonical: Array<{ url: string; canonical: string }> = [];
  const nonWwwCanonical: Array<{ url: string; canonical: string }> = [];
  const nonHttpsCanonical: Array<{ url: string; canonical: string }> = [];
  const noIndexUrls: string[] = [];
  const missingH1: string[] = [];
  const multipleH1: Array<{ url: string; count: number; h1s: string[] }> = [];
  const missingTitle: string[] = [];
  const missingDescription: string[] = [];
  const jsonLdErrors: Array<{ url: string; error: string }> = [];
  const imagesMissingAlt: Array<{ url: string; count: number; samples: string[] }> = [];

  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();
  const urlMap = new Map<string, CrawlResult>();

  for (const r of results) {
    urlMap.set(r.url, r);
    urlMap.set(r.finalUrl, r);
    urlMap.set(r.url.replace(/\/+$/, ""), r);
    urlMap.set(r.finalUrl.replace(/\/+$/, ""), r);

    // Status codes
    const code = String(r.statusCode);
    statusCodes[code] = (statusCodes[code] || 0) + 1;

    if (r.statusCode >= 400 || r.statusCode === 0) {
      brokenUrls.push({ url: r.url, status: r.statusCode });
    }

    if (r.redirectChain.length > 0) {
      redirectChains.push({
        url: r.url,
        hops: r.redirectChain.length,
        chain: r.redirectChain.map((h) => `${h.from} -> (${h.status}) -> ${h.to}`),
      });
    }

    // Canonical checks
    if (!r.canonicalChecks.present) {
      missingCanonical.push(r.url);
    } else {
      if (!r.canonicalChecks.isSelfReferencing) {
        nonSelfReferencingCanonical.push({ url: r.url, canonical: r.canonical || "" });
      }
      if (!r.canonicalChecks.isWww) {
        nonWwwCanonical.push({ url: r.url, canonical: r.canonical || "" });
      }
      if (!r.canonicalChecks.isHttps) {
        nonHttpsCanonical.push({ url: r.url, canonical: r.canonical || "" });
      }
    }

    // Robots
    if (!r.isIndexable) {
      noIndexUrls.push(r.url);
    }

    // H1
    if (r.h1Count === 0) {
      missingH1.push(r.url);
    } else if (r.h1Count > 1) {
      multipleH1.push({ url: r.url, count: r.h1Count, h1s: r.h1Texts });
    }

    // Title
    if (!r.title) {
      missingTitle.push(r.url);
    } else {
      const list = titleMap.get(r.title) || [];
      list.push(r.url);
      titleMap.set(r.title, list);
    }

    // Description
    if (!r.description) {
      missingDescription.push(r.url);
    } else {
      const list = descMap.get(r.description) || [];
      list.push(r.url);
      descMap.set(r.description, list);
    }

    // JSON-LD errors
    for (const b of r.jsonLdBlocks) {
      if (!b.valid && b.error) {
        jsonLdErrors.push({ url: r.url, error: b.error });
      }
    }

    // Missing Alt
    if (r.imagesWithoutAlt > 0) {
      imagesMissingAlt.push({
        url: r.url,
        count: r.imagesWithoutAlt,
        samples: r.missingAltSamples,
      });
    }
  }

  // Duplicate titles (>1 url)
  const duplicateTitles: Array<{ title: string; count: number; urls: string[] }> = [];
  for (const [title, list] of titleMap.entries()) {
    if (list.length > 1) {
      duplicateTitles.push({ title, count: list.length, urls: list });
    }
  }

  // Duplicate descriptions (>1 url)
  const duplicateDescriptions: Array<{ description: string; count: number; urls: string[] }> = [];
  for (const [desc, list] of descMap.entries()) {
    if (list.length > 1) {
      duplicateDescriptions.push({ description: desc, count: list.length, urls: list });
    }
  }

  // Hreflang Reciprocity Check
  const hreflangReciprocityErrors: Array<{
    url: string;
    targetLang: string;
    targetHref: string;
    issue: string;
  }> = [];

  for (const r of results) {
    for (const hf of r.hreflangs) {
      // Find reciprocal entry
      const normHref = hf.href.replace(/\/+$/, "");
      const targetEntry = urlMap.get(normHref) || urlMap.get(hf.href);
      if (!targetEntry) {
        hreflangReciprocityErrors.push({
          url: r.url,
          targetLang: hf.lang,
          targetHref: hf.href,
          issue: "Target URL not in crawled sitemap",
        });
      } else {
        // Does target have reciprocal link pointing back to r.url?
        const hasReciprocal = targetEntry.hreflangs.some(
          (th) => th.href.replace(/\/+$/, "") === r.url.replace(/\/+$/, "")
        );
        if (!hasReciprocal && hf.lang !== "x-default") {
          hreflangReciprocityErrors.push({
            url: r.url,
            targetLang: hf.lang,
            targetHref: hf.href,
            issue: "Missing reciprocal hreflang pointing back to source",
          });
        }
      }
    }
  }

  // Check broken internal links
  const brokenInternalLinks: Array<{ source: string; target: string; status: number }> = [];
  for (const r of results) {
    for (const link of r.internalLinks) {
      const targetEntry = urlMap.get(link);
      if (targetEntry && (targetEntry.statusCode >= 400 || targetEntry.statusCode === 0)) {
        brokenInternalLinks.push({
          source: r.url,
          target: link,
          status: targetEntry.statusCode,
        });
      }
    }
  }

  function normalizeUrlPath(u: string): string {
    try {
      const p = new URL(u).pathname.replace(/\/+$/, "");
      return p === "" ? "/" : p;
    } catch {
      return u;
    }
  }

  // Inbound links map & Orphan Pages detection
  const inboundCountMap = new Map<string, number>();
  for (const r of results) {
    const norm = normalizeUrlPath(r.url);
    inboundCountMap.set(norm, 0);
  }

  for (const r of results) {
    const sourceNorm = normalizeUrlPath(r.url);
    for (const link of r.internalLinks) {
      const targetNorm = normalizeUrlPath(link);
      if (inboundCountMap.has(targetNorm) && targetNorm !== sourceNorm) {
        inboundCountMap.set(targetNorm, (inboundCountMap.get(targetNorm) || 0) + 1);
      }
    }
  }

  const orphanPages: Array<{ url: string; inboundCount: number }> = [];
  for (const r of results) {
    const norm = normalizeUrlPath(r.url);
    const count = inboundCountMap.get(norm) || 0;
    const isRoot = norm === "/" || norm === "/ar";
    if (count === 0 && !isRoot) {
      if (!orphanPages.some((o) => normalizeUrlPath(o.url) === norm)) {
        orphanPages.push({ url: r.url, inboundCount: 0 });
      }
    }
  }

  const today = new Date().toISOString().split("T")[0];

  return {
    auditDate: today,
    targetOrigin: DEFAULT_ORIGIN,
    sitemapUrl,
    totalUrls: results.length,
    crawledUrls: results.length,
    statusCodes,
    issues: {
      brokenUrls,
      redirectChains,
      missingCanonical,
      nonSelfReferencingCanonical,
      nonWwwCanonical,
      nonHttpsCanonical,
      noIndexUrls,
      missingH1,
      multipleH1,
      duplicateTitles,
      missingTitle,
      duplicateDescriptions,
      missingDescription,
      hreflangReciprocityErrors,
      jsonLdErrors,
      imagesMissingAlt,
      brokenInternalLinks,
      orphanPages,
    },
    results,
  };
}

/**
 * Format markdown report summary
 */
function generateMarkdownSummary(summary: AuditSummary, diffMarkdown: string = ""): string {
  const { issues } = summary;
  return `# SEO Crawl Audit Summary (${summary.auditDate})

**Target Origin:** \`${summary.targetOrigin}\`
**Sitemap:** \`${summary.sitemapUrl}\`
**Total URLs Crawled:** **${summary.totalUrls}**
${diffMarkdown ? `\n${diffMarkdown.trim()}\n` : ""}
---

## 1. HTTP Status Overview
| Status Code | Count | Notes |
|:---|:---:|:---|
${Object.entries(summary.statusCodes)
  .map(([code, count]) => `| **${code}** | ${count} | ${code === "200" ? "Healthy" : code.startsWith("3") ? "Redirect" : "Issue"} |`)
  .join("\n")}

${
  issues.brokenUrls.length > 0
    ? `### 4xx/5xx Broken URLs (${issues.brokenUrls.length})
${issues.brokenUrls.map((b) => `- [HTTP ${b.status}] \`${b.url}\``).join("\n")}
`
    : `> [!NOTE]\n> **No 4xx or 5xx broken URLs detected in sitemap.**`
}

---

## 2. Redirect Chains (${issues.redirectChains.length})
${
  issues.redirectChains.length > 0
    ? issues.redirectChains
        .map((r) => `- **${r.url}** (${r.hops} hops)\n${r.chain.map((c) => `  - \`${c}\``).join("\n")}`)
        .join("\n")
    : `> [!NOTE]\n> **No multi-hop redirect chains found in sitemap URLs.**`
}

---

## 3. Canonical Tag Audit
- **Missing Canonical Tag:** ${issues.missingCanonical.length}
- **Non-Self-Referencing Canonical:** ${issues.nonSelfReferencingCanonical.length}
- **Non-HTTPS Canonical:** ${issues.nonHttpsCanonical.length}
- **Non-WWW Canonical:** ${issues.nonWwwCanonical.length}

${
  issues.nonSelfReferencingCanonical.length > 0
    ? `### Non-Self-Referencing Samples:
${issues.nonSelfReferencingCanonical
  .slice(0, 10)
  .map((i) => `- \`${i.url}\` -> canonical: \`${i.canonical}\``)
  .join("\n")}
`
    : `> [!NOTE]\n> **All canonicals are correctly self-referencing.**`
}

---

## 4. Heading Structure (H1 Audit)
- **Pages Missing H1:** ${issues.missingH1.length}
- **Pages with Multiple H1s:** ${issues.multipleH1.length}

${
  issues.missingH1.length > 0
    ? `### Pages Missing H1:
${issues.missingH1.map((u) => `- \`${u}\``).join("\n")}
`
    : ""
}

${
  issues.multipleH1.length > 0
    ? `### Pages with Multiple H1s:
${issues.multipleH1
  .slice(0, 10)
  .map((m) => `- \`${m.url}\` (${m.count} H1s: "${m.h1s.join('" | "')}")`)
  .join("\n")}
`
    : ""
}

---

## 5. Metadata: Titles & Descriptions
- **Missing Titles:** ${issues.missingTitle.length}
- **Duplicate Titles:** ${issues.duplicateTitles.length} clusters
- **Missing Descriptions:** ${issues.missingDescription.length}
- **Duplicate Descriptions:** ${issues.duplicateDescriptions.length} clusters

${
  issues.duplicateTitles.length > 0
    ? `### Duplicate Title Samples:
${issues.duplicateTitles
  .slice(0, 5)
  .map((d) => `- "${d.title}" (${d.count} pages):\n${d.urls.map((u) => `  - \`${u}\``).join("\n")}`)
  .join("\n")}
`
    : ""
}

---

## 6. Hreflang Reciprocity Audit
- **Reciprocity Errors:** ${issues.hreflangReciprocityErrors.length}

${
  issues.hreflangReciprocityErrors.length > 0
    ? issues.hreflangReciprocityErrors
        .slice(0, 10)
        .map((e) => `- \`${e.url}\` -> [${e.targetLang}] \`${e.targetHref}\`: ${e.issue}`)
        .join("\n")
    : `> [!NOTE]\n> **All English, Arabic, and x-default hreflang alternates are 100% reciprocal.**`
}

---

## 7. Structured Data (JSON-LD)
- **Parse Errors:** ${issues.jsonLdErrors.length}

${
  issues.jsonLdErrors.length > 0
    ? issues.jsonLdErrors.map((e) => `- \`${e.url}\`: ${e.error}`).join("\n")
    : `> [!NOTE]\n> **All JSON-LD blocks across all pages parsed without syntax errors.**`
}

---

## 8. Images Missing Alt Attributes
- **Pages with Images Missing Alt:** ${issues.imagesMissingAlt.length}

${
  issues.imagesMissingAlt.length > 0
    ? issues.imagesMissingAlt
        .slice(0, 10)
        .map((im) => `- \`${im.url}\` (${im.count} images without alt): ${im.samples.slice(0, 2).join(", ")}`)
        .join("\n")
    : `> [!NOTE]\n> **All images have alt attributes.**`
}

---

## 9. Noindex Pages in Sitemap
- **Noindex URLs in Sitemap:** ${issues.noIndexUrls.length}

${
  issues.noIndexUrls.length > 0
    ? issues.noIndexUrls.map((u) => `- \`${u}\``).join("\n")
    : `> [!NOTE]\n> **No noindex pages found in sitemap.xml.**`
}
`;
}


interface AuditReportForDiff {
  auditDate: string;
  totalUrls: number;
  statusCodes?: Record<string, number>;
  issues: {
    brokenUrls: Array<{ url: string; status: number }>;
    redirectChains: Array<{ url: string; hops: number; chain?: string[] }>;
    missingCanonical: string[];
    orphanPages: Array<{ url: string; inboundCount: number }>;
    jsonLdErrors?: Array<{ url: string; error: string }>;
  };
}

interface AuditDiff {
  previousDate: string;
  currentDate: string;
  totalUrlsChange: number;
  newBrokenUrls: Array<{ url: string; status: number }>;
  resolvedBrokenUrls: string[];
  newRedirectChains: Array<{ url: string; hops: number }>;
  resolvedRedirectChains: string[];
  newMissingCanonicals: string[];
  resolvedMissingCanonicals: string[];
  newOrphans: string[];
  resolvedOrphans: string[];
}

function compareAuditReports(prev: AuditReportForDiff, curr: AuditReportForDiff): AuditDiff {
  const prevBroken = new Set(prev.issues?.brokenUrls?.map((b) => b.url) || []);
  const currBroken = new Set(curr.issues?.brokenUrls?.map((b) => b.url) || []);

  const newBrokenUrls = (curr.issues?.brokenUrls || []).filter((b) => !prevBroken.has(b.url));
  const resolvedBrokenUrls = Array.from(prevBroken).filter((u) => !currBroken.has(u));

  const prevChains = new Set(prev.issues?.redirectChains?.map((c) => c.url) || []);
  const currChains = new Set(curr.issues?.redirectChains?.map((c) => c.url) || []);
  const newRedirectChains = (curr.issues?.redirectChains || [])
    .filter((c) => !prevChains.has(c.url))
    .map((c) => ({ url: c.url, hops: c.hops }));
  const resolvedRedirectChains = Array.from(prevChains).filter((u) => !currChains.has(u));

  const prevCanonicals = new Set(prev.issues?.missingCanonical || []);
  const currCanonicals = new Set(curr.issues?.missingCanonical || []);
  const newMissingCanonicals = Array.from(currCanonicals).filter((u) => !prevCanonicals.has(u));
  const resolvedMissingCanonicals = Array.from(prevCanonicals).filter((u) => !currCanonicals.has(u));

  const prevOrphans = new Set(prev.issues?.orphanPages?.map((o) => o.url) || []);
  const currOrphans = new Set(curr.issues?.orphanPages?.map((o) => o.url) || []);
  const newOrphans = Array.from(currOrphans).filter((u) => !prevOrphans.has(u));
  const resolvedOrphans = Array.from(prevOrphans).filter((u) => !currOrphans.has(u));

  return {
    previousDate: prev.auditDate || "Unknown",
    currentDate: curr.auditDate || "Unknown",
    totalUrlsChange: (curr.totalUrls || 0) - (prev.totalUrls || 0),
    newBrokenUrls,
    resolvedBrokenUrls,
    newRedirectChains,
    resolvedRedirectChains,
    newMissingCanonicals,
    resolvedMissingCanonicals,
    newOrphans,
    resolvedOrphans,
  };
}

function formatAuditDiffMarkdown(diff: AuditDiff): string {
  const isClean =
    diff.newBrokenUrls.length === 0 &&
    diff.newRedirectChains.length === 0 &&
    diff.newMissingCanonicals.length === 0 &&
    diff.newOrphans.length === 0;

  return `
## Technical SEO Audit Diff (${diff.previousDate} → ${diff.currentDate})
- **Total URLs Delta:** ${diff.totalUrlsChange >= 0 ? "+" + diff.totalUrlsChange : diff.totalUrlsChange}
- **New Broken URLs (4xx/5xx):** ${diff.newBrokenUrls.length}
- **Resolved Broken URLs:** ${diff.resolvedBrokenUrls.length}
- **New Redirect Chains:** ${diff.newRedirectChains.length}
- **New Missing Canonical Tags:** ${diff.newMissingCanonicals.length}
- **New Orphan Pages:** ${diff.newOrphans.length}

${isClean ? "> [!NOTE]\n> **No regressions detected between audits. All health metrics preserved.**\n" : ""}
${diff.newBrokenUrls.length > 0 ? `### ⚠️ New Broken URLs:\n${diff.newBrokenUrls.map((b) => `- [HTTP ${b.status}] \`${b.url}\``).join("\n")}\n` : ""}
${diff.newRedirectChains.length > 0 ? `### ⚠️ New Redirect Chains:\n${diff.newRedirectChains.map((c) => `- \`${c.url}\` (${c.hops} hops)`).join("\n")}\n` : ""}
${diff.newMissingCanonicals.length > 0 ? `### ⚠️ New Missing Canonicals:\n${diff.newMissingCanonicals.map((u) => `- \`${u}\``).join("\n")}\n` : ""}
${diff.newOrphans.length > 0 ? `### ⚠️ New Orphan Pages:\n${diff.newOrphans.map((u) => `- \`${u}\``).join("\n")}\n` : ""}
`;
}

async function main() {
  const startTime = Date.now();
  console.log("=================================================");
  console.log("    KNOTIQ RUGS - TECHNICAL SEO CRAWL AUDIT      ");
  console.log("=================================================");

  const reportsDir = path.resolve(process.cwd(), "reports");
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const sitemapUrls = await getSitemapUrls(SITEMAP_URL);
  const crawlResults = await runCrawler(sitemapUrls);
  const summary = analyzeAudit(crawlResults, SITEMAP_URL);

  const today = summary.auditDate;
  const jsonPath = path.join(reportsDir, `seo-audit-${today}.json`);
  const mdPath = path.join(reportsDir, `seo-audit-${today}.md`);

  // Detect prior report to compute diff
  let priorReport: any = null;
  if (fs.existsSync(jsonPath)) {
    try {
      priorReport = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    } catch {}
  } else {
    const existingReports = fs
      .readdirSync(reportsDir)
      .filter((f) => f.startsWith("seo-audit-") && f.endsWith(".json"))
      .sort();
    if (existingReports.length > 0) {
      try {
        const lastFile = existingReports[existingReports.length - 1];
        priorReport = JSON.parse(fs.readFileSync(path.join(reportsDir, lastFile), "utf8"));
      } catch {}
    }
  }

  let diffMarkdown = "";
  let auditDiff: AuditDiff | null = null;
  if (priorReport) {
    try {
      auditDiff = compareAuditReports(priorReport, summary as any);
      diffMarkdown = formatAuditDiffMarkdown(auditDiff);
    } catch (e) {
      console.warn("[SEO Audit] Failed to compute report diff:", e);
    }
  }

  fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2), "utf8");
  const markdownContent = generateMarkdownSummary(summary, diffMarkdown);
  fs.writeFileSync(mdPath, markdownContent, "utf8");

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\nAudit completed in ${durationSec}s.`);
  console.log(`JSON Report: ${jsonPath}`);
  console.log(`Markdown Report: ${mdPath}`);

  if (auditDiff) {
    console.log("\n--- AUDIT REGRESSION DIFF (vs prior) ---");
    console.log(`Comparing with: ${auditDiff.previousDate}`);
    console.log(`Total URLs Delta: ${auditDiff.totalUrlsChange >= 0 ? "+" + auditDiff.totalUrlsChange : auditDiff.totalUrlsChange}`);
    console.log(`New Broken URLs: ${auditDiff.newBrokenUrls.length}`);
    console.log(`New Redirect Chains: ${auditDiff.newRedirectChains.length}`);
    console.log(`New Missing Canonicals: ${auditDiff.newMissingCanonicals.length}`);
    console.log(`New Orphan Pages: ${auditDiff.newOrphans.length}`);
  }

  console.log("\n--- AUDIT SUMMARY HIGHLIGHTS ---");
  console.log(`Total URLs: ${summary.totalUrls}`);
  console.log(`Status 200: ${summary.statusCodes["200"] || 0}`);
  console.log(`Broken URLs (4xx/5xx): ${summary.issues.brokenUrls.length}`);
  console.log(`Redirect Chains: ${summary.issues.redirectChains.length}`);
  console.log(`Missing Canonical: ${summary.issues.missingCanonical.length}`);
  console.log(`Hreflang Errors: ${summary.issues.hreflangReciprocityErrors.length}`);
  console.log(`JSON-LD Errors: ${summary.issues.jsonLdErrors.length}`);
  console.log(`Images Missing Alt Pages: ${summary.issues.imagesMissingAlt.length}`);
  console.log(`Orphan Pages: ${summary.issues.orphanPages.length}`);
  console.log("=================================================");
}

main().catch((err) => {
  console.error("FATAL ERROR in SEO Audit:", err);
  process.exit(1);
});
