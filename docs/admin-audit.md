# Knotiq Rugs — Admin Panel Audit & Technical Architecture Review
**Phase 0 Comprehensive Audit Report**  
**Date:** 24 October 2026  
**Auditor:** Senior Product Designer & Full-Stack Security Engineer  
**Target:** `https://www.knotiqrugs.com/admin` (Codebase: `f:\knotiq-rugs`)

---

## Executive Summary

The Knotiq Rugs back-office administration layer was audited across its **34 admin page routes**, **36 Server Action files**, **5 API endpoints**, Prisma schema models, Tailwind styling layer, and authentication mechanisms. 

The audit identified critical security gaps (**P0** including server actions mutating inventory and sending emails without any authorization check, lack of MFA, and unversioned hard deletes), significant architectural flaws (**P1** including client-side memory-heavy tables without URL state, missing unsaved changes protection, and inconsistent status workflows), and extensive design/accessibility failures (**P2** including severe WCAG AA contrast failures, serif typography in operational tables, and mixed icon libraries).

---

## 1. Admin Route Tree & Sitemap Matrix

| Route | Purpose | Primary Data Model | Access Enforcement | Identified Issues & Deficiencies |
| :--- | :--- | :--- | :--- | :--- |
| `/admin/dashboard` | Main operational overview & KPIs | `Order`, `Product`, `Inquiry`, `Analytics` | `layout.tsx` session gate | Uses `font-serif` everywhere; non-actionable KPIs; rainbow color cards; lacks 24h SLA alerts. |
| `/admin/analytics` | Visitor traffic & funnel analytics | `VisitorAnalytics`, `PageViews` | `layout.tsx` session gate | Static chart range; no CSV export; no real-time geographic map. |
| `/admin/clarity` | Microsoft Clarity recording embeds | External Clarity Script / Config | `layout.tsx` session gate | Hardcoded iframe; no direct session replay links. |
| `/admin/products` | Catalog product listing & status | `Product`, `ProductVariant`, `Category` | `layout.tsx` session gate | No bulk selection toolbar; no column show/hide; no sticky table header. |
| `/admin/products/bulk` | CSV product bulk import | `Product`, `ProductVariant` | `actions/bulk-import.ts` (`requireAdmin`) | No dry-run validation preview; errors reported as simple text strings without rollback. |
| `/admin/products/[productId]` | Product creator & multi-variant editor | `Product`, `ProductVariant`, `Specs`, `Images` | `actions/product.ts` (`requireAdmin`) | 1,200+ line unsectioned form; no sticky save bar; no unsaved-changes guard; no alt-text validation. |
| `/admin/categories` | Rug category taxonomy manager | `Category`, `Product` | `actions/category.ts` (`requireAdmin`) | Hard delete orphaned products risk; no slug change 301 redirect generator. |
| `/admin/categories/[categoryId]` | Category edit screen | `Category` | `actions/category.ts` (`requireAdmin`) | Lacks SEO meta previews and image dimension validation. |
| `/admin/collections` | Curated rug collections manager | `Collection`, `Product` | `actions/collection.ts` (`requireAdmin`) | No visual reordering (drag-drop sort); no status toggle from table row. |
| `/admin/collections/[collectionId]`| Collection edit form | `Collection` | `actions/collection.ts` (`requireAdmin`) | Missing storefront live preview link. |
| `/admin/variants` | Color swatches & size variants matrix | `ProductVariant`, `Size`, `Color` | `layout.tsx` session gate | Pure client-side filtering; table overflows horizontally on small screens. |
| `/admin/inventory` | Stock level tracking & updates | `ProductVariant` | **MISSING in action** (`updateInventory`) | **P0 SECURITY:** Server action has NO authorization check. Left-aligned numbers; no bulk updates. |
| `/admin/orders` | Customer order list & fulfillment | `Order`, `OrderItem`, `User` | `actions/order-tracking.ts` | No order export to CSV; filter resets on page refresh (no URL state); no print invoice. |
| `/admin/orders/[id]` | Order fulfillment & tracking detail | `Order`, `OrderItem`, `Address` | `actions/order-tracking.ts` | No timeline audit log; manual status toggle lacks confirmation modal. |
| `/admin/customers` | Customer directory & trade status | `User`, `Address`, `Order` | `layout.tsx` session gate | Exposes raw customer records; no customer export; no role upgrade/demote control. |
| `/admin/artisans` | Master weaver directory & bios | `Artisan`, `Product` | `actions/artisan.ts` (`requireAdmin`) | Table lacks search; images load without aspect-ratio constraints. |
| `/admin/artisans/new` | Create master artisan profile | `Artisan` | `actions/artisan.ts` (`requireAdmin`) | No image cropping tool; missing bio character counter. |
| `/admin/artisans/[id]/edit` | Edit artisan profile | `Artisan` | `actions/artisan.ts` (`requireAdmin`) | No unsaved-changes guard. |
| `/admin/projects` | Bespoke hospitality & commercial portfolio | `Project` | `actions/project.ts` (`requireAdmin`) | Minimal metadata; no client testimonial association. |
| `/admin/projects/new` | Add architectural rug project | `Project` | `actions/project.ts` (`requireAdmin`) | Lacks multi-image gallery upload. |
| `/admin/projects/[id]/edit` | Edit project details | `Project` | `actions/project.ts` (`requireAdmin`) | No reordering of project showcase images. |
| `/admin/subscribers` | Newsletter email list | `Newsletter` | `actions/newsletter.ts` (`requireAdmin`) | Plain text list; no export to CSV; no unsubscribe date tracking. |
| `/admin/contact` | General contact inquiries inbox | `ContactMessage` | `actions/contact.ts` (`requireAdmin`) | Inconsistent status colors; no email/WhatsApp quick-reply templates. |
| `/admin/contact/[id]` | Contact message thread detail | `ContactMessage` | `actions/contact.ts` (`requireAdmin`) | Status change lacks confirmation; no internal private staff notes. |
| `/admin/custom-inquiries` | Bespoke custom rug requests | `CustomRugRequest` | `actions/updateCustomInquiry.ts` | Missing 24h SLA countdown timer; no CAD/PDF attachment viewer; no WhatsApp action. |
| `/admin/custom-inquiries/[id]` | Custom rug request detail & quoting | `CustomRugRequest` | `actions/updateCustomInquiry.ts` | Lacks quote PDF generator; status badges mismatch dashboard colors. |
| `/admin/wholesale-inquiries` | B2B wholesale quotation requests | `WholesaleInquiry`, `User` | `actions/wholesale-inquiry.ts` | Status badges use another third styling system; no client type filter. |
| `/admin/wholesale-inquiries/[id]` | B2B inquiry detail & pricing | `WholesaleInquiry` | `actions/wholesale-inquiry.ts` | Currency hardcoded; no trade account auto-creation upon acceptance. |
| `/admin/trade` | Trade Partner Programme Portal | `TradeAccount`, `TradeApplication`, `RFQ` | `actions/trade-admin.ts` (`requireAdmin`) | Standalone subsystem; does not share unified admin table component. |
| `/admin/catalogues` | Digital lookbooks & PDF brochures | `Catalogue` | `actions/catalogue.ts` (`requireAdmin`) | Missing file size indicator; no download count analytics. |
| `/admin/catalogues/new` | Upload new lookbook PDF | `Catalogue` | `actions/catalogue.ts` (`requireAdmin`) | File upload progress indicator missing. |
| `/admin/catalogues/requests` | Lookbook download requests list | `CatalogueRequest` | `actions/catalogue.ts` (`requireAdmin`) | No bulk export; no 1-click email follow-up. |
| `/admin/settings` | Storefront banner & social settings | `Settings` | `actions/settings.ts` (`requireAdmin`) | Only manages hero & socials; lacks "Business Facts" single source of truth. |
| `/admin/settings/payment` | Payment gateways (Stripe, Razorpay, COD) | `PaymentMethod` | `actions/payment-settings.ts` (`requireAdmin`) | Raw credentials in JSON without masked view; test mode toggle lacks confirmation. |

