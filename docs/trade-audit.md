# Knotiq Rugs — B2B Trade Portal Audit & Phase 0 Remediation Report

**Date:** 24 October 2026  
**Scope:** Phase 0 — Core Security, Trust Boundary Enforcement & Stability Fixes  
**Repository:** `azishanansari4587/knotiq-rugs`  
**Test Suite:** `tests/trade-phase0.test.ts` (11/11 Passed)

---

## 1. Executive Summary

Phase 0 targeted critical trust boundary flaws, price tampering vulnerabilities, invented commercial facts, and unhandled access control states identified in the initial code audit. All remedies were implemented strictly within existing models and routes without breaking changes or artificial business data.

Every commercially sensitive figure (trade price, discount multiplier, stock level, document link) is now computed, validated, and gated strictly on the server.

---

## 2. P0 Audit Findings & Remediations (Trust Boundary & Fake Data)

### 2.1 RFQ Price Tampering via Client-Controlled `unitPrice`
- **Vulnerability:** `actions/rfq.ts` trusted `item.unitPrice` submitted directly from the browser, applied the discount multiplier to the client-provided value, and recorded it as the quoted trade price and `totalEstimatedAmount`. A client could manipulate requests to quote luxury rugs at $1.
- **Remediation (`actions/rfq.ts`):**
  - Completely ignored client-supplied `unitPrice`.
  - Implemented server-side verification: each `productId` is queried against active catalogue products in the database. Unverified or archived product IDs are rejected.
  - Variant price is resolved server-side by matching size and color from `ProductVariant`.
  - Server invokes `calculateTradePrice` using the verified variant price and the authenticated trade account terms.
  - Bespoke or unpriced variants remain `unitPrice: null` ("Price on request / to be quoted") and are excluded from estimated totals.
  - Line item quantities are capped at 500 units per line item to prevent volume overflow attacks.
  - Shipping addresses are strictly validated with minimum length requirements (street min 3, city min 2, postal code min 2).

### 2.2 Invented Catalogue Pricing and Stock Fallbacks
- **Violation:** `app/(shop)/trade/portal/catalog/page.tsx` defaulted unpriced products to a fabricated `$1500` fallback price, hard-coded `inStock: true`, and injected synthetic size lists (`8' x 10'`, `9' x 12'`). This violated the brand's core rule: *"Never invent business facts"*.
- **Remediation (`app/(shop)/trade/portal/catalog/page.tsx` & `components/trade/TradeCatalogGrid.tsx`):**
  - Removed the fabricated `$1500` fallback. Unpriced products now correctly render `"Price on request / to be quoted"` with `tradePrice: null`.
  - Removed synthetic size arrays. Sizing dropdowns only render verified sizes from active `ProductVariant` records. If no sizes are configured, the UI states *"Bespoke sizing available upon RFQ"*.
  - Computed real stock by summing variant inventory (`stockCount: sum(v.stock)`).
  - Replaced hard-coded stock pill with authentic fulfillment status (`"Ready to ship (X in stock)"` vs. `"Bespoke production to order"`).

### 2.3 Fabricated Tear Sheet Downloads & Dummy File Sizes
- **Violation:** `app/(shop)/trade/portal/downloads/page.tsx` rendered static dummy lookbooks with fabricated file sizes (`24.5 MB`, `4.2 MB`) and `url: null`. Custom `TradeDocument` database rows were queried but discarded.
- **Remediation (`app/(shop)/trade/portal/downloads/page.tsx`):**
  - Removed all hard-coded mock documents with null URLs and invented file sizes.
  - Gated documents by track on the server: `minTrack: null` OR `minTrack: account.track`.
  - Real database documents from `TradeDocument` are rendered dynamically.
  - If `tradeConfig.catalogueUrl` is configured, it is rendered with clean metadata.
  - Added an authentic empty state when no documents are published for the buyer's track.

---

