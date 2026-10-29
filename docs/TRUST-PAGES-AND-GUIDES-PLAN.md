# Phase 0 Architecture & Implementation Plan: Trust Pages, B2B Expansion & Guide Articles

**Project:** Knotiq Rugs (`knotiq-rugs`)  
**Branch:** `feat/trust-pages-and-guides`  
**Date:** 2026-10-29  
**Status:** PHASE 0 REVIEW — AWAITING USER APPROVAL

---

## 1. URL Architecture & Redirection Strategy

### A. New vs. Existing Page Route Map

| Target Route | Action | Current State | Strategy & SEO Rationale |
|---|---|---|---|
| `/wholesale` | **NEW ROUTE** | Does not exist | Creates dedicated B2B manufacturing hub targeting "Bhadohi rug manufacturer", "wholesale Indian rugs", "custom rug exporter". Guest inquiry form saving to DB + link to `/trade/apply`. |
| `/custom-rugs` | **NEW ROUTE** | Does not exist (`/pages/custom-rugs` 301s to `/customize-inquiry`) | High-intent SEO landing page with step-by-step bespoke process, lead times, materials, strike-off policy, and HowTo JSON-LD. |
| `/customize-inquiry` | **KEEP EXISTING** | Active 4-step wizard tool | **Recommended (Option A):** Keep live as the interactive builder tool. `/custom-rugs` links to it with clear primary CTAs. *See risk analysis below for Option B (301).* |
| `/private-label` | **NEW ROUTE** | Does not exist | Targeted B2B landing for boutique interior brands, hotels, and retailers needing branded labels, packaging, and custom collections. |
| `/shipping` | **DEEPEN EXISTING** | Active (renders `PoliciesClient`) | Deepen with server-rendered country table, transit times, packaging, insurance, DDP vs DAP Incoterms, and cross-link hub to `/refund-policy`. |
| `/refund-policy` | **DEEPEN EXISTING** | Active (renders `PoliciesClient`) | Deepen with server-rendered damage claim window, return timelines, return cost rules, custom rug final-sale terms, and MerchantReturnPolicy JSON-LD. |
| `/returns` | **KEEP 301 REDIRECT** | 301s to `/refund-policy` | Keep single-hop 301 to `/refund-policy`. Zero redirect chains. |
| `/about`, `/journey`, `/artisans`, `/craftsmanship`, `/company-profile`, `/care-guide` | **DEEPEN EXISTING** | Active pages | Deepen facts blocks, replace client-only text with server-rendered HTML, add Organization/LocalBusiness/Person schemas with real NAP. |

---

### B. Decision & Risk Analysis: `/customize-inquiry` vs `/custom-rugs`

- **Option A (Recommended — Lowest Risk):**
  - Keep `/customize-inquiry` live at its existing URL as the dedicated 4-step interactive configuration tool.
  - Create `/custom-rugs` as the high-ranking architectural pillar page (educational, timeline, materials, video, client portfolio, HowTo schema) with prominent CTA buttons: *"Launch Custom Rug Builder" -> `/customize-inquiry`*.
  - **Why Recommended:** `/customize-inquiry` is already indexed by Google and bookmarked by users. Preserving both avoids redirect friction and separates the high-converting landing page from the interactive form state.
- **Option B (301 Redirect `/customize-inquiry` -> `/custom-rugs`):**
  - 301 redirect `/customize-inquiry` to `/custom-rugs`, and embed the interactive wizard directly onto `/custom-rugs`.
  - **Risks:** 
    1. Increases JavaScript bundle size on `/custom-rugs`, degrading mobile LCP/INP scores.
    2. Any existing external links or bookmarks to `/customize-inquiry` will hit a 301 redirect.
    3. User approval required before implementing.

---

### C. Decision & Risk Analysis: Shipping & Returns Consolidation

- **Option 1 (Recommended — Zero SEO Risk):**
  - Keep `/shipping` and `/refund-policy` separate, deepening each into an authoritative policy document.
  - Add a shared visual **"Shipping & Returns Hub"** cross-link card at the top and bottom of both pages.
  - Keep `/returns` as a 301 redirect to `/refund-policy`.
  - **Why Recommended:** Google Merchant Center and search engines index Shipping and Returns policies under distinct guidelines. Separate URLs allow precise `shippingDetails` schema on `/shipping` and `MerchantReturnPolicy` schema on `/refund-policy`.
- **Option 2 (Combine into `/shipping-and-returns` with 301s):**
  - Create `/shipping-and-returns` and issue 301 redirects from `/shipping`, `/refund-policy`, and `/returns`.
  - **Risks:**
    1. Consolidating two already indexed pages causes temporary ranking fluctuations (2–4 weeks).
    2. Must update Google Merchant Center Return Policy URL and shipping configuration settings.
    3. Requires explicit user approval before execution.

---

## 2. Centralized Content Model & Fact Architecture

### A. Single Source of Truth: `lib/company-facts.ts`
All business, factory, and logistics metrics will reside in `lib/company-facts.ts`. Static pages, schema generators, and email templates will consume facts strictly from this module.

