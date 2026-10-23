# Knotiq Rugs — UI/UX & Codebase Audit (Phase 0)

**Date:** 23 October 2026  
**Audited Stack:** Next.js 16 (App Router), Tailwind CSS v4, Prisma ORM (MySQL), TypeScript  
**Domain:** [knotiqrugs.com](https://www.knotiqrugs.com)  
**Status:** Phase 0 Complete — No production code or design tokens modified. Awaiting confirmation before Phase 1.

---

## Executive Summary

A comprehensive code-level audit was conducted across all core components, pages (`/`, `/rugs`, `/product/[slug]`, `/trade`, `/contact`, `/custom-rugs`), stylesheets, and database queries. 

While Knotiq Rugs presents a strong catalog of handcrafted Indian rugs, the frontend suffers from severe architectural and aesthetic inconsistencies that undermine its positioning as a luxury interiors atelier:
1. **Visual Cacophony & Inconsistent Design System:** Over 43 disparate font sizes, 6 font family classes, 100+ raw hex codes bypassing theme tokens, and 17 distinct shadow styles.
2. **WCAG AA Accessibility Failures:** Key secondary copy and brand gold accents fail WCAG AA contrast (e.g. `stone-400` on white is **2.52:1** vs required 4.5:1; `amber-500` is **2.15:1**).
3. **Severe DOM Duplication & Robotic Content:** Product pages render two full gallery DOM trees concurrently (mobile + desktop), resulting in doubled image requests and mismatched counters. Descriptions feature robotic strings like *"Features 10~14mm pile height in size 18\" x 18\""*.
4. **Trust & Policy Contradictions:** Return policy states "14-day policy terms" in trust badges while stating "7-day return window" in the accordions. Catalog downloads route users to an external `canva.link` instead of a branded lead-capture flow.
5. **E-Commerce Friction:** All products are "Price on Request", yet listing filters offer useless "Price: Low to High / High to Low" sort options, and cards advertise sample swatch dimensions (`18" x 18"`) as product sizes.

---

## 1. Typography Inventory & Inconsistencies

### 1.1 Font Families
| Class / Family | Locations Found | Role / Misuse |
|---|---|---|
| `font-serif` | Headers, Titles, Hero, Product Names | Inconsistently styled; some headings use serif, others sans |
| `font-sans` | Global body, buttons, specs | Default sans-serif |
| `font-mono` | Technical specs, badges, codes | Overused on customer-facing price/shipping tags |
| `font-geist-sans` / `font-geist-mono` | Root layout (`app/layout.tsx`) | Loaded as CSS variables but intermixed with Tailwind sans |
| `font-playfair` | Heritage badges, artisan quotes | Third serif family creating unnecessary typographic clutter |

### 1.2 Font Size Disparity (43 Unique Sizes Found)
The codebase lacks a centralized typographic fluid scale. Developers have repeatedly applied one-off arbitrary pixel sizes:
- **Arbitrary Micro Sizes:** `text-[9px]`, `text-[10px]`, `text-[11px]`, `text-[12px]`, `text-[13px]`, `text-[0.8rem]`
- **Arbitrary Display Sizes:** `text-[2.2rem]`, `text-[2.8rem]`, `text-[3.2rem]`, `text-[4.5rem]`, `text-[5rem]`, `text-[5.2rem]`
- **Standard Tailwind Sizes Mixed In:** `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`, `text-4xl`, `text-5xl`, `text-6xl`, `text-7xl`, `text-8xl`

### 1.3 Font Weights & Letter Spacing
- **Weights Used:** 6 weights (`font-light` [300], `font-normal` [400], `font-medium` [500], `font-semibold` [600], `font-bold` [700], `font-black` [900]). Luxury design requires restraint (max 3–4 weights).
- **Tracking (Letter Spacing):** 13 disparate tracking styles, including `tracking-tighter`, `tracking-tight`, `tracking-normal`, `tracking-wide`, `tracking-wider`, `tracking-widest`, `tracking-[0.15em]`, `tracking-[0.2em]`, `tracking-[0.25em]`, `tracking-[0.3em]`, `tracking-[0.5em]`.

---

## 2. Color & WCAG AA Contrast Audit

### 2.1 Color Palette Chaos
- **Raw Hex Codes:** Over 100 hardcoded hex codes found across components (`#1c1917`, `#0e1230`, `#b8860b`, `#8a5a2b`, `#1a1a1a`, `#0b0a09`, `#f5f0eb`, `#dfd7cc`, etc.).
- **Tailwind Palettes Intermixed:** `stone`, `zinc`, `gray`, `slate`, `amber`, `emerald`, `red`.

### 2.2 Contrast Ratio Analysis (Computed via WCAG AA Standards)

| Text / Foreground | Background | Contrast Ratio | WCAG AA Body (<4.5:1) | WCAG AA Large (<3:1) | Status |
|---|---|---|---|---|---|
| `stone-400` (#a8a29e) | White (#ffffff) | **2.52:1** | **FAIL** | **FAIL** | Critical: Used in subtitles, metadata, breadcrumbs |
| `stone-400` (#a8a29e) | Sand/Ivory (#fafaf9) | **2.41:1** | **FAIL** | **FAIL** | Critical: Used on card backgrounds |
| `stone-400` (#a8a29e) | Light Gray (#f5f5f4) | **2.31:1** | **FAIL** | **FAIL** | Critical: Spec tables and labels |
| `amber-500` (#f59e0b) | White (#ffffff) | **2.15:1** | **FAIL** | **FAIL** | Critical: Star ratings and badge icons |
| `amber-600` (#d97706) | White (#ffffff) | **3.19:1** | **FAIL** | PASS | Used on text links / highlight labels |
| `#b8860b` (Dark Goldenrod) | White (#ffffff) | **3.25:1** | **FAIL** | PASS | Luxury accent text fails body threshold |
| `stone-500` (#78716c) | Dark Footer (#1a1a1a) | **3.63:1** | **FAIL** | PASS | Secondary footer links unreadable |
| `stone-500` (#78716c) | White (#ffffff) | **4.80:1** | PASS | PASS | Barely passes (needs high-legibility ink) |
| `stone-700` (#44403c) | White (#ffffff) | **10.27:1** | PASS | PASS | Recommended standard for body text |
| `stone-900` (#1c1917) | White (#ffffff) | **17.49:1** | PASS | PASS | Optimal for headings |

---

## 3. Layout, Spacing, Radii & Z-Index Audit

### 3.1 Z-Index Layering Fragmentation
Z-indexes are uncoordinated, creating stacking context bugs on mobile where drawers, WhatsApp buttons, sticky bars, and loaders collide:
- `z-0`, `z-10`, `z-20`, `z-30`, `z-40`, `z-50`, `z-[80]`, `z-[90]`, `z-[9998]`, `z-[9999]`, `z-[99999]`
- Floating WhatsApp icon competes directly with mobile bottom navigation bars and cookie notices.

### 3.2 Spacing & Radii Inconsistencies
- **Border Radii:** 9 variations (`rounded-none`, `rounded-sm`, `rounded`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-full`). A luxury brand should maintain sharp, architectural radii (2–4px max).
- **Shadows:** 17 distinct shadow styles, ranging from `shadow-sm` to heavy dark dropshadows (`shadow-2xl`, `shadow-[0_20px_50px_rgba(0,0,0,0.5)]`). Luxury e-commerce demands hairline borders (`1px solid #E2D9CB`) rather than blurry shadows.

---

## 4. Lighthouse Performance & Accessibility Baseline

**Baseline Mobile Lighthouse Audit (`http://localhost:3000`):**
- **Performance:** **35 / 100** (Critical Bottlenecks: Uncompressed PNG assets, 1.9s First Contentful Paint, high Cumulative Layout Shift from dynamic hero and loaders).
- **Accessibility:** **100 / 100** (Basic structure passes automated rules, but fails manual color contrast and icon button labels).
- **Best Practices:** **96 / 100**
- **SEO:** **92 / 100** (Subpages missing dedicated OpenGraph tags, canonical fallbacks).

---

## 5. Ranked UI/UX Defect Log

### Priority 0: Critical (Trust Breakers, Broken Functionality & Structural Defects)

1. **PDP Double Gallery DOM Duplication:**
   - *File:* `components/frontend/ProductView.tsx` (Lines 897–990 vs 1010–1085)
   - *Issue:* Mobile gallery (`block lg:hidden`) and Desktop gallery (`hidden lg:flex`) are both rendered simultaneously in the DOM. This doubles network image requests, duplicates `"1 / 5"` counter markup, and degrades mobile LCP.
2. **Policy & Trust Contradictions:**
   - *File:* `components/frontend/ProductView.tsx`
   - *Issue:* Line 1169 specifies *"7-day return window on standard catalog sizes"*, while Line 1210 trust badge displays *"14-day policy terms"*. Contradictory policies destroy high-ticket consumer trust.
3. **External Canva Catalog Leak:**
   - *File:* `components/home/ShopByRoom.tsx` (Line 13)
   - *Issue:* "Request a Catalog" links directly to `https://canva.link/tn8lubbsqlsczp3`. Directing affluent shoppers to a 3rd party Canva URL breaks brand prestige and forfeits email lead capture.
4. **Subpage OpenGraph & Twitter SEO Sharing Bug:**
   - *Files:* `app/(shop)/rugs/page.tsx`, `app/(shop)/collections/[slug]/page.tsx`
   - *Issue:* Dynamic listing pages lack page-specific `openGraph` and `twitter` tags, causing social shares of `/rugs` to display homepage titles and descriptions.
5. **Flash of Full-Screen Brand Loader:**
   - *File:* `components/BrandLoader.tsx`
   - *Issue:* Rendered as `loading.tsx` with `fixed inset-0 z-[9999]`, causing jarring black/gold full-screen flashes during Next.js server component streaming.

---

### Priority 1: High (Aesthetics, Brand Perception & Conversion Leaks)

1. **Header Layer Clutter & Casual Emojis:**
   - *File:* `components/layout/Header.tsx` (Lines 312–395)
   - *Issue:* Three stacked announcement tiers above navigation with emojis (`✈️`, `✨`, `🏛️`, `🛡️`). Inconsistent cross-platform rendering looks cheap for bespoke luxury.
2. **Dead UI: Currency Selector on "Price on Request" Catalog:**
   - *File:* `components/layout/Header.tsx`
   - *Issue:* Currency dropdown (INR, USD, AED, EUR, GBP) defaults to INR while all products state "Price on Request". A currency switcher without active prices confuses international clientele.
3. **Dead & Duplicate Footer Navigation:**
   - *File:* `components/layout/Footer.tsx`
   - *Issue:* "All Rugs", "New Arrivals", and "Sale" all navigate to the identical URL (`/rugs`). Having a "Sale" link on a made-to-order couture rug website dilutes luxury positioning.
4. **Misleading Listing Spec: Sample Size Advertised as Rug Size:**
   - *File:* `components/ProductCard.tsx`
   - *Issue:* Product cards display `Size: 18" x 18"`. This is the swatch sample size, misleading shoppers into thinking products are miniature mats instead of standard room rugs (e.g. 5×8 ft, 8×10 ft).
5. **Useless "Price: Low to High" Sort:**
   - *File:* `components/frontend/RugsClient.tsx`
   - *Issue:* With unpriced catalogs, price sorting does nothing or produces erratic ordering.
6. **Duplicated Category Card Typography:**
   - *File:* `components/home/CategoryGrid.tsx`
   - *Issue:* Category cards display duplicated text nodes (e.g., *"Hand-Knotted Rugs Hand-Knotted Rugs Explore"*).
7. **Repetitive Product Sets on Homepage:**
   - *File:* `app/(shop)/page.tsx`
   - *Issue:* "New Arrivals" and "Featured Masterpieces" showcase identical products (Lumen, Petal, Cornflower, Atlas).

---

### Priority 2: Medium (Editorial Polish & Microcopy Consistency)

1. **Inconsistent Dimension & Range Syntax:**
   - Mixed use of tilde `10~14mm` and en-dash `10–14 mm`.
   - Mixed dimension signs: `5 x 8 ft` vs standardized multiplication sign `5 × 8 ft (150 × 240 cm)`.
2. **Robotic SEO Paragraph Injections on PDP:**
   - *File:* `components/frontend/ProductView.tsx` (Lines 1235–1310)
   - *Issue:* Secondary static block below accordions repeats information already present in specifications and description.
3. **Flat Color Filter List on `/rugs`:**
   - Over 30 raw color names rendered in a text checklist instead of 10–12 visual luxury swatch circles.
4. **Desktop "Swipe to explore →" Cue:**
   - *File:* `components/home/CollectionsShowcase.tsx`
   - Touch instructions displayed on pointer/mouse desktop devices.
5. **Craft Video Placeholder Artifacts:**
   - Video showcase contains placeholder-like strings ("Cinema Reel • Knotiq Rugs", "Loading Craftsmanship Film...") and unsubstantiated claims ("pure silk" when catalog is New Zealand wool/cotton/jute).

---

## 6. Recommended Action Plan for Phase 1

1. **Establish Single Source of Truth (`styles/tokens.css` or CSS Variables):**
   - Palette: Warm Ivory (`#FAF7F2`), Sand Surface (`#F2ECE2`), Charcoal Ink (`#1F1B16`), Muted Body Ink (`#5F574D`), Hairline Accent (`#E2D9CB`), Navy Accent (`#1B2A41`), Terracotta Accent (`#B5573A`).
   - Font Pairing: Refined Serif (`Cormorant Garamond` / `Playfair`) for Display + Clean Sans (`Inter` / `DM Sans`) for UI & Specifications.
2. **Normalize Spacing & Radii:**
   - Strict 8px grid scale.
   - 2–4px sharp luxury radii for cards and inputs.
3. **Execute Clean Migrations Per Phase:**
   - Phase 1: Design Tokens
   - Phase 2: Global Chrome & Header/Footer
   - Phase 3: Homepage Architecture
   - Phase 4: Listing Page (`/rugs`) & Swatches
   - Phase 5: Single PDP Gallery & Unified Lead Capture
   - Phase 6: Brand Catalog PDF Flow & Trust Pages
