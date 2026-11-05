# Knotiq Rugs — Quotations & Proformas Module Documentation

## 1. Executive Summary & Architecture

The Quotations module inside the Knotiq Rugs Admin Panel (`/admin/quotations`) provides an enterprise-grade quotation, proforma invoice, and trade proposal management system built specifically for high-end international rug trade desks (comparable to Obeetee, Jaipur Rugs, and The Rug Company).

### High-Level Architecture
```
┌────────────────────────────────────────────────────────────────────────┐
│                          ADMIN CONTROL PLANE                           │
│                                                                        │
│  /admin/quotations          /admin/quotations/new                      │
│  (List, KPIs, CSV)          /admin/quotations/[id]/edit (Composer)     │
│       │                                  │                             │
│       ▼                                  ▼                             │
│  actions/admin-quotations.ts  ◄───  lib/quotations/pricing.ts          │
│       │                       ◄───  lib/quotations/quote-number.ts     │
│       │                       ◄───  lib/quotations/document-html.ts    │
│       │                                                                │
└───────┼──────────────────────────────────┼─────────────────────────────┘
        │                                  │
        ▼                                  ▼
┌───────────────────────┐        ┌───────────────────────────────────────┐
│  PRISMA DATABASE      │        │  PUBLIC BUYER PORTAL (/q/[token])     │
│                       │        │                                       │
│  Quote (Extended)     │        │  - Zero-leak Sanitized View           │
│  QuoteItem            │        │  - Formal Online Acceptance           │
│  QuoteVersion         │        │  - PDF Download (/api/q/[token]/pdf)  │
│  QuoteActivity (Audit)│        │  - WhatsApp & Change Requests         │
└───────────────────────┘        └───────────────────────────────────────┘
```

---

## 2. Unification with Existing Trade Portal (Option A)

The existing `Quote` model was previously restricted to trade accounts (`tradeAccountId` required). We unified the schema:
1. `tradeAccountId` is now optional (`String?`), allowing standalone retail, interior designer, and hospitality buyers to receive formal quotations without needing a pre-approved trade account.
2. All existing trade portal queries in `actions/trade-portal.ts` filter explicitly with `where: { tradeAccountId: account.id }`, guaranteeing 100% backward compatibility and zero regressions for existing trade portal clients.
3. Added snapshot fields on `Quote` (`buyerName`, `buyerCompany`, `buyerEmail`, `buyerPhone`, `buyerCountry`, `buyerTaxId`, `billingAddress`, `shippingAddress`) so historical proposals remain immutable even if user or customer records change.

---

## 3. Deterministic Pricing Engine (`lib/quotations/pricing.ts`)

All commercial calculations adhere to strict integer minor unit arithmetic:
- **Subtotal**: Sum of `(quantity * unitPrice) - lineDiscount` across all items.
- **Order-Level Discount**:
  - `PERCENT`: Calculated as `round((subtotal * discountValue) / 100)`.
  - `FIXED`: Clamped so discount cannot exceed subtotal.
- **Incoterms & Freight**:
  - Standard Incoterm: `DAP` (Delivered at Place). Standard worldwide delivery charge is `0` (Free worldwide shipping).
  - Transit insurance defaults to `0` and renders on documents as **"Quoted on request"** (never made-up).
- **Taxation Modes**:
  - `EXPORT_ZERO_RATED`: 0% IGST under Letter of Undertaking (LUT) for international exports.
  - `NONE`: 0% exempt.
  - `GST_DOMESTIC`: 12% or 18% domestic GST in India.
  - `VAT_DESTINATION`: Destination-specific VAT where configured.
- **Grand Total**: `Subtotal - Discount + Packing + Shipping + Insurance + Tax`.
- **Base INR Equivalence**: Locked at issue time via `round(totalAmount / fxRateToINR)` for accounting books.
- **Commercial Words Generator**: Automated conversion of monetary totals into uppercase legal words in USD, EUR, GBP, AED, and INR (e.g. `FOUR THOUSAND TWO HUNDRED FIFTY UNITED STATES DOLLARS AND ZERO CENTS`).

---

## 4. Sequential Quote Numbering & Revisions (`lib/quotations/quote-number.ts`)

- **Format**: `KQ-{YY}-{0001}` (e.g. `KQ-26-0001`, `KQ-26-0002`).
- **Yearly Reset**: Counter starts from 1 at the beginning of each calendar year.
- **Race-Safe Generation**: Utilizes database transactional aggregation to prevent duplicate numbers under concurrency.
- **Revisions**: Retains the root sequence number and appends `-R2`, `-R3` (e.g. `KQ-26-0042-R2`).