```typescript
export interface CompanyFacts {
  identity: {
    legalName: string;
    tradeName: string;
    establishedYear: number | null;
    workshopAddress: {
      street: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    };
    phone: string;
    email: string;
    whatsapp: string;
    supportHours: string;
    gbpUrl: string | null;
  };
  factory: {
    location: string;
    loomsCount: number | null;
    artisanHeadcount: number | null;
    monthlyCapacitySqFt: number | null;
    certifications: Array<{ name: string; issuer: string; certificateUrl: string }>;
  };
  wholesale: {
    moq: {
      handKnotted: string;
      handTufted: string;
      flatWeave: string;
    };
    leadTimes: {
      inStockDays: string;
      madeToOrderKnottedWeeks: string;
      madeToOrderTuftedWeeks: string;
    };
    samplePolicy: string;
    paymentTerms: string;
    incoterms: string[];
  };
  custom: {
    minSize: string;
    maxSize: string;
    strikeOffDays: string;
    depositPercent: number;
    colorMatchingSystem: string;
  };
  shipping: {
    countriesServedCount: number;
    couriers: string[];
    transitTimes: Record<string, string>;
    dutiesPolicy: string;
  };
  returns: {
    damageClaimWindowDays: number;
    standardReturnWindowDays: number;
    customRugsReturnable: boolean;
    refundProcessingDays: number;
  };
}
```

### B. Automated `noindex` and Sitemap Exclusion Guard
To strictly enforce the **FACTS RULE**, a utility `hasUnconfirmedFacts(category?: string)` will inspect the values:
1. If any required field contains `TODO_CONFIRM` or `null`:
   - `generateMetadata` dynamically injects:
     ```typescript
     robots: { index: false, follow: false }
     ```
   - `app/sitemap.ts` automatically filters out the page from `sitemap.xml`.
   - When an authenticated admin visits the page, an unobtrusive banner renders: *"Admin Notice: This page is marked noindex because facts are pending confirmation in docs/facts-needed.md"*.
2. When the user confirms the values and updates `lib/company-facts.ts`:
   - The page automatically becomes `index: true, follow: true`.
   - The sitemap dynamically includes the URL.
   - An IndexNow ping is triggered upon deployment.

---

## 3. Guide Articles Architecture & Cannibalization Matrix

The 12 requested guide articles will be seeded directly into the database as `BlogPost` records with **`status: DRAFT`** (`isPublished: false`). This allows the owner to review, edit, and publish them via the existing `/admin/blog` editor.

### Cannibalization & Intent Mapping Table

| # | Article Title | Target Keyword / Intent | Template Type | Pillar / Hub Linked | Cannibalization Check vs Existing Pages |
|---|---|---|---|---|---|
| 1 | **Hand-Tufted vs Hand-Knotted vs Flat-Weave Rugs** | "hand tufted vs hand knotted rugs", "carpet construction difference" | `comparison` | `/craftsmanship`, `/category/hand-knotted-rugs`, `/category/hand-tufted-rugs` | Distinct editorial deep-dive; links to existing `/compare/...` pillar without duplicate slug. |
| 2 | **The Architectural Rug Size Guide: Living Room, Bedroom & Dining** | "rug size guide", "how to choose rug size feet cm" | `guide` | `/size-guide`, `/rugs` | Supports `/size-guide` tool; focuses on interior design layout rules with room diagrams. |
| 3 | **Why New Zealand Wool Is the Benchmark for Luxury Rugs** | "new zealand wool rugs", "wool rug benefits" | `guide` | `/category/hand-knotted-rugs`, `/craftsmanship` | Deep material focus; differentiates pure virgin fleece from blended commercial yarns. |
| 4 | **How Luxury Rugs Are Crafted in Bhadohi: Behind the Loom** | "bhadohi carpet making process", "how rugs are made india" | `how-to` | `/journey`, `/artisans`, `/about` | Workshop narrative behind-the-scenes; features video/photo slots. |
| 5 | **How to Import Rugs from India: The B2B Commercial Guide** | "how to import rugs from india", "import handmade carpets b2b" | `faq-led` | `/wholesale`, `/trade`, `lib/incoterms.ts` | B2B export manual covering Incoterms, duties, customs, IEC, and freight. |
| 6 | **The Master Weaver's Wool Rug Care & Stain Cleaning Guide** | "how to clean wool rug", "wool rug stain removal" | `how-to` | `/care-guide` | Actionable cleaning tutorial; cross-links to `/care-guide` general reference. |
| 7 | **How to Choose a Luxury Rug for Homes with Pets and Children** | "best rugs for pets and kids", "durable wool rugs family" | `question-guide` | `/category/hand-knotted-rugs`, `/collections` | High-intent family lifestyle buying guide; lanolin stain resistance focus. |
| 8 | **The Complete Rug Pad Guide: Hardwood, Tile & Radiant Floors** | "best rug pad for hardwood floors", "do hand knotted rugs need pads" | `guide` | `/care-guide`, `/faq` | Preventative care guide; felt/rubber dual-surface recommendations. |
| 9 | **Custom Rugs: From Concept Sketch to Loom Delivery** | "bespoke custom rugs process", "custom size area rug timeline" | `how-to` | `/custom-rugs`, `/customize-inquiry` | Editorial companion to `/custom-rugs` explaining strike-offs, yarn dyeing, and loom setup. |
| 10 | **Luxury Rug Aesthetic Forecast: 2027 Material & Design Directions** | "rug trends 2027", "luxury carpet design trends" | `guide` | `/collections`, `/rugs` | Scheduled Q4 editorial; grounded in architectural neutral palettes and organic textures. |
| 11 | **Shaggy High-Pile vs Low-Pile Rugs: Texture & Maintenance Compared** | "shaggy vs low pile rug", "high pile rug pros cons" | `comparison` | `/category`, `/collections` | Tactile comparison matrix matching room traffic with pile depth. |
| 12 | **Commercial Rug Buying Guide: Luxury Hotels, Cafes & Boutiques** | "commercial hospitality rugs", "hotel lobby rugs manufacturer" | `guide` | `/wholesale`, `/private-label` | Commercial B2B specification guide (foot traffic durability, maintenance cycles). |

