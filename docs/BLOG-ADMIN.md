# Knotiq Journal & Blog Administration Guide

> **Official Operations & Editorial Manual for Knotiq Rugs Journal**  
> *Author:* Knotiq Engineering & Editorial Team  
> *Last Updated:* October 2026

---

## 1. Overview & Architecture

The **Knotiq Journal** (`/blog`) is an artisan-first, SEO-engineered content publishing platform built into the Knotiq Rugs e-commerce application. It delivers high-trust editorial content celebrating hand-knotted carpet craftsmanship, interior styling, sizing guides, and rug preservation rituals.

### Key Architecture Highlights
- **Server-Side Rendering (SSR):** Articles, archives, feeds, and metadata are 100% server-rendered for instant indexing by Google, Bing, and AI citation crawlers (Perplexity, ChatGPT Search, Claude).
- **Core Web Vitals Optimized:** High-priority hero image preloading (`fetchpriority="high"`), zero cumulative layout shift (CLS) via fixed aspect ratio wrappers (`aspect-[16/9]`), and responsive `<Image>` sizes.
- **Enterprise Security:** All HTML content is passed through `sanitizeBlogHtml()` (`sanitize-html` engine with a strict allow-list). Malicious script tags, pseudo-protocols (`javascript:`), and unverified iframes are stripped before storage and rendering.
- **Strict Public Privacy:** Drafts, in-review posts, and future scheduled articles are strictly unreachable via public URL routes, RSS/Atom/JSON feeds, sitemaps, or metadata.
- **Attribution & ROI Tracking:** Inbound UTM parameters track community distribution traffic; outbound clicks record product interest, and form submissions record article attribution for custom rug quotes and newsletter subscriptions.

---

## 2. Writing & Formatting Articles

Admin writers access the authoring studio at **`/admin/blog/new`** or by editing an existing article at **`/admin/blog/[id]`**.

### 2.1 Using Editorial Templates
To eliminate writer's block and ensure every article meets high-trust citation standards, the editor provides four built-in templates:

| Template | Primary Use Case | Structure & Strengths |
| :--- | :--- | :--- |
| **Guide** | Deep-dive educational pieces (e.g., *The Complete Guide to Wool & Silk Rugs*) | Answer-first introduction, terminology breakdown, step-by-step evaluation, key takeaways, and comprehensive FAQs. |
| **Comparison** | Product / material contrasts (e.g., *Hand-Knotted vs. Hand-Tufted Rugs*) | High-level comparison summary, comparative feature table, longevity metrics, and buying verdict. |
| **How-To** | Practical care & styling tutorials (e.g., *How to Clean a Wool Rug*) | Materials list, chronological step-by-step instructions, critical warnings/mistakes to avoid, and care tips. |
| **FAQ-Led** | Rapid query resolution for search intent (e.g., *Persian Rug Questions Answered*) | Quick answer bullets, categorized Q&A accordions, and authoritative sourcing citations. |

Click **"Use Template"** in the top action bar of the article editor to insert any template structure into the rich text field with a single click.

### 2.2 Craft Authenticity Prompts
At the top of the editor, the **Artisan Insights Banner** prompts authors to include details unique to Knotiq's Bhadohi workshops:
- Specific loom knotting counts (KPSI — Knots Per Square Inch).
- Raw material sourcing details (e.g., New Zealand virgin wool vs. Mulberry silk).
- Dyeing processes (natural vegetable dyes, sun drying).
- Direct quotations from master weavers and finishing artisans.

Click any prompt suggestion chip to inject a formatted callout block directly into your article draft.

### 2.3 Interactive Takeaways & FAQ Builder
- **Key Takeaways Box:** Add 2–4 concise bullet takeaways. These render as a high-visibility summary card on the live page and are indexed for featured snippets.
- **FAQ Accordion & Schema:** Add common questions and authoritative answers using the FAQ fields. These render as accessible disclosure accordions for readers AND generate `FAQPage` Schema.org JSON-LD for rich Google search snippets.

### 2.4 Editorial Credentials & "Reviewed by" Attribution
E-E-A-T (Experience, Expertise, Authoritativeness, and Trustworthiness) is critical for luxury craftsmanship:
- **Author Assignment:** Assign an author profile created in `/admin/blog/authors`. This automatically links author credentials, bio, and social profiles.
- **"Reviewed by" Attribution (Optional):** Enter the name or title of a master weaver or textile specialist who reviewed the article (e.g., *"Reviewed by Master Weaver R. Ansari"*). When provided, a verified badge renders beneath the article title.

