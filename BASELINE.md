# Knotiq Rugs — Technical SEO & GEO Baseline Measure (Phase 0)

**Date of Measurement:** 2026-10-28  
**Branch:** `feat/seo-geo-visibility`  
**Site URL:** `https://www.knotiqrugs.com`  
**Stack:** Next.js 16.3.8 (App Router), React 19.2.3, Tailwind v4, Prisma 5.22.0 (Remote MySQL), i18n (`[locale]`)

---

## 1. Host Redirection & Canonical Origin Audit

### Live `curl -sI` HTTP Status & Location Chain

| Initial URL | Hop 1 Status & Location | Hop 2 Status & Location | Terminal Status | Chain Evaluation |
|:---|:---|:---|:---:|:---|
| `http://knotiqrugs.com` | `308 Permanent Redirect`<br>`Location: https://knotiqrugs.com/` | `308 Permanent Redirect`<br>`Location: https://www.knotiqrugs.com/` | `200 OK` | ⚠️ **2 Hops (Inefficient)**: HTTP->HTTPS upgrade first, then Apex->WWW redirect. |
| `https://knotiqrugs.com` | `308 Permanent Redirect`<br>`Location: https://www.knotiqrugs.com/` | — | `200 OK` | ✅ **1 Hop** (Apex -> WWW) |
| `http://www.knotiqrugs.com` | `308 Permanent Redirect`<br>`Location: https://www.knotiqrugs.com/` | — | `200 OK` | ✅ **1 Hop** (HTTP -> HTTPS) |
| `https://www.knotiqrugs.com` | `200 OK` | — | `200 OK` | ✅ **Canonical Host (200 OK)** |

### Hosting vs Repo Configuration Analysis
- **Repo Inspection:** Neither `next.config.ts` nor `middleware.ts` currently contains host canonicalization logic (e.g. non-www to www or http to https).
- **Origin Layer:** Redirection is handled entirely at the **Vercel Edge / DNS** level.
- **Issues Identified:**
  1. Vercel issues `308 Permanent Redirect` rather than traditional `301 Moved Permanently`.
  2. `http://knotiqrugs.com` incurs a **2-hop redirect chain** (Hop 1: HTTP -> HTTPS on apex, Hop 2: apex -> `www`). For search crawlers and performance, this should be collapsed into a **single 301 hop** directly to `https://www.knotiqrugs.com`.

---

## 2. Technical SEO Crawl Audit (178 URLs)

A dedicated full-site crawl engine (`scripts/seo-audit.ts`) was implemented with zero third-party crawler restrictions, providing a permanent, free replacement for Screaming Frog (available via `npm run seo:audit`).

- **Artifacts Generated:**
  - Full JSON Dataset: `reports/seo-audit-2026-10-28.json`
  - Markdown Summary: `reports/seo-audit-2026-10-28.md`

### Crawl Metrics Summary

| Audit Item | Count | Baseline Status | Notes / Action Items |
|:---|:---:|:---:|:---|
| **Total URLs in Sitemap** | 178 | ✅ Verified | 100% of URLs crawled |
| **HTTP 200 OK** | 178 | ✅ 100% | All URLs respond with 200 OK |
| **4xx / 5xx Broken URLs** | 0 | ✅ Zero | No dead links or server errors |
| **Internal Redirect Chains** | 0 | ✅ Zero | No redirect hops in sitemap URLs |
| **Missing Canonical Tags** | 0 | ✅ Zero | Every indexable page has a `<link rel="canonical">` |
| **Non-Self-Referencing Canonicals** | **22** | ❌ **High Priority** | Arabic (`/ar/...`) pages point their canonicals to English (`https://www.knotiqrugs.com/...`). This erroneously instructs Google to de-index the Arabic versions! |
| **Hreflang Reciprocity Errors** | **4** | ⚠️ Fix Needed | `/data-deletion` and `/ar/data-deletion` point hreflang alternates to Home instead of `/data-deletion`. |
| **Heading Structure (H1)** | 0 missing, 0 multi | ✅ 100% Healthy | Every indexable page has exactly one `<h1>` tag |
| **JSON-LD Schema Syntax** | 0 errors | ✅ 100% Valid | All schema blocks parse without syntax errors |
| **Pages with Images Missing `alt`** | **28** | ⚠️ Fix Needed | Product grid cards on `/rugs` & category pages and video poster fallbacks miss descriptive `alt` tags |
| **Noindex Pages in Sitemap** | **2** | ❌ **Violation** | `/blog/category/atelier-craftsmanship` and `/ar/blog/category/atelier-craftsmanship` have `noindex` but are inside `sitemap.xml` |
| **Duplicate Title Clusters** | **26** | ⚠️ Optimization | Arabic static pages (`/ar/faq`, `/ar/journey`, `/ar/artisans`) use English meta titles |
| **Duplicate Description Clusters** | **32** | ⚠️ Optimization | Arabic static pages duplicate English meta descriptions |