---

## 5. Confirmed Business Facts & Zero Hallucination Policy

Per repository ground rules, all company identity facts are strictly loaded from `lib/company-facts.ts`:
- **Legal & Brand Entity**: `"Knotiq Rugs"` (never "Private Limited").
- **Contact**: `info@knotiqrugs.com` | `+971 544829117`.
- **Workshop**: `Devpurwa, Bhadohi-Mirzapur 231001, UP, India`.
- **Export Registrations**: GSTIN `09BSRPA4868E1ZE` | License `58115`.
- **Standard Terms**: DAP (Buyer pays destination customs duties and local taxes).
- **Unconfirmed Fields (`TODO_CONFIRM`)**: Bank SWIFT/IBAN/Account, IEC, LUT number. When unconfirmed, the renderer displays **"On request"** or leaves them blank—**never displaying fabricated placeholder numbers**.

---

## 6. Public Buyer Portal (`/q/[publicToken]`)

- **128-bit Cryptographic Hex Tokens**: Unguessable token generated via `crypto.randomBytes(16)`.
- **Strict Data Sanitization (`sanitizeForPublicQuoteView`)**: Strips all internal admin notes, profit margins, cost prices, and internal user IDs.
- **Sliding-Window Rate Limiting**: IP-based rate limiting (max 30 requests/minute) protects against brute-force attempts.
- **Audit Acceptance Flow**:
  - Signer captures legal name, email, optional PO number, and explicit terms acceptance checkbox.
  - Hashes client IP (`SHA-256`) and stores browser user-agent.
  - Automatically transitions quote status from `VIEWED` to `ACCEPTED`.
  - Dispatches automated confirmation emails to buyer and admin desk via Hostinger SMTP (`info@knotiqrugs.com`).

---

## 7. Vector Print & PDF Engine (`lib/quotations/document-html.ts`)

Instead of running heavy server-side Chromium/Puppeteer processes (which frequently fail Vercel's 50MB bundle and memory limits), the Quotations module uses an editorial CSS `@page { size: A4 portrait; margin: 12mm; }` vector HTML engine:
- Brand styling: Sand background (`#FAF7F2`), deep navy ink (`#1B2A41`), gold accents (`#A88A4E`), terracotta highlights (`#B5573A`).
- Cormorant Garamond headings + Inter body text.
- Full support for browser vector printing ("Save as PDF") with automatic page break rules (`page-break-inside: avoid`).
- Served via:
  - Admin PDF route: `GET /api/admin/quotations/[id]/pdf` (protected by `requireAdmin`).
  - Public PDF route: `GET /api/q/[token]/pdf` (verified by `publicToken`).

---

## 8. Bespoke Custom Rugs & Buyer Reference Artwork

When quoting bespoke commissioned rugs:
1. **Cloudinary Direct Upload & URL Input**:
   - In `QuotationComposer`, each line item has an image attachment panel with `CldUploadWidget` (`splendid_preset`) and a direct URL input box.
   - Admin can upload client photos, architectural CAD sketches, watercolor drawings, or fabric swatches.
2. **Inquiry Pre-population**:
   - Creating a quotation from a `CustomInquiry` (`/admin/quotations/new?from=custom_inquiry&id=...`) automatically parses `inquiry.inspirationImages` and attaches the buyer's reference image into the custom line item.
3. **Quotation & PDF Presentation**:
   - Line items table renders a 64x64 thumbnail with a `📷 Buyer Reference Attached` badge.
   - A dedicated **"Client Visual Reference & Atelier Loom Calibration"** gallery showcase appears on the vector document, providing large previews of the reference image along with loom calibration notes.
   - Admin detail view (`/admin/quotations/[id]`) and public buyer portal (`/q/[token]`) both display high-resolution visual previews with 1-click full-screen zoom.

---

## 9. Order Conversion Flow

When a quotation is accepted:
1. Admin clicks **"Convert to Order"** in the action menu or detail page.
2. `convertQuotationToOrderAction` creates a confirmed `Order` in the database.
3. Maps line items, shipping/billing address, and locked currency.
4. Links `convertedOrderId` on the `Quote`, transitions status to `ACCEPTED`, and locks the quotation from further edits.
5. Logs activity in `QuoteActivity`.

---

## 10. Verification & Running Tests

Unit tests covering pricing calculation, FX locking, quote numbering, status state machine, token generation, and HTML rendering are located in `tests/quotation.test.ts`.

Run the test suite:
```bash
npm test
```
To run only quotation tests:
```bash
npx tsx --test tests/quotation.test.ts
```