## 3. P1 Audit Findings & Remediations (Access Control & State Machine)

### 3.1 Dual Sources of Truth & Account Suspension Gaps
- **Defect:** Access gating previously checked `User.tradeStatus` while `TradeAccount.tradeStatus` existed separately. Accounts suspended by administrators continued to access the portal because `requireTradeApproved` only checked for equality with `"APPROVED"`.
- **Remediation (`lib/trade-auth.ts` & `app/(shop)/trade/portal/pending/page.tsx`):**
  - Standardized on `TradeAccount.tradeStatus` as the authoritative source of truth.
  - `requireTradeApproved()` explicitly checks for `SUSPENDED` and `REJECTED` states.
  - Suspended accounts are immediately redirected to `/trade/portal/pending?status=suspended`.
  - Rejected accounts are redirected to `/trade/portal/pending?status=rejected`.
  - Added a dedicated, branded suspension banner on `/trade/portal/pending` instructing buyers to contact concierge to resolve compliance issues.

### 3.2 Missing Admin Lifecycle Actions (Suspend, Reactivate, Revoke)
- **Defect:** Administrators had no actions to suspend, reactivate, or revoke trade accounts.
- **Remediation (`actions/trade-admin.ts` & `lib/mail.ts`):**
  - Added `suspendTradeAccount(tradeAccountId, reason)`: sets `TradeAccount.tradeStatus = "SUSPENDED"`, writes an audit log, and emails the buyer.
  - Added `reactivateTradeAccount(tradeAccountId)`: restores `TradeAccount.tradeStatus = "APPROVED"`, writes an audit log, and emails the buyer.
  - Added `revokeTradeAccount(tradeAccountId, reason)`: marks `TradeAccount.tradeStatus = "REJECTED"`, writes an audit log, and emails the buyer.

### 3.3 Application Approval State Machine & Atomic Transactions
- **Defect:** `approveTradeApplication` and `rejectTradeApplication` had no guard checking whether an application was already approved or rejected. Approvals executed 5 non-transactional database writes, leaving data corrupted if one write failed.
- **Remediation (`actions/trade-admin.ts`):**
  - Enforced strict state validation: only applications in `PENDING` status can be approved or rejected. Double-approval and double-rejection are rejected with descriptive errors.
  - Enforced mandatory administrator discount selection: `discountPercent` must be explicitly passed (0% to 100%). Hardcoded default discounts (`25.0` and `20.0`) were removed.
  - Wrapped user creation, trade account provisioning, application status update, and audit log creation into a single atomic `prisma.$transaction`.

### 3.4 Insecure Number Generation & Missing Rate Limits
- **Defect:** RFQ and Sample numbers were generated using `Math.random().toString(36)` with unique constraints, risking collision failures under concurrency. RFQ and sample submissions had no rate limiting.
- **Remediation (`actions/rfq.ts` & `actions/trade-samples.ts`):**
  - Replaced `Math.random` with cryptographically secure `crypto.randomBytes(3).toString("hex").toUpperCase()`.
  - Implemented 10-attempt collision detection and retry loops with UUID fallback.
  - Integrated shared database-backed rate limiting from `lib/rate-limiter.ts`:
    - RFQ submissions: Max 10 requests per 15 minutes per account.
    - Swatch sample requests: Max 5 requests per 15 minutes per account.

### 3.5 Approval Email Copy Corrections
- **Defect:** Approval emails promised non-existent features (*"live loom reservation tracking"*) and contained typos (*"Material swatch swatch requests"*).
- **Remediation (`lib/mail.ts`):**
  - Corrected wording to only promise delivered features: digital RFQ quote submission, curated material swatch sample requests, and verified trade lookbooks.
  - Replaced confusing login instructions with clear account access guidelines.

---

## 4. P2 Error Handling & Resilience