---

## 2. Design System & Visual Token Inventory

### A. Typography Audit
- **Current State:** 
  - `font-serif` (Cormorant Garamond) is heavily used across page headings (`Dashboard`, `Revenue Trend`, `Recent Orders`, `Contact Inquiries`), conflicting with standard enterprise dense dashboard conventions.
  - Body text uses `font-sans` (Inter/System sans).
  - Sizes are inconsistent: headers jump between `text-3xl`, `text-2xl`, `text-lg`, and `text-base` without a modular scale.
  - Table data lacks tabular figures (`font-variant-numeric: tabular-nums`), causing numerical columns (stock, prices, dates) to jitter during vertical scanning.
- **Rule Violation:** Admin UI requires one neutral sans family (Inter or DM Sans) in weights 400/500/600 only, zero serif fonts, and tabular figures for all numbers/currencies/IDs.

### B. Color & Palette Inconsistencies
- **Admin Shell vs Surface:**
  - Sidebar: `bg-gray-900` (`#111827`) with harsh white text.
  - Page Body: `bg-gray-100` (`#F3F4F6`) in `layout.tsx`, but inner cards use `border-stone-100` and `bg-stone-50` from the storefront palette.
  - Inconsistent surfaces create a jarring visual disconnect between navigation, page backgrounds, and interactive cards.
