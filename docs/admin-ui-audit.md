# Knotiq Rugs — Phase 1: Admin Panel UI/UX Audit Report

**Repository:** `azishanansari4587/knotiq-rugs`  
**Date:** 24 October 2026  
**Auditor:** Antigravity Senior Product Designer & Full-Stack Engineer  
**Status:** **PHASE 1 COMPLETE — AWAITING USER APPROVAL ("GO") BEFORE PHASE 2**

---

## 1. Executive Summary & Audit Overview

This audit evaluates the Knotiq Rugs Admin Panel across **1440px (Desktop)**, **1024px (Tablet)**, and **390px (Mobile)** viewport form-factors, synthesizing architectural code measurements with UI/UX heuristic evaluations.

The admin interface currently spans 19 functional routes, ~13,500 lines of admin code, and serves daily operational workflows (product catalog, bespoke custom inquiries, trade accounts, B2B wholesale, artisan profiles, and fulfillment).

### Priority Issue Distribution

```
┌─────────────────────────────────────────────────────────────┐
│  P0 (Critical / Usability & Architecture Blockers): 6       │
│  P1 (High / Inconsistencies & Visual Noise):        7       │
│  P2 (Medium / Polish & Accessibility Debt):         6       │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Ranked Findings Matrix (P0 / P1 / P2)

### P0 — Critical Usability, Layout & Accessibility Defects

| Ref | Domain | Issue Description | Impact | Target Phase |
| :--- | :--- | :--- | :--- | :---: |
| **UI-P0-01** | **Layout Gutters** | **Doubled Page Gutters:** `app/(admin)/layout.tsx` applies `p-4 md:p-8 lg:p-12` while individual views (e.g. `AdminOrdersClient.tsx`) re-apply `p-8`. Results in up to 80px (5rem) of dead margin on desktop and misaligned gutters across routes. | Content squashed; visual inconsistency between routes. | Phase 3 |
| **UI-P0-02** | **Mobile Tables (390px)** | **15 Hand-Crafted `<table>` Containers Clip/Overflow:** Only 4 views use `components/ui/data-table.tsx`. 15 screens hand-roll `<table>` without card-list mobile fallbacks or container scrolling. On 390px, table headers and action buttons push offscreen with clipping. | Unusable table data on mobile devices; severe horizontal blowout. | Phase 4 |
| **UI-P0-03** | **Navigation & Header** | **Mobile Hamburger Overlap & Top Gap Hack:** Mobile hamburger button is `fixed top-3 left-4` with no `aria-label`. The layout works around this with `mt-10 md:mt-0`, creating inconsistent top spacing. Sidebar is a flat list of 21 items without categorization or desktop collapse. | Poor ergonomics; navigation confusion; overlapping content. | Phase 3 |
| **UI-P0-04** | **Component Hygiene** | **Primitive Degradation:** 45 raw `<button>`, 20 raw `<input>`, 1 native `<select>`, 1 native `window.confirm()` in `DeleteArtisanButton.tsx`, and 2 raw `<img>` tags bypass shadcn/Radix accessibility, focus states, and styling tokens. | Inconsistent keyboard navigation, focus rings, and UX behavior. | Phase 4 & 5 |
| **UI-P0-05** | **Dual Dependencies** | **Dual Toast & Dual Icon Libraries:** 40 files use `sonner`, 13 files use `react-hot-toast`, and `react-toastify` is installed unused. 165 files use `lucide-react` while 8 files use `@tabler/icons-react`. | Inflated bundle size, competing toast stacking, visual icon style mismatches. | Phase 8 |
| **UI-P0-06** | **Streaming & Loading States** | **Zero Loading/Error Boundaries & `force-dynamic`:** Zero `loading.tsx` or `error.tsx` files exist under `app/(admin)`. `layout.tsx` and `dashboard/page.tsx` enforce `force-dynamic` and `revalidate = 0`. Route transitions freeze on full SSR with blank feedback. | Sluggish perceived performance; unhandled server crashes leave blank screens. | Phase 3 |

---

### P1 — Visual Noise, Inconsistent Tokens & Typography

| Ref | Domain | Issue Description | Impact | Target Phase |
| :--- | :--- | :--- | :--- | :---: |
| **UI-P1-01** | **Color Fragmentation** | **17 Hard-coded Tailwind Families (~2,000 uses):** `stone` appears 1,424 times, `amber` 141, `red` 92, `emerald` 57, `green` 40, `indigo` 37, `blue` 31, `yellow` 30, `gray` 28, `purple` 22, plus teal, violet, sky, rose, orange, pink, cyan. Semantic tokens (`text-muted-foreground`, `bg-muted`) are used only ~10 times. | Visual noise; impossible to re-theme or maintain consistency. | Phase 2 |
| **UI-P1-02** | **Surface Clashing** | **Mixed Neutral Grays:** Admin layout sets `bg-gray-100`, sidebar sets `bg-gray-900`, but inner panels use `bg-stone-50`, `bg-stone-100`, and `border-stone-200`. Cold bluish grays (`gray`) collide directly with warm earthy grays (`stone`). | Lack of polished enterprise brand aesthetic. | Phase 2 |
| **UI-P1-03** | **Sidebar "Rainbow"** | **Icon Color Chaos in Sidebar:** Sidebar rows use 11 distinct bright colors (sky, indigo, violet, pink, amber, orange, teal, emerald, purple, rose, cyan) on active state without semantic meaning. | Distracting; resembles a toy interface rather than a luxury atelier admin. | Phase 3 |
| **UI-P1-04** | **Stat Card Gradients** | **Loud Dashboard Gradients:** Dashboard KPI cards use loud saturated gradients (`from-emerald-500 to-teal-600`, `from-amber-500 to-orange-600`, etc.) that clash with the calm artisanal luxury palette of Knotiq Rugs. | Low data scanning efficiency; aesthetic clash with storefront. | Phase 7 |
| **UI-P1-05** | **Fragmented Status Colors** | **Inline Status Mappings:** Order status, inquiry status, trade status, and custom request status define colors inline across 6 different files. The same status (e.g. `PENDING`) displays in amber-500 in one screen and yellow-600 or stone-400 in another. | Inconsistent visual signals across business pipelines. | Phase 2 |
| **UI-P1-06** | **Typography Dissonance** | **Editorial Serif Display in Admin:** Playfair (`font-serif`) is loaded 52 times for admin headings. Serif display typography is suited for storefront storytelling, but creates visual jitter and poor vertical rhythm when placed above dense tabular data. | Reduces data scannability; clashes with tabular UI standards. | Phase 2 |
| **UI-P1-07** | **Heading Fragmentation** | **8 Different `<h1>` Patterns:** Page titles range across `text-2xl font-serif font-bold`, `text-3xl font-sans tracking-tight`, `text-xl font-medium`, with varied dark mode tags. No shared `PageHeader` component exists. | Fragmented page headers across all 19 views. | Phase 3 |

---

### P2 — Polish, Legibility & Accessibility Debt

| Ref | Domain | Issue Description | Impact | Target Phase |
| :--- | :--- | :--- | :--- | :---: |
| **UI-P2-01** | **Micro-Typography** | **273 Sub-13px Text Usages:** `text-xs` (214), `text-[11px]` (43), `text-[10px]` (14), `text-[9px]` (2). When paired with low-contrast `stone-400` on white surfaces, contrast ratios drop to ~2.8:1 (failing WCAG AA 4.5:1 minimum). | Eye strain for daily operators; accessibility audit failure. | Phase 2 |
| **UI-P2-02** | **Aggressive Casing** | **Heavy Uppercase & Wide Tracking:** 53 uses of `uppercase` with `tracking-wider` / `tracking-widest` on long labels and badge text, reducing word-shape recognition. | Slower reading speed in dense tables. | Phase 2 |
| **UI-P2-03** | **Numerals & Proportional Fonts** | **Lack of Tabular Numerals (`tabular-nums`):** Financial figures (totals, unit prices), order IDs, dates, and stock quantities use proportional figures, causing column jitter and misalignment in numeric columns. | Difficult vertical comparison of prices and stock quantities. | Phase 2 |
| **UI-P2-04** | **Accessibility / ARIA** | **0 Accessible Names on Icon Controls:** Search through `components/admin` yielded 0 `aria-label` attributes. Icon-only buttons (table action row dropdowns, delete buttons, reorder arrows, modal close icons) fail screen reader navigation. | Inaccessible to keyboard and assistive technology users. | Phase 8 |
| **UI-P2-05** | **Table UX Discrepancies** | **3 Disparate Table Patterns:** 4 screens use client-side TanStack table (pageSize 10, no column visibility); 1 screen (Orders) uses server pagination via URL params with a manual "Apply" button; 14 screens use static unpaginated HTML `<table>`. | Confusing, disjointed user mental model. | Phase 4 |
| **UI-P2-06** | **Monolithic Components** | **Mega-Component Files:** `ProductForm.tsx` (1,215 lines), `reorder-products.tsx` (601 lines), `SettingsClient.tsx` (592 lines), `dashboard/page.tsx` (571 lines). Lack of sectional breakdown makes updates risky. | High maintenance overhead; code rigidity. | Phase 5 |

---

## 3. Viewport-Specific Responsive Breakdown

### A. Desktop Viewport (1440 × 900 px)
- **Strengths:** Sidebar stays pinned (`md:pl-64`), high content visibility.
- **Failures:**
  - Double padding creates up to 80px side margins, wasting horizontal real estate for 10-column tables (e.g. Products, Orders).
  - Page titles render in large Playfair serif, pushing the data table down below the initial viewport fold.
  - Hardcoded hex colors (`#6366f1`, `#1c1917`) in chart containers ignore theme variables.