---

## 3. Publishing & Scheduling Workflow

### 3.1 Lifecycle Statuses
Articles move through five distinct lifecycle states:
1. **`DRAFT`:** Private work-in-progress. Only accessible in the admin panel.
2. **`IN_REVIEW`:** Completed draft submitted for editorial or technical review.
3. **`SCHEDULED`:** Approved for release at a specified future date and time.
4. **`PUBLISHED`:** Publicly visible on `/blog`, searchable, and syndicated via RSS/Atom feeds and sitemaps.
5. **`ARCHIVED`:** Retired post. Hidden from public listings while retaining historical data.

### 3.2 Scheduling a Post
1. In the **Publishing & Visibility** sidebar card, set **Status** to `SCHEDULED`.
2. Pick a future date and time in the **Scheduled Publish Time** picker.
3. Save the article. The status badge will display as amber (`SCHEDULED`).
4. When the specified timestamp passes, the automated cron worker (or manual admin publish) automatically transitions the status to `PUBLISHED`, updates `publishedAt`, and flushes the page cache.

---

## 4. SEO & SERP Optimization Panel

The editor features a real-time **SEO & SERP Preview Panel** replicating modern Google search results on desktop and mobile.

### 4.1 Title & Meta Description Best Practices
- **SEO Title:** Target 50–60 characters. If left blank, the system automatically builds an optimized title using the article title and brand suffix (`The Title | Knotiq Rugs`).
- **Meta Description:** Target 130–160 characters. A live character and word counter turns amber/red if the length exceeds search engine snippet cutoffs. If blank, an excerpt fallback is generated.
- **Focus Keyword:** Enter the target search query (e.g., *"hand-knotted wool rugs"*). The editor scans your content in real time and reports keyword density and presence in H1/H2 tags.

### 4.2 Canonical Overrides & Automatic 301 Redirects
- **Canonical URL:** By default, every post canonicalizes to `https://www.knotiqrugs.com/blog/[slug]`. If the article was syndicated from another publication or partners, supply the original external URL in the **Canonical URL Override** field.
- **Slug Changes & 301 Redirection:** If you update an article's slug after publication, the system stores the previous slug in the `slugHistory` array. Any visitor or backlink hitting the old URL receives an immediate, permanent `301 Moved Permanently` redirect to the new canonical slug.

### 4.3 Schema.org JSON-LD Structured Data
Every published article automatically injects valid, structured JSON-LD into the HTML `<head>`:
- **`BlogPosting`:** Includes `headline`, `description`, `image[]`, `datePublished`, `dateModified`, `author` (Person with URL), `publisher` (Organization with verified logo `https://www.knotiqrugs.com/logo.png`), `wordCount`, and `articleSection`.
- **`BreadcrumbList`:** Establishes semantic hierarchy (`Home` → `Journal` → `Category` → `Article`).
- **`FAQPage`:** Injected automatically whenever FAQs are authored in the article editor.

---

## 5. Assisted Multi-Channel Distribution Workflow

Located at **`/admin/blog/distribution`**, the Distribution Hub assists the editorial team in distributing authentic, honest summaries across social and design communities.

### 5.1 Ethical Distribution Principles
- **No Automated Spam:** All drafts are presented for human review and manual copy/pasting.
- **Always Disclose Affiliation:** When posting on Reddit, Quora, or design forums, always state that you represent Knotiq Rugs.
- **Rule-Respecting:** Check community guidelines before posting. Never mass-post identical content.

### 5.2 Supported Channels & Features
| Platform | Draft Type Generated | Guidance & UTM Built |
| :--- | :--- | :--- |
| **Reddit** | Community discussion post + suggested subreddits (`r/InteriorDesign`, `r/homeautomation`, `r/femalelivingspace`). | Includes disclosure checklist. Auto-appends `?utm_source=reddit&utm_medium=community&utm_campaign=[slug]`. |
| **Quora** | Educational answer draft addressing niche questions. | Default format contains zero external links to comply with Quora moderation. Link added only upon request. |
| **Medium / LinkedIn** | Long-form syndication draft with original craft introduction. | Reminds editor: *"Publish on Knotiq first, wait for Google indexing, then syndicate with canonical link to Knotiq."* |
| **Pinterest** | Visual pin title, rich description, and vertical aspect ratios. | Tailored for interior design and luxury home inspiration boards. |
| **Threads / X** | 3–5 post thread draft distilling key takeaways. | Hook tweet, educational thread, and concluding attribution link. |
| **Newsletter** | Curated email blast draft. | Ready to paste into email campaigns targeting subscribers. |