---

## 3. Core Web Vitals Lab Baseline (Mobile)

> [!IMPORTANT]
> **Measurement Protocol & Lab Notice:**
> The metrics below are **Lab Data** captured via headless Chrome (iPhone viewport: 390×844 @2x, 4x CPU slowdown emulation proxying a mid-tier mobile device).
> **Real INP and Field Metrics** come exclusively from real user monitoring via Google Search Console and the Chrome User Experience Report (CrUX). Field data cannot be manufactured in lab tests.

### CWV Mobile Lab Baseline Table

| Page Type | Test URL | LCP (s) | CLS | TBT (ms)<br>*(INP Lab Proxy)* | Page Weight | LCP DOM Element & Source |
|:---|:---|:---:|:---:|:---:|:---:|:---|
| **Home** | `/` | **4.63s** | 0.0000 | 2,421 ms | 1,934.7 KB | `IMG (img.object-cover.object-center)`<br>Hero Cloudinary Banner (1.4 MB image transfer) |
| **Category** | `/category/flat-weave-rugs` | **17.25s** | 0.0035 | 2,601 ms | 7,134.6 KB | `IMG (img.object-cover.transition-transform.duration-500)`<br>Category Hero & unoptimized product card images (6.6 MB images) |
| **Product** | `/product/verdana-medallion-botanical-rug` | **8.12s** | 0.0018 | 3,202 ms | **19,689.5 KB** | `IMG (img.object-cover.select-none)`<br>Product Gallery Active Slide (19.1 MB total image downloads!) |
| **Blog Post** | `/blog/master-guide-hand-knotted-wool-silk-rugs` | **5.48s** | 0.0000 | 1,805 ms | 735.7 KB | `IMG (img.object-cover)`<br>Blog Article Header Unsplash Cover (219.9 KB image) |
| **Cart** | `/cart` | **1.52s** | 0.0087 | 1,871 ms | 627.8 KB | `P (p.text-sm.text-stone-600.leading-relaxed)`<br>Price on Request text banner |
| **Checkout** | `/checkout` | **3.04s** | 0.0000 | 1,835 ms | 628.0 KB | `P (p.text-sm.text-stone-600.leading-relaxed)`<br>Inquiry consolidated summary paragraph |

### Root Cause Analysis of Lab CWV Bottlenecks
1. **Massive Page Weight from `images.unoptimized: true`:**
   In `next.config.ts`, `images.unoptimized: true` is currently set. On the product page, this causes **19.1 MB of images** to download on mobile! All gallery slides, thumbnails, and swatches download in uncompressed high-resolution format without client-aware WebP/AVIF compression or dynamic downscaling.
2. **Category Page LCP (17.25s):**
   The category page server-side loads all 32 rugs and image URLs simultaneously, while database cold queries in serverless functions add initial TTFB latency.