### B. Tablet Viewport (1024 × 768 px)
- **Strengths:** Layout collapses sidebar into backdrop drawer.
- **Failures:**
  - Table action toolbars wrap awkwardly into 3 rows (search input + status dropdown + date filter + add button).
  - Stat cards on dashboard wrap into 2 × 2 grids with truncated delta percentage badges.
  - Hamburger menu button lacks visual contrast when scrolled over light card headers.

### C. Mobile Viewport (390 × 844 px)
- **Strengths:** Basic single-column flex flow on form pages.
- **Failures:**
  - Tables in Custom Inquiries, Wholesale, Trade, and Artisans do not wrap into mobile card views and cause horizontal document scrolling (breaking body viewport lock).
  - Fixed mobile hamburger button overlaps page headings without proper clearance.
  - Filter chips and tabs wrap onto 4+ lines without horizontal touch-scrolling.

---

## 4. Phase-by-Phase Remediation Roadmap

```mermaid
graph TD
    P0[Phase 0: Security & Auth Hardening] -->|DONE| P1[Phase 1: Code & UI Audit]
    P1 -->|CURRENT| P2[Phase 2: Admin Design Tokens & globals.css]
    P2 --> P3[Phase 3: App Shell, Sidebar, PageHeader, Loading/Error]
    P3 --> P4[Phase 4: Unified TanStack DataTable for all 19 Screens]
    P4 --> P5[Phase 5: ProductForm Modularization & Primitives]
    P5 --> P6[Phase 6: Unified Leads CRM Inbox]
    P6 --> P7[Phase 7: Calm Dashboard & Recharts Redesign]
    P7 --> P8[Phase 8: Accessibility, Performance & Final QA]
```

