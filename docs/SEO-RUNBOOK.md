# Knotiq Rugs — Technical SEO, GEO & Search Engine Runbook

This operational runbook provides step-by-step procedures for search engine verification, IndexNow real-time syndication, Core Web Vitals monitoring, CDN firewall bot configuration, template-wise rich results testing, and routine monthly health audits.

---

## 1. Google Search Console Setup & Verification

### A. Recommended Property Type: Domain Property
Google Search Console supports two property types. Always use the **Domain property** because it covers `https://`, `http://`, `www`, non-`www`, and all subdomains automatically:
- **Property Name:** `knotiqrugs.com`

#### Verification via DNS TXT Record (Hostinger / Cloudflare):
1. In Google Search Console, click **Add Property** -> select **Domain** -> enter `knotiqrugs.com`.
2. Copy the `google-site-verification=...` string provided by Google.
3. Open your DNS management console (Cloudflare or Hostinger DNS zone):
   - **Type:** `TXT`
   - **Name:** `@` (or `knotiqrugs.com`)
   - **Content / Value:** `google-site-verification=<TOKEN_FROM_GOOGLE>`
   - **TTL:** Auto or 300 seconds
4. Return to Search Console and click **Verify**. (DNS propagation takes between 2 to 15 minutes).

### B. Secondary Verification: URL Prefix Property (Optional Fallback)
If DNS verification cannot be completed immediately, add a **URL prefix property** for `https://www.knotiqrugs.com`:
- **HTML File Verification:** Knotiq serves static files from the `public/` directory. Place the Google HTML verification file (e.g. `googlexxxxxxxx.html`) in `f:\knotiq-rugs\public\` and commit it to git. It will be served at `https://www.knotiqrugs.com/googlexxxxxxxx.html`.

### C. XML Sitemap Submission
1. In Search Console, navigate to the left sidebar -> **Sitemaps**.
2. Under "Add a new sitemap", enter:
   ```text
   https://www.knotiqrugs.com/sitemap.xml
   ```
3. Click **Submit**.
4. Verify status shows green **"Success"** and the Discovered Pages count matches the inventory (currently 172 URLs across `en` and `ar` locales).

---

## 2. Core Web Vitals: Field Data (CrUX) vs. Lab Data (Lighthouse)

### A. Understanding the Critical Difference
| Characteristic | Field Data (Chrome User Experience Report / CrUX) | Lab Data (Lighthouse / Verification Runner) |
|---|---|---|
| **Data Source** | Real human visitors navigating from real devices over cell networks | Synthetic test running on a single simulated device in headless Chrome |
| **Aggregation Window** | **28-day rolling window** (P75 — 75th percentile of real user sessions) | Instantaneous single point-in-time snapshot |
| **Where to View** | Google Search Console (`Experience` > `Core Web Vitals`) & PageSpeed Insights | Local `npm run seo:audit` / Playwright runner / Chrome DevTools |
| **Ranking Impact** | **Direct Google ranking signal** (Only field data affects Google rankings) | Diagnostic only (Used to find and fix performance bottlenecks) |

> [!IMPORTANT]
> Lab test metrics are diagnostics, not official Google scores. Never confuse lab test passes with Google Search Console field data. After deploying CWV optimizations to production, wait 14 to 28 days for the rolling Chrome User Experience Report (CrUX) window to register the improvements in Search Console.

### B. Core Web Vitals Thresholds (Google 75th Percentile Standards)
1. **Largest Contentful Paint (LCP):**
   - **Good:** $\le$ 2.5 seconds
   - **Needs Improvement:** 2.5s – 4.0s
   - **Poor:** > 4.0s
   - *Knotiq Fixes Applied:* Cloudinary `f_auto,q_auto,w_<size>` transformations, Next.js image priority flags, and hero video `preload="metadata"`.
2. **Interaction to Next Paint (INP):**
   - **Good:** $\le$ 200 ms
   - **Needs Improvement:** 200ms – 500ms
   - **Poor:** > 500ms
   - *Knotiq Fixes Applied:* Component splitting on `ProductView.tsx` into server components and lightweight client islands, offloading non-critical widgets.
3. **Cumulative Layout Shift (CLS):**
   - **Good:** $\le$ 0.1
   - **Needs Improvement:** 0.1 – 0.25
   - **Poor:** > 0.25
   - *Knotiq Fixes Applied:* Explicit aspect-ratio reservations on image wrappers and hero containers, preventing layout shift on font/asset loads.