3. **High Total Blocking Time (TBT 1.8s - 3.2s):**
   Driven by large client-side bundles and monolithic components (`ProductView.tsx` 1,551 lines), which hydrate Lightgallery, Radix UI dialogs, customizers, and third-party analytics (Google Analytics, Clarity) on the main thread during initial load.

---

## 4. Server-Side Rendering (SSR) & Raw HTML Audit

Raw HTML response was examined with JavaScript disabled via direct server-side `curl` to determine if critical product information is delivered in the initial HTML or injected client-only:

### Product Page (`/product/verdana-medallion-botanical-rug`)

| Fact / Content Block | Present in Raw HTML? | Verification Details |
|:---|:---:|:---|
| **Product Name / H1** | ✅ YES | `<h1 class="text-3xl lg:text-4xl ...">Verdana Medallion Botanical Rug</h1>` |
| **Initial Price** | ✅ YES | Rendered in initial server markup from `ProductView` server-pass |
| **Specifications (Material, Construction, Pile Height, Backing)** | ✅ YES | Server-rendered section `<div class="bg-white border ...">` under `<h2>Artisan Craftsmanship & Material Specifications</h2>` |
| **Available Sizes (ft + cm)** | ✅ YES | Rendered in `Available Sizes & Standard Proportions` grid with dual imperial (ft) and metric (cm) dimensions |
| **Description** | ✅ YES | Server-rendered in both ProductView server pass and dedicated semantic section |
| **FAQ Block** | ✅ YES | Server-rendered `Frequently Asked Questions` Q&A list |
| **Breadcrumbs** | ✅ YES | Visual breadcrumb navigation (`Home > Rugs > ...`) & JSON-LD schema |
| **Internal Links** | ✅ YES | Links to `/rugs`, category collections, and `/connect` |
| **JSON-LD Schema** | ✅ YES | Valid `Product`, `Offer`, `BreadcrumbList` schema graphs |

#### Deficiencies & Client-Only Gaps in Product View:
1. **Radix Accordion Unmounting:** In `ProductView.tsx`, only the `specs` accordion item is open by default (`defaultValue="specs"`). The `description` and `care` accordion items are collapsed and unmounted from the DOM inside the client tree (unless forceMounted).
2. **KPSI (Knots Per Square Inch):** Currently absent from both HTML and schema because KPSI is not dynamically computed or seeded in the database specs for knotted products.
3. **Interactive Size/Price Switching:** While initial size and price are present in HTML, switching sizes/shapes relies entirely on client React state (`selectedRugSize`).
4. **Monolithic Component:** `ProductView.tsx` is 1,551 lines of client-side code with heavy third-party dependencies bundled into one client boundary.

### Category Page (`/category/flat-weave-rugs`)
- **H1:** ✅ YES (`<h1>Flat-Weave Rugs</h1>`)
- **Product Grid Cards:** ✅ YES (32 product cards with titles, links, and image markup are present in raw HTML)
- **JSON-LD Schema:** ✅ YES (`CollectionPage`, `BreadcrumbList`, `ItemList`)
- **Deficiencies:** Filters (color, size, style) and category tab switches are handled on client side; category description is brief boilerplate.

### Blog Post Page (`/blog/master-guide-hand-knotted-wool-silk-rugs`)
- **H1:** ✅ YES (`<h1>The Master Guide to Hand-Knotted Wool & Silk Rugs</h1>`)
- **Author & Dates:** ✅ YES (Author name, published date, updated date present in raw HTML)
- **Full Article Content:** ✅ YES (Sanitized HTML body fully rendered)
- **FAQ Section:** ✅ YES (Visible FAQ accordion + schema)
- **Breadcrumbs & Related Links:** ✅ YES

---

## 5. AI Crawlers & Search Bot Access Audit

### Bot User-Agent Live Network Test Results