---

## 6. Environment Variables Reference

Ensure the following environment variables are configured in `.env.local` or your hosting dashboard:

| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `SITE_URL` | **Yes** | Fully qualified public site URL (no trailing slash). Used for canonical links, sitemaps, JSON-LD, and feeds. | `https://www.knotiqrugs.com` |
| `DATABASE_URL` | **Yes** | MySQL database connection string. | `mysql://user:pass@host:3306/db` |
| `BLOG_FEED_MODE` | No | Controls whether RSS/Atom feeds output `"summary"` or `"full"` content. Defaults to `"summary"`. | `summary` |
| `AI_CRAWLER_POLICY` | No | Controls AI crawler robots directives (`"CITATIONS_ONLY"` vs `"ALLOW_ALL"`). | `CITATIONS_ONLY` |
| `CRON_SECRET` | **Yes** | Cryptographic shared secret protecting background automated jobs. | `kntq_cron_sec_89df2...` |
| `INDEXNOW_KEY` | No | API key for instant IndexNow search engine pinging (Bing, Yandex, Seznam). | `c2a688b1...` |

---

## 7. Automated Cron Setup

The scheduled publishing worker runs via the endpoint:
```http
GET /api/cron/publish-scheduled
```

### 7.1 Security & Authentication
The endpoint requires authorization to prevent unauthorized triggers. Pass the `CRON_SECRET` using either method:
- **Authorization Header (Recommended):**
  ```http
  Authorization: Bearer <YOUR_CRON_SECRET>
  ```
- **Query Parameter:**
  ```http
  https://www.knotiqrugs.com/api/cron/publish-scheduled?secret=<YOUR_CRON_SECRET>
  ```

### 7.2 Configuration Options

#### Option A: Vercel Cron (Automatic for Vercel Deployments)
Add a cron declaration to your root `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/cron/publish-scheduled",
      "schedule": "*/15 * * * *"
    }
  ]
}
```
*Vercel automatically attaches the `CRON_SECRET` environment variable as a bearer token on each request.*

#### Option B: External Cron Service (Cron-Job.org, EasyCron, Cloud Scheduler)
1. URL: `https://www.knotiqrugs.com/api/cron/publish-scheduled`
2. Schedule: Every 15 minutes (`*/15 * * * *`)
3. HTTP Header: `Authorization: Bearer <YOUR_CRON_SECRET>`

#### Option C: Hostinger / cPanel Linux Cron Job
Set up a curl cron job in your hosting control panel:
```bash
curl -s -H "Authorization: Bearer YOUR_CRON_SECRET" "https://www.knotiqrugs.com/api/cron/publish-scheduled" > /dev/null 2>&1
```

### 7.3 What the Cron Job Performs
1. Queries all posts with `status = "SCHEDULED"` and `scheduledAt <= NOW()`.
2. Atomically transitions each matching post to `status = "PUBLISHED"` and `isPublished = true`.
3. Creates an immutable revision entry in `BlogRevision` logged by *"Cron Scheduler"*.
4. Flushes Next.js ISR cache tags for `/blog`, `/blog/[slug]`, and `/sitemap.xml`.
5. Pings IndexNow endpoints to notify search engines of the newly live article.

---

## 8. Analytics & Attribution Guide

View aggregate journal performance at **`/admin/blog`**:
- **Total Views:** Deduplicated reader views tracked via 30-minute visitor session tokens (respecting user cookie consent).
- **Product Clicks:** Tracks outbound reader clicks on inline product recommendation cards and the *"Shop the Collection"* footer strip.
- **Blog Subscribers:** Dedicated counter for newsletter subscriptions originating specifically from article CTAs (`source = "BLOG_POST:<slug>"` or `"BLOG_INDEX"`).
- **Attributed Quotes:** Tracks custom rug design quote inquiries originating from journal readers (`source = "BLOG:<slug>"`).
- **Traffic by Channel:** Real-time breakdown of readers arriving with campaign UTM tokens generated in the Distribution Hub.