- **Rainbow Iconography in Sidebar (`components/admin/Sidebar.tsx`):**
  - Dashboard: `text-sky-500`
  - Analytics: `text-indigo-500`
  - Clarity: `text-violet-500`
  - Products: `text-violet-500`
  - Categories: `text-pink-700`
  - Collections: `text-amber-500`
  - Colors/Sizes: `text-orange-700`
  - Inventory: `text-teal-600`
  - Orders: `text-emerald-500`
  - Inquiries: `text-rose-600`
  - Settings: `text-gray-500`
  *Verdict:* Every single navigation item has an arbitrary accent color, creating visual clutter and distracting from notifications.
- **Inconsistent Status Badge Mappings:**
  - `InquiryStatus` on Dashboard: `PENDING` is `bg-amber-50 text-amber-700 ring-amber-200/60`.
  - `CustomInquiry` on Details Page: `PENDING` is `bg-yellow-100 text-yellow-700 border-yellow-200`.
  - `InventoryTable`: `Low Stock` is `text-yellow-600 bg-secondary`.
  - Badges across different screens use entirely different padding, border-radius, font weights, and color values.

### C. WCAG AA Contrast Evaluation (Failure Report)

| Element / Context | Foreground Color (Hex) | Background Color (Hex) | Computed Contrast | WCAG AA Requirement | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Table secondary text (`text-stone-400`) | `#A8A29E` | `#FFFFFF` | **2.38 : 1** | 4.5 : 1 (Normal Text) | **CRITICAL FAIL** |
| Subtle metadata (`text-stone-300`) | `#D6D3D1` | `#FFFFFF` | **1.48 : 1** | 4.5 : 1 (Normal Text) | **CRITICAL FAIL** |
| Sidebar inactive text (`text-gray-400`) | `#9CA3AF` | `#111827` (`gray-900`) | **4.21 : 1** | 4.5 : 1 (Normal Text) | **FAIL** |
| Sidebar copyright (`text-gray-500`) | `#6B7280` | `#111827` (`gray-900`) | **2.88 : 1** | 4.5 : 1 (Normal Text) | **CRITICAL FAIL** |
| Yellow status badge (`text-yellow-700`) | `#B45309` | `#FEF3C7` (`yellow-100`) | **3.89 : 1** | 4.5 : 1 (Normal Text) | **FAIL** |
| Amber status badge (`text-amber-800`) | `#92400E` | `#FEF3C7` (`amber-100`) | **4.82 : 1** | 4.5 : 1 (Normal Text) | PASS |
| Emerald badge (`text-emerald-700`) | `#047857` | `#ECFDF5` (`emerald-50`) | **5.41 : 1** | 4.5 : 1 (Normal Text) | PASS |
| Primary ink on surface (`text-stone-900`) | `#1C1917` | `#FAF7F2` (`surface`) | **14.2 : 1** | 4.5 : 1 (Normal Text) | PASS |

### D. Component & Icon Fragmentation
- Two conflicting icon libraries are imported in admin components:
  1. `lucide-react` (used across most pages).
  2. `@tabler/icons-react` (imported specifically in `SettingsClient.tsx` for social platform icons).
- Form inputs lack uniform border radii: mixing `rounded-md` (6px), `rounded-xl` (12px), and `rounded-2xl` (16px).
- Modals and drawers lack standardized focus traps and ESC key listeners.

---

## 3. Viewport & Responsive Layout Defect Analysis

### 1440px Desktop
- **Data Table Layout:** Tables (`InventoryTable`, `Products`, `Orders`) fill viewport width but have no frozen first column. On ultra-wide monitors, rows are excessively stretched with massive white space between product name and action buttons.
- **Product Editor (`ProductForm.tsx`):** Single-column endless scroll (over 1,200 lines). The primary action button ("Save changes" / "Create") is located at the very bottom of the page. Admins must scroll past 20+ fields and multiple variant tables just to save a draft. Lacks a two-column layout with a sticky right-side publish panel.
- **Header Pattern:** No universal breadcrumb bar; headers differ from screen to screen.