---

## 4. Internal Linking & Navigation Architecture

```mermaid
graph TD
  Header["Header Mega Menu (Trade & Custom / Guides)"]
  Footer["Footer (Atelier / B2B / Client Care)"]
  
  Wholesale["/wholesale (B2B Hub)"]
  CustomRugs["/custom-rugs (Bespoke Hub)"]
  PrivateLabel["/private-label (OEM/Hospitality)"]
  TradeApply["/trade/apply (Account Approval)"]
  CustomInquiry["/customize-inquiry (4-Step Wizard)"]
  
  Shipping["/shipping (Policy & Countries)"]
  RefundPolicy["/refund-policy (Returns & Claims)"]
  
  GuidesHub["The Journal & Guides (/blog)"]
  ImportGuide["B2B Import Guide"]
  SizeGuide["Rug Size Guide"]
  WeaveGuide["Weave Comparison"]
  
  ProductPages["Product Catalog & Category Pages"]
  
  Header --> Wholesale
  Header --> CustomRugs
  Header --> PrivateLabel
  Header --> GuidesHub
  
  Footer --> Shipping
  Footer --> RefundPolicy
  Footer --> Wholesale
  Footer --> CustomRugs
  
  Wholesale <--> CustomRugs
  Wholesale <--> PrivateLabel
  Wholesale --> TradeApply
  Wholesale --> ImportGuide
  
  CustomRugs --> CustomInquiry
  CustomRugs --> SizeGuide
  CustomRugs --> WeaveGuide
  
  Shipping <==> RefundPolicy
  
  GuidesHub --> ProductPages
  GuidesHub --> CustomRugs
  GuidesHub --> Wholesale
```

---

## 5. Structured Data (JSON-LD) Specification Plan

| Template | Primary Schema | Supplementary Schemas | Key Properties Verified |
|---|---|---|---|
| `/wholesale` | `Service` | `FAQPage`, `BreadcrumbList` | `serviceType`, `provider` (Organization), `areaServed`, `termsOfService`, `mainEntity` (Q&A) |
| `/custom-rugs` | `Service` | `HowTo`, `FAQPage`, `BreadcrumbList` | `name`, `step` (HowToStep: Design, Strike-off, Weaving, Washing, Shipping), `totalTime` |
| `/private-label` | `Service` | `FAQPage`, `BreadcrumbList` | `serviceType`, `audience` (BusinessAudience), `offers`, `mainEntity` (Q&A) |
| `/shipping` | `WebPage` | `FAQPage`, `BreadcrumbList` | `name`, `description`, `mainEntity` (Q&A), courier delivery times |
| `/refund-policy` | `WebPage` | `MerchantReturnPolicy`, `FAQPage`, `BreadcrumbList` | `returnPolicyCategory`, `merchantReturnDays`, `returnFees`, `returnMethod` |
| `/about`, `/company-profile` | `Organization` | `LocalBusiness`, `BreadcrumbList` | `legalName`, `address`, `telephone`, `email`, `foundingDate`, `sameAs` |
| `/artisans`, `/artisans/[slug]` | `CollectionPage` | `Person`, `BreadcrumbList` | `name`, `jobTitle`, `worksFor`, `image`, `description` |
| Guide Articles (`/blog/[slug]`) | `Article` | `FAQPage`, `BreadcrumbList` | `headline`, `author` (Person), `datePublished`, `dateModified`, `publisher` |

---

## 6. Execution Roadmap & Safety Checkpoints

1. **Phase 0 (Current):** Review and approve Plan, URL Strategy, and Fact Sheet (`docs/facts-needed.md`).
2. **Phase 1:** Implement Company Facts (`lib/company-facts.ts`), `/wholesale` (with guest inquiry form + DB model), `/custom-rugs`, `/private-label`, deepened `/shipping` and `/refund-policy`, navigation menus, and automated noindex guards.
3. **Phase 2:** Implement seed script for the 12 guide articles in DRAFT status with GEO checklist compliance and internal linking.
4. **Phase 3:** Schema verification, sitemap exclusion tests, form validation tests, accessibility and mobile responsive audits, and final Content Runbook.

