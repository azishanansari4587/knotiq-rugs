# Knotiq Rugs — Editorial & Content Runbook

> **Standard Operating Procedure (SOP)** for managing, fact-checking, reviewing, and publishing trust pages and editorial guide articles in the Knotiq CMS.

---

## 1. Overview & Core Philosophy

Knotiq Rugs operates on an **Anti-Hallucination & Answer-First Editorial Architecture**:
1. **Never Invent Facts**: Factory specifications, loom capacities, minimum order quantities (MOQs), production lead times, courier transit windows, customs duty terms, and artisan profiles must come from verified real-world operational records.
2. **Review Gating via Placeholders**: Any page or guide containing a `TODO_CONFIRM` or unverified certification is **strictly excluded from `sitemap.xml`** and served with `noindex, nofollow` meta tags.
3. **Generative Engine & Search Optimization (GEO/SEO)**:
   - **Answer-First Quick Answer**: 40–60 words in bold callout immediately under the title.
   - **Question-Style H2s**: Phrased as direct queries (`What...`, `How...`, `Which...`, `Why...`).
   - **Structured Data & Comparison Tables**: Every guide features a concrete comparison/specification table.
   - **Authoritative Citations**: Grounded in recognized industry benchmarks (AICMA, Woolmark, IICRC, ASTM, ISO).

---

## 2. Reviewing & Publishing Seeded Guide Drafts

All 12 editorial guides have been seeded into the database with `status: "DRAFT"` (or `"SCHEDULED"` for future forecasts) and `noindex: true`. They are invisible to public search crawlers and sitemaps until reviewed and published.

### Step-by-Step Publishing Checklist

1. **Log in to Admin Panel**:
   - Navigate to `/admin/blog`.
   - Locate the target guide from the list (flagged with `DRAFT` status).

2. **Conduct the "TODO_CONFIRM" Audit**:
   - Search the article content for `TODO_CONFIRM` or `[TODO_CONFIRM: ...]`.
   - Verify all technical metrics (pile height, micron count, knot density KPSI, turnaround days).
   - If a metric is unconfirmed, either confirm with the Bhadohi production team or retain the honest conservative range.

3. **Verify Internal Links & Product Ties**:
   - Confirm links to at least two category hubs (e.g., `/category/hand-knotted-rugs`, `/category/flat-weave-rugs`).
   - Confirm the bespoke atelier link (`/custom-rugs` or `/customize-inquiry`).
   - Confirm the trust hub link (`/wholesale`, `/shipping`, `/refund-policy`, or `/care-guide`).

4. **Review Quick Answer & FAQ Accordion**:
   - Verify the Quick Answer is between 40 and 60 words and provides a definitive answer before diving into subsections.
   - Verify FAQ items reflect real client queries.

5. **Transition Status from DRAFT to PUBLISHED**:
   - Toggle status to `PUBLISHED`.
   - Set `isPublished = true`.
   - Set `noindex = false`.
   - Set `publishedAt = Current Date & Time`.
   - Click **Save / Update Post**. The post is now indexed, included in `sitemap.xml`, and broadcasted to RSS/Atom feeds.

---

## 3. Image Replacement & Media Asset Standards

All seeded guide drafts currently use high-resolution placeholder images with honest alt tags. As real photography becomes available from the Bhadohi workshop, replace them following this protocol:

### Cloudinary Upload Specifications

1. **Asset Dimensions & Aspect Ratios**:
   - **Blog Hero Cover**: 16:9 ratio (recommended: `1920x1080px` or `1280x720px`).
   - **Workshop Process Slots**: 4:3 ratio (recommended: `1200x900px`).
   - **Fiber / Knot Close-Ups (Macro)**: 1:1 ratio (recommended: `1000x1000px`).

2. **Cloudinary Transformation URL Pattern**:
   Always serve images with automatic format conversion, responsive quality, and explicit width limits:
   ```
   https://res.cloudinary.com/dp5e3rgbl/image/upload/f_auto,q_auto,w_1200/<asset_id>.jpg
   ```