### Next Immediate Step: PHASE 2 — ADMIN DESIGN TOKENS
When approved, Phase 2 will establish the single source of truth in `app/globals.css`:
1. **Unified Font:** Geist Sans (or Inter) exclusively; eliminate Playfair serif in admin. Base 14px, minimum 12px, tabular numbers `.num`.
2. **Harmonious Palette:** 
   - Warm neutral surfaces: Background `#F7F5F1`, Surface `#FFFFFF`, Border `#E4DFD6`, Ink `#1F1B16`, Ink Muted `#5F574D`.
   - Quiet primary navy `#1B2A41`, warm terracotta accent `#B5573A`.
   - Semantic alerts: Success `#2F7D4F`, Warning `#B7791F`, Danger `#B42318`, Info `#1D5FA8`.
3. **Single Status System:** Build `components/admin/ui/StatusBadge.tsx` to replace all inline status colors.
4. **Mechanical Token Migration:** Replace hardcoded `stone-*`, `gray-*`, `emerald-*`, etc. with semantic token classes.

---

## 5. Phase 1 Verification Checklist

- [x] Full code-based audit of all 19 admin routes and shared components.
- [x] Responsive layout breakdown across 1440px, 1024px, and 390px viewports.
- [x] Exhaustive inventory of colors, typography, tables, buttons, inputs, icons, and toasts.
- [x] Findings ranked by priority: P0 (6 issues), P1 (7 issues), P2 (6 issues).
- [x] Zero code or UI edits made during Phase 1 (strict compliance with master prompt rules).
- [x] Ready to execute Phase 2 immediately upon user "go".