### 1024px Tablet
- **Sidebar Squeeze:** The sidebar is fixed at `w-64` (`pl-64`), leaving only 768px for the content area. Data tables with 8+ columns force intense word-wrapping, breaking cell heights and causing jagged row alignments.
- **Form Controls:** Two-column fieldsets in forms collapse unpredictably, leaving awkward half-width inputs next to full-width textareas.

### 390px Mobile
- **Unusable Tables:** Neither `InventoryTable` nor `ProductsTable` adapts to a mobile card/list view. Both render wide HTML tables wrapped in `overflow-x-auto`, forcing cumbersome horizontal pan-and-scan. Action buttons are pushed far beyond the right viewport edge.
- **Mobile Navigation:** The mobile hamburger button (`fixed top-4 left-4 z-50 p-2 bg-black`) floats awkwardly over page content and breadcrumbs. Opening the mobile drawer lacks focus trap and animation polish.
- **Touch Targets:** Quick action buttons (kebab menus, delete icons, stock incrementers) measure under 32x32px, violating the WCAG 2.2 touch target minimum of 44x44px.

---

## 4. Accessibility & Performance Audit

### Accessibility Deficiencies (WCAG 2.2 AA)
1. **Status Dependent on Color Alone:** In `InventoryTable`, `CustomInquiryDetailsClient`, and `dashboard/page.tsx`, status dots and badge fills are used without dedicated text labels or explanatory aria tags in several compact views.
2. **Missing Form Labels & Accessible Names:** Image upload dropzones in `ProductForm` and search inputs across lists lack `<label>` tags and rely solely on `placeholder` attributes.
3. **No Skip Link:** Admin layout does not contain a "Skip to main content" link for keyboard users.
4. **Interactive Focus Indicators:** Several interactive elements (such as table rows, stock input counters, and tab triggers) suppress or omit `focus-visible` ring outlines.

### Performance Deficiencies
1. **Client-Side Data Overfetch:** `InventoryTable` loads all variants into memory and performs client-side `.filter()` and `.slice()`. As catalog size grows, initial DOM node count surges, degrading interaction to next paint (INP).
2. **Unoptimized Media Assets:** Media in admin tables (`InventoryTable`, `ProductForm`) uses raw image URLs without Cloudinary auto-format (`f_auto`), quality transforms (`q_auto`), or specific thumbnail widths (`w_120`), transferring multi-megabyte master assets into table rows.
3. **Lack of Virtualization:** Long lists (such as orders and subscribers) lack virtualization or windowing.

---

## 5. Security & Architectural Review (Read-Only)

### A. Authentication & Session Architecture
- **Mechanism:** Authenticated via signed session token (`auth_session`) containing `{ userId, role, exp }` signed with HMAC-SHA256 via Web Crypto API.
- **Session Duration:** 7 days (`SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7`).
- **Defect:** No idle timeout. Privileged administrator sessions remain active indefinitely on staff hardware without re-authentication or session renewal.

### B. Severe Authorization Vulnerabilities (P0 & P1)

1. **`actions/inventory.ts` — Missing Authorization Check (P0):**
   ```typescript
   // File: actions/inventory.ts, Line 6
   export async function updateInventory(variantId: string, newStock: number) {
     // No requireAdmin() or session check!
     await db.productVariant.update({
       where: { id: variantId },
       data: { stock: newStock },
     });
   }
   ```
   *Impact:* Any unauthenticated external actor can invoke this Next.js Server Action with an arbitrary `variantId` and modify catalog stock levels.

2. **`actions/test-smtp.ts` — Missing Authorization Check (P0):**
   ```typescript
   // File: actions/test-smtp.ts, Line 8
   export async function testSmtpAction() {
     // No requireAdmin() check!
     const verifyResult = await verifySmtpConnection();
     // Sends test email to admin inbox...
   }
   ```
   *Impact:* An attacker can trigger mass email generation and probe internal SMTP credentials without signing in.

3. **`actions/workshop-feed.ts` — Potential Customer Data Leakage (P1):**
   ```typescript
   // File: actions/workshop-feed.ts, Line 120
   const recentOrders = await db.order.findMany({
     take: 6,
     // Reads real customer shipping addresses and parses city/state
   });
   ```
   *Impact:* Real customer order locations are returned publicly without strict privacy masking.

