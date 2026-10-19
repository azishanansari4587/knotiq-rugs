# Knotiq Rugs — B2B Trade Program QA & Handover Report

## 1. Overview
The **B2B Trade Program** is an end-to-end portal and application flow tailored for interior designers, architects, retail stockists, hospitality specifiers, and procurement specialists. 

The implementation strictly respects:
- **Zero Hallucinated Facts**: Commercial numbers (discount brackets, MOQs, tier labels) are strictly read from centralized configuration ([lib/tradeConfig.ts](file:///f:/knotiq-rugs/lib/tradeConfig.ts)) with explicit `TODO: OWNER INPUT` placeholders.
- **Server-Side Price Gating**: Trade pricing and catalog discounts are never emitted to non-approved users in HTML, JSON-LD, React server components, or API endpoints.

---

## 2. Route Architecture & Gating Matrix

| Route | Access Level | Unauthenticated / Non-Approved Behavior | Status / Purpose |
| :--- | :--- | :--- | :--- |
| `/trade` | **Public** | Accessible by all. Crawlable (`index, follow`). JSON-LD schemas embedded. | 9-section high-converting landing page |
| `/trade/apply` | **Public** | Accessible by all. SessionStorage draft recovery. | 4-step wizard with Zod validation & honeypot |
| `/trade/portal` | **Gated** | Redirects to `/login?callbackUrl=...` (or `/trade/portal/pending` if in review). | Resolves root portal path to dashboard |
| `/trade/portal/pending` | **Private (Pending/Logged In)** | Redirects anonymous users to `/login`. | In-review status card + direct concierge link |
| `/trade/portal/dashboard` | **Private (Approved Only)** | `requireTradeApproved()` redirects unapproved to `/trade/portal/pending` or `/login`. | Partner KPI summary, account manager card |
| `/trade/portal/catalog` | **Private (Approved Only)** | Strict server-side discount calculation. Zero leaked margins. | Trade catalog grid with search, craft filter & RFQ add |
| `/trade/portal/rfq` | **Private (Approved Only)** | Strict auth required to view or dispatch RFQs. | Active RFQ quote basket builder & submission |
| `/trade/portal/samples` | **Private (Approved Only)** | Strict auth required. | Curated swatch dispatch form & shipping selector |
| `/trade/portal/downloads` | **Private (Approved Only)** | Strict auth required. | High-res tear sheets & wholesale line sheets |
| `/trade/portal/history` | **Private (Approved Only)** | Strict auth required. Scoped to partner's account ID. | Past RFQs and sample tracking |
| `/trade/portal/profile` | **Private (Approved Only)** | Strict auth required. | Company credentials, tax ID & custom terms |
| `/admin/trade` | **Admin Only** | Strict `requireAdmin()` check. Redirects non-admins. | Application review modal, approval with discount %, rejection note & CSV export |

---

## 3. Verified End-to-End Test Matrix

| Test Case | Method | Expected Output | Verification Status |
| :--- | :--- | :--- | :--- |
| **Public Landing Page** | HTTP GET `/trade` | HTTP 200 OK | ✅ Verified (200 OK) |
| **Application Wizard** | HTTP GET `/trade/apply` | HTTP 200 OK | ✅ Verified (200 OK) |
| **Gated Dashboard Leak Test** | HTTP GET `/trade/portal/dashboard` (anonymous) | HTTP 307 Redirect to `/login` | ✅ Verified (307 Redirect) |
| **Gated Pending Leak Test** | HTTP GET `/trade/portal/pending` (anonymous) | HTTP 307 Redirect to `/login` | ✅ Verified (307 Redirect) |
| **Admin Route Protection** | HTTP GET `/admin/trade` (anonymous) | HTTP 307 Redirect to `/login` | ✅ Verified (307 Redirect) |
| **TypeScript Compilation** | `npx tsc --noEmit` | Exit code 0 (Zero errors) | ✅ Verified (Exit Code 0) |
| **Prisma Schema & Database** | `scripts/migrate-trade.ts` | All trade tables & enums synced | ✅ Verified |
| **Navigation Links** | Header, UserNav, Footer | Links present with B2B badges | ✅ Verified |

---

## 4. Owner Configuration Checklist (`lib/tradeConfig.ts`)

Before going live with commercial promotions, the store owner should review the following placeholders in [lib/tradeConfig.ts](file:///f:/knotiq-rugs/lib/tradeConfig.ts):

1. **`tradeConfig.commercialTerms.wholesale.defaultDiscountPercent`**:
   - Current value: `40` (Placeholder). Adjust to your standard starting discount for wholesale accounts.
2. **`tradeConfig.commercialTerms.retail.defaultDiscountPercent`**:
   - Current value: `25` (Placeholder). Adjust for boutique retail stockists.
3. **`tradeConfig.accountManagers`**:
   - Update Dubai Concierge & Bhadohi Atelier direct phone numbers, email addresses, and names.
4. **Environment Variables**:
   - `TRADE_NOTIFY_EMAIL`: Set in `.env` to receive instantaneous admin alerts when new trade applications or RFQs are submitted (defaults to `siteConfig.contact.email`).