### C. How to Diagnose Grouped URLs in Search Console
1. Navigate to **Search Console** > **Core Web Vitals** > click **Open Report** on Mobile.
2. Google groups URLs with similar page templates together (e.g. all `/product/*` URLs share one group).
3. Click on the flagged issue (e.g. *"LCP issue: longer than 2.5s (mobile)"*).
4. Inspect the **Example URLs** table to identify whether the bottleneck originates in Product pages, Category hubs, or the Journal.

---

## 3. Bing Webmaster Tools & IndexNow Real-Time Syndication

### A. Bing Webmaster Tools Setup
1. Visit [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Click **Add a site** -> select **Import from Google Search Console**. This instantly verifies `https://www.knotiqrugs.com` and imports your sitemap without needing extra DNS records.

### B. IndexNow Instant Search Syndication
IndexNow instantly notifies participating search engines (Bing, Yandex, Seznam, Naver) whenever URLs are published, updated, or deleted.

1. **API Key Verification File:**
   - Knotiq uses the IndexNow API key verification standard located at:
     ```text
     public/xgwho38v4fe4kngxbav3djaw3fz9ka.html
     ```
     Accessible at `https://www.knotiqrugs.com/xgwho38v4fe4kngxbav3djaw3fz9ka.html`.
2. **API Endpoint in Repo:**
   - [`app/api/indexnow/route.ts`](file:///f:/knotiq-rugs/app/api/indexnow/route.ts) implements the programmatic submission handler.
3. **Manual URL Submission via cURL:**
   To manually submit updated URLs to IndexNow, execute:
   ```bash
   curl -X POST "https://api.indexnow.org/indexnow" \
     -H "Content-Type: application/json; charset=utf-8" \
     -d '{
       "host": "www.knotiqrugs.com",
       "key": "xgwho38v4fe4kngxbav3djaw3fz9ka",
       "keyLocation": "https://www.knotiqrugs.com/xgwho38v4fe4kngxbav3djaw3fz9ka.html",
       "urlList": [
         "https://www.knotiqrugs.com/compare/hand-tufted-vs-hand-knotted-vs-flat-weave",
         "https://www.knotiqrugs.com/size-guide",
         "https://www.knotiqrugs.com/trade/how-to-import-rugs-from-india"
       ]
     }'
   ```
   *Expected Response:* HTTP 200 or 202 (Accepted).

---

## 4. Google Rich Results Test (Template-Wise Verification)

> [!NOTE]
> Automated agents cannot run Google's proprietary external testing sandbox. You must manually submit these sample URLs into Google's official testing suite:
> **Official Testing Tool:** [https://search.google.com/test/rich-results](https://search.google.com/test/rich-results)

Paste each template URL below into the Rich Results Test and verify that the expected structured data types are validated:

| Page Template | Sample Live Production URL | Expected Structured Data Graph | Status |
|---|---|---|---|
| **Home Page** | `https://www.knotiqrugs.com/` | `Organization`, `WebSite` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |
| **Category Hub** | `https://www.knotiqrugs.com/category/hand-knotted-rugs` | `CollectionPage`, `ItemList`, `BreadcrumbList` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |
| **Product Detail** | `https://www.knotiqrugs.com/product/verdana-medallion-botanical-rug` | `Product`, `Offer`, `AggregateRating`, `BreadcrumbList`, `FAQPage` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |
| **Blog Journal** | `https://www.knotiqrugs.com/blog/master-guide-hand-knotted-wool-silk-rugs` | `BlogPosting`, `Person` (Author), `BreadcrumbList`, `FAQPage` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |
| **Craftsmanship** | `https://www.knotiqrugs.com/craftsmanship` | `Organization`, `BreadcrumbList` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |
| **Weave Comparison** | `https://www.knotiqrugs.com/compare/hand-tufted-vs-hand-knotted-vs-flat-weave` | `BreadcrumbList`, `FAQPage` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |
| **Size Guide** | `https://www.knotiqrugs.com/size-guide` | `BreadcrumbList`, `FAQPage` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |
| **B2B Import Guide** | `https://www.knotiqrugs.com/trade/how-to-import-rugs-from-india` | `BreadcrumbList`, `FAQPage` | `NOT VERIFIED (EXTERNAL MANUAL STEP)` |

---

## 5. Cloudflare & Vercel Firewall / Bot Configuration Checklist

To guarantee that legitimate search and AI citation crawlers (**Googlebot**, **Bingbot**, **ClaudeBot**, **Claude-SearchBot**, **PerplexityBot**, **OAI-SearchBot**, **ChatGPT-User**) are never blocked by HTTP 403 or Managed Challenges:

### A. Cloudflare Dashboard Settings
1. **Bot Fight Mode (Free Plan Caution):**
   - Cloudflare Free Tier "Bot Fight Mode" uses an aggressive heuristic that challenges or blocks non-browser bots including `ClaudeBot` and `PerplexityBot`.
   - *Action:* If AI bots report 403 or challenge failures in your logs, navigate to **Cloudflare** > **Security** > **Bots** and toggle **Bot Fight Mode** to **Off**.
2. **Custom WAF Bypass Rule (Recommended for Pro/Enterprise or custom rules):**
   - Navigate to **Security** > **WAF** > **Custom rules** -> click **Create rule**.
   - **Rule Name:** `Allow Verified Search and AI Citation Bots`
   - **Expression:**
     ```text
     (http.user_agent contains "Googlebot" or 
      http.user_agent contains "Bingbot" or 
      http.user_agent contains "ClaudeBot" or 
      http.user_agent contains "Claude-SearchBot" or 
      http.user_agent contains "PerplexityBot" or 
      http.user_agent contains "OAI-SearchBot" or 
      http.user_agent contains "ChatGPT-User")
     ```
   - **Action:** `Skip` -> select *All remaining custom rules*, *WAF Managed Rules*, and *Rate limiting rules*.
3. **Verifying in Cloudflare Security Events:**
   - Go to **Security** > **Events**.
   - Filter by: `User Agent: ClaudeBot` or `User Agent: PerplexityBot`.
   - Confirm that the `Action Taken` is `Log` or `Allow`, and **never** `Managed Challenge` or `Block`.

### B. Vercel Platform & Firewall Settings
1. **Deployment Protection:**
   - Under **Project Settings** > **Deployment Protection**, ensure Production deployments are public and not password/SSO protected.
2. **Vercel WAF & Attack Mode:**
   - Under **Project Settings** > **Security** > **Firewall**, verify that standard web search bots and AI user agents are whitelisted if Attack Mode is ever engaged.
3. **Inspecting Server Logs:**
   - Navigate to **Vercel Dashboard** > **Logs**.
   - Search query: `userAgent:"ClaudeBot"` or `userAgent:"PerplexityBot"`.
   - Verify that incoming requests return HTTP `200` with appropriate response payload.

---

## 6. Monthly Technical SEO & GEO Maintenance Checklist

Execute the following routine monthly to maintain zero-regression search visibility:

- [ ] **1. Run Full Crawl Audit & Regression Diff:**
  ```bash
  npm run seo:audit
  npm run seo:audit:diff
  ```
  - Confirm 100% of sitemap URLs return HTTP `200`.
  - Confirm `New Broken URLs` = `0`.
  - Confirm `New Missing Canonicals` = `0`.
  - Confirm `New Orphan Pages` = `0`.
- [ ] **2. Search Console Page Indexing Report:**
  - Check for any sudden spikes in "Crawled - currently not indexed" or "Discovered - currently not indexed".
  - Inspect "Not found (404)" errors: if valid deleted products exist, ensure redirect rules are mapped in `next.config.ts`.
- [ ] **3. Search Console Core Web Vitals Field Metrics:**
  - Verify that mobile URLs remain $\ge 75\%$ in the "Good" threshold for LCP, INP, and CLS.
- [ ] **4. Database vs. Sitemap Parity Check:**
  - Query database: `SELECT COUNT(*) FROM Product WHERE isArchived = false`.
  - Check `https://www.knotiqrugs.com/sitemap.xml` to ensure count matches published catalog inventory.
- [ ] **5. GEO Citation & AI Visibility Audit:**
  - Run branded and category queries in Perplexity AI and ChatGPT:
    - *"Where can I buy authentic hand-knotted New Zealand wool rugs from Bhadohi, India?"*
    - *"Knotiq Rugs craftsmanship and custom rug reviews"*
  - Confirm answers quote Knotiq's direct answer boxes and attribute URLs.