3. **Alt Text Rules (Zero Stock Claims)**:
   - **Do NOT** claim an image depicts a specific artisan unless written consent and verified name are documented in [`lib/company-facts.ts`](file:///f:/knotiq-rugs/lib/company-facts.ts).
   - **Format**: Describe the exact action, material, and loom setup objectively.
     - *Example Good*: `"Master weaver tying hand-knotted wool knots on an upright timber carpet loom in Bhadohi"`
     - *Example Bad*: `"Knotiq artisan Ram weaving best luxury carpet #1"`

---

## 4. Authoring a New Guide Article

When creating future editorial guides, follow the four established templates in [`lib/blog-templates.ts`](file:///f:/knotiq-rugs/lib/blog-templates.ts):

### Template Selection Guide

| Template | Slug Suffix | Best Used For | Required Structure |
|---|---|---|---|
| **Comparison** | `-vs-` / `-comparison` | Evaluating weave types, fibers, or pile heights | Quick Answer + Side-by-side Matrix table + Room placement rules |
| **Guide** | `-size-guide` / `-buying-guide` | Spatial layout, architectural planning, room proportions | Quick Answer + Dimension Reference Table + Furniture alignment rules |
| **How-To** | `how-to-` / `how-` | Maintenance, cleaning, custom bespoke commissioning | Quick Answer + Chronological Step headers + Pitfalls table + Product links |
| **FAQ-Led** | `-faq-guide` / `-questions` | High-intent search queries, B2B procurement, trade terms | Quick Answer + Question H2 headers + Trade term matrix + Direct CTA |

### Structural Writing Rules

1. **Title**: Under 60 characters, containing the primary focus keyword.
2. **Meta Description**: 150–160 characters with direct value proposition and call to action.
3. **H2 Headings**: Formulate 80%+ of H2 headings as natural search questions:
   - *Example*: `"How Do Pile Heights Affect Acoustic Sound Absorption in Modern Homes?"`
4. **Data Table**: Minimum 3 columns and 3–5 rows summarizing metrics.
5. **Cited Sources**: Bulleted list of 2–3 governing standards bodies at the end of the article.

---

## 5. Company Facts & Trust Page Maintenance

The single source of truth for all operational data is [`lib/company-facts.ts`](file:///f:/knotiq-rugs/lib/company-facts.ts).

### How to Confirm Pending Facts

1. Open [`docs/facts-needed.md`](file:///f:/knotiq-rugs/docs/facts-needed.md).
2. Gather the verified operational numbers from the workshop and founders.
3. Update [`lib/company-facts.ts`](file:///f:/knotiq-rugs/lib/company-facts.ts):
   - Replace `"TODO_CONFIRM"` strings with verified numbers or text.
   - Set `hasUnconfirmedFacts("wholesale")` / `("shipping")` / etc. to evaluate `false`.
4. Run verification:
   ```bash
   npm test
   npx next build
   ```
5. When `hasUnconfirmedFacts(page)` returns `false`:
   - The page automatically drops the admin `Needs Facts` warning banner.
   - The robots meta tag automatically switches from `noindex, nofollow` to `index, follow`.
   - The page URL is automatically enrolled into [`app/sitemap.ts`](file:///f:/knotiq-rugs/app/sitemap.ts).

---

## 6. Feed & Sitemap Security Verification

Before promoting code or publishing content, run the automated test suite:

```bash
# Run full unit & SEO regression tests
npm test

# Verify TypeScript type integrity
npx tsc --noEmit

# Run Next.js production compilation
npx next build
```

These automated test suites guarantee that:
- Zero unconfirmed trust pages leak into Google's index.
- Zero unpublished draft guides appear in the RSS/Atom/JSON feeds.
- All JSON-LD structured schemas (`BreadcrumbList`, `Service`, `HowTo`, `FAQPage`, `WebPage`, `Organization`) remain valid and compliant.