### 4.1 Swallowed Database Queries
- **Defect:** Trade portal pages used `.catch(() => [])` extensively across 6 queries in `catalog`, `downloads`, `history`, and `dashboard`, hiding database disconnections and showing misleading empty dashboards.
- **Remediation:**
  - Removed all `.catch(() => [])` query swallows across `/trade/portal/*`.
  - Created `app/(shop)/trade/portal/error.tsx` client error boundary with a branded recovery card and retry action.

---

## 5. Automated Verification Test Suite

A dedicated regression test suite (`tests/trade-phase0.test.ts`) was authored and executed using Node.js native test runner and `tsx`.

### Test Results
```
▶ Phase 0 Trade Security & Integrity Guarantees
  ▶ 1. Server-Side Price Gating & Tamper Resistance
    ✔ calculates accurate trade price for approved accounts
    ✔ blocks trade price calculation for SUSPENDED accounts
    ✔ blocks trade price calculation for REJECTED and PENDING accounts
    ✔ blocks trade price calculation when tradeAccount is null
  ✔ 1. Server-Side Price Gating & Tamper Resistance
  ▶ 2. RFQ Submission Hardening
    ✔ rejects submission when unauthenticated or caller is not trade-approved
    ✔ rejects invalid line item quantities (> 500 cap)
    ✔ rejects invalid shipping address (too short)
  ✔ 2. RFQ Submission Hardening
  ▶ 3. Application State Machine & Double-Approve Prevention
    ✔ rejects approval when discountPercent is omitted or invalid
    ✔ rejects rejection when caller is not admin
  ✔ 3. Application State Machine & Double-Approve Prevention
  ▶ 4. Cryptographic Number Generation & Collision Safety
    ✔ generates unique RFQ and Sample numbers with date prefix and 6-hex crypto suffix
  ✔ 4. Cryptographic Number Generation & Collision Safety
  ▶ 5. Shared Database Rate Limiting
    ✔ enforces burst limit on trade actions
  ✔ 5. Shared Database Rate Limiting
✔ Phase 0 Trade Security & Integrity Guarantees
ℹ tests 11
ℹ suites 6
ℹ pass 11
ℹ fail 0
```

---

## 6. Files Modified in Phase 0

1. `actions/rfq.ts` — Server-side variant lookup, client price ignore, quantity capping, address validation, crypto RFQ numbers, rate limiting.
2. `actions/trade-samples.ts` — Crypto sample numbers, shared rate limiting, audit log hardening.
3. `actions/trade-admin.ts` — State machine guards, atomic `prisma.$transaction`, explicit discount requirement, added `suspendTradeAccount`, `reactivateTradeAccount`, `revokeTradeAccount`.
4. `lib/trade-auth.ts` — `TradeAccount.tradeStatus` as single source of truth, rejection of suspended/rejected/pending buyers.
5. `lib/mail.ts` — Fixed typos and fake promises in approval emails; added suspension, reactivation, and revocation transactional email templates.
6. `app/(shop)/trade/portal/catalog/page.tsx` — Removed 1500 fallback, removed fake sizes/stock, computed real variant stock/prices, removed `.catch()`.
7. `components/trade/TradeCatalogGrid.tsx` — Handled nullable tradePrice, rendered "Price on request / to be quoted", displayed real stock and fulfillment status.
8. `app/(shop)/trade/portal/downloads/page.tsx` — Real database documents, `minTrack` gating, removed fake sizes and null links, removed `.catch()`.
9. `app/(shop)/trade/portal/pending/page.tsx` — Added suspended status display and messaging.
10. `app/(shop)/trade/portal/error.tsx` — Created robust error boundary component for trade portal routes.
11. `components/admin/leads/TradeActionModal.tsx` — Enabled discount input up to 100%, removed misleading fixed discount label.
12. `docs/trade-program-qa.md` — Removed 40/25 placeholder confusion.
13. `tests/trade-phase0.test.ts` — 11 automated unit and integration tests.