| Bot User-Agent | Tested Category | `/` (Home) | `/rugs` | `/product/...` | `/blog` | Challenge / 403 / 429? |
|:---|:---|:---:|:---:|:---:|:---:|:---:|
| **OAI-SearchBot** | OpenAI SearchGPT Indexer | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |
| **ChatGPT-User** | ChatGPT Live Browsing | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |
| **PerplexityBot** | Perplexity AI Indexer | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |
| **Claude-SearchBot**| Anthropic Claude Search | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |
| **ClaudeBot** | Anthropic Foundation Crawler | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |
| **Bingbot** | Microsoft Bing Crawler | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |
| **Googlebot** | Google Web Search Crawler | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |
| **GPTBot** | OpenAI Foundation Crawler | `200 OK` | `200 OK` | `200 OK` | `200 OK` | ❌ None |

### `app/robots.ts` Policy Conflict
Although HTTP requests returned `200 OK` at the edge network layer, **`app/robots.ts` currently sets `AI_CRAWLER_POLICY = "CITATIONS_ONLY"`**, which explicitly disallows:
- `ClaudeBot` (`disallow: ["/"]`)
- `GPTBot` (`disallow: ["/"]`)
- `Google-Extended` (`disallow: ["/"]`)

Per your directive, in Phase 1:
- `ClaudeBot`, `Claude-SearchBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Bingbot`, and `Googlebot` will be explicitly permitted.
- `GPTBot` and `Google-Extended` will remain blocked pending your explicit confirmation.

---

## 6. Cloudflare & Vercel Firewall Manual Checklist

If Cloudflare or Vercel WAF rules are enabled, bots can be blocked with 403 or challenge pages before reaching Next.js. Here is the manual inspection checklist:

### Cloudflare Dashboard Checklist
1. **Security > Bots:**
   - [ ] Check **Bot Fight Mode**: If enabled, free Bot Fight Mode challenges or blocks all automated requests including legitimate AI search bots without allowing exceptions.
   - [ ] Check **AI Scrapers and Crawlers**: Cloudflare has a one-click "Block AI Scrapers and Crawlers" toggle. If enabled, this blocks `ClaudeBot`, `PerplexityBot`, and `GPTBot`.
2. **Security > WAF > Custom Rules:**
   - [ ] Verify that no WAF rule has action "Block" or "Managed Challenge" targeting `http.user_agent contains "ClaudeBot"` or other approved crawlers.
   - [ ] If rules exist, whitelist verified search bots:
     `cf.client.bot or http.user_agent contains "OAI-SearchBot" or http.user_agent contains "Claude-SearchBot" or http.user_agent contains "PerplexityBot"`
3. **Security > Events (Analytics & Logs):**
   - [ ] Filter Security Events by **Action: Block / Challenge**.
   - [ ] Inspect if any requests from user-agents `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, or `Bingbot` appear in the blocked events log.

### Vercel Dashboard Checklist
1. **Settings > Security > Attack Mode / Firewall:**
   - [ ] Check if **Attack Mode** is toggled ON (must be OFF under normal operations).
   - [ ] Check **Vercel Bot Management**: If enabled on Pro/Enterprise, verify whether AI bots are configured to "Allow" or "Challenge".
2. **Monitoring > Logs:**
   - [ ] Filter requests by `status: 403` or `status: 429`. Verify no search crawler IPs are receiving edge-level blocks.

---

## 7. Phase 0 Verification Gate

| Step | Command | Result |
|:---|:---|:---:|
| TypeScript Check | `npx tsc --noEmit` | ✅ **PASS** (0 errors) |
| Script Linter | `npx eslint scripts/seo-audit.ts scripts/cwv-baseline.ts` | ✅ **PASS** (0 errors) |
| Next.js Build | `npm run build` (`prisma generate && next build`) | ✅ **PASS** (233 routes compiled successfully) |
| Test Suite | `npm test` | ✅ **PASS** (29 tests passing, 0 failing) |

---
**PHASE 0 COMPLETE.** Awaiting your explicit `"go"` command to proceed to **PHASE 1: TECHNICAL SEO**.