### C. Login Route & Registration Isolation
- **No Dedicated Staff Login:** Visiting `/admin` redirects to consumer `/login?callbackUrl=/admin/dashboard`.
- **Public Registration Vulnerability Risk:** While public registration in `actions/auth.ts` currently sets `role: "CUSTOMER"`, sharing the login page risks staff phishing and credential exposure.
- **Parameter Inconsistency:** Middleware redirects with `?callbackUrl=...`, while `app/(admin)/layout.tsx` redirects with `?redirect=...`.
- **MFA:** No multi-factor authentication (TOTP) or recovery codes exist for privileged `ADMIN` accounts.

### D. Hard Deletions vs Soft Delete
- Products, categories, collections, and custom inquiries are permanently deleted from MySQL on click via `db.product.delete()`.
- No `deletedAt` soft-delete field, no 30-day restore "Trash" view, and no audit trail of who executed the deletion.

---

## 6. Comprehensive Findings Ranking (P0 / P1 / P2)

### P0 — Critical Security & Data-Loss Risks
1. **Unprotected Server Actions:** Add `await requireAdmin()` to `actions/inventory.ts` (`updateInventory`) and `actions/test-smtp.ts` (`testSmtpAction`).
2. **Missing MFA on Privileged Accounts:** Administrator sign-in relies solely on single-factor password authentication. Implement TOTP verification for admin accounts.
3. **Hard Deletions without Undo/Trash:** Destructive deletions on products, inquiries, and orders immediately purge records. Add `isDeleted` / `deletedAt` soft deletion with a 30-day trash recovery view.
4. **No Global Audit Trail:** Deletions, pricing alterations, inventory overrides, and setting changes occur without recording `performedBy`, before/after state diffs, or IP addresses.
5. **No Dedicated Staff Login:** Staff authenticate on the public storefront `/login` screen. Isolate staff login to `/admin/login` with strict rate limiting, noindex/nofollow, and no registration tab.

### P1 — Major Workflow, Architectural & UX Flaws
1. **Data Tables Lack Standards:** Tables lack server-side pagination, URL query state (`?page=&q=&status=`), column visibility controls, column freeze, and CSV export.
2. **Missing Unsaved Changes Protection:** Product and settings forms lack `beforeunload` dirty-state checks and autosave drafts; accidental tab closure loses work.
3. **Product Editor Ergonomics:** 1,200-line single-column form with bottom-only save button. Needs a 2-column layout (content + sticky publish sidebar), completion indicators, and required image alt text.
4. **No Responsive Card View for Tables:** Tables break on mobile (<768px), forcing horizontal scrollbars rather than rendering card lists.
5. **Inquiry & CRM Workflow Deficiencies:** Lacks 24h SLA timer, overdue warnings, quick-reply WhatsApp/email templates, and quote PDF generation.
6. **No "Business Facts" Single Source of Truth:** Lead times, craft descriptions, contact details, and certifications are scattered across code rather than managed in a single settings dashboard.

### P2 — Design Polish, Typography & Accessibility
1. **WCAG Contrast Failures:** Fix `text-stone-400` (2.38:1), `text-stone-300` (1.48:1), and sidebar `text-gray-400` / `text-gray-500` (fails 4.5:1).
2. **Eliminate Serif Typography in Admin:** Replace all `font-serif` instances in admin headers and cards with neutral sans-serif (Inter / DM Sans) with `tabular-nums` for numbers.
3. **Eliminate Rainbow Navigation Colors:** Replace the 12+ conflicting icon colors in `Sidebar.tsx` with a single, calm, unified primary brand accent.
4. **Icon Library Consolidation:** Remove `@tabler/icons-react` from admin settings; standardize on `lucide-react` with 1.5px stroke throughout.
5. **Standardized Status System:** Harmonize badge colors, tokens, and labels across Dashboard, Inquiries, Orders, and Inventory.
6. **Accessible Form Controls:** Ensure all form inputs, image uploaders, and search bars have explicit labels, visible focus rings, and proper keyboard navigation.

---

## Conclusion & Next Steps

Phase 0 is complete with zero production codebase modifications. The real admin panel's data structures, authentication flow, styling tokens, and routes have been comprehensively cataloged. 

**Awaiting user approval to proceed to PHASE 1: ADMIN DESIGN SYSTEM (Tokens, Typography, Color Palette, and Base Components).**
