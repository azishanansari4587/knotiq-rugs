# 01 — Project Overview

## 1. What Knotiq Rugs is

Knotiq Rugs is a multi-domain rug commerce and trade platform. Codebase ka intent sirf product showcase website nahi hai. Isme consumer storefront, custom rug inquiry, B2B/trade buyer portal, admin operations, quotation workflow, payments, content/SEO, newsletter, referrals aur visual rug/room experiences ke building blocks hain.

High-level business system:

```mermaid
flowchart TB
  Buyer[Retail customer] --> Store[Storefront]
  Designer[Interior designer / trade buyer] --> Trade[Trade portal]
  Project[Hospitality / project buyer] --> RFQ[RFQ and quotation]
  Store --> Core[Next.js application]
  Trade --> Core
  RFQ --> Core
  Core --> Admin[Admin control panel]
  Core --> DB[(MySQL via Prisma)]
  Core --> Services[Payments / email / media / AI]
  Admin --> CRM[Leads and customer operations]
  Admin --> Ops[Orders / quotes / content / reporting]
```

## 2. User types and roles

Observed application concepts include:
- Retail customer and registered user.
- Trade applicant, approved trade account and trade members.
- Trade member roles include buyer, finance and viewer concepts in application logic.
- Admin/owner staff using protected admin pages and server actions.
- Artisan and project records used to represent craft and completed work.

Exact authorization must be verified at each server action/API boundary; a hidden admin menu is not an authorization mechanism.

## 3. Main capability map

| Domain | What it does | Key code areas |
|---|---|---|
| Storefront | Homepage, product/category/collection browsing, product detail | `app/[locale]/(shop)/` |
| Customer account | Registration/login, profile, addresses, orders | `actions/auth.ts`, `actions/profile.ts`, `lib/auth-session.ts` |
| Cart and checkout | Cart pricing, coupons, stock reservation, order/payment initiation | `actions/checkout.ts`, `lib/checkout/` |
| Custom rugs | Custom inquiry, customization and preview flows | `app/api/rug/`, `app/api/room-preview/` |
| Trade portal | Applications, verification, RFQs, quotes, orders, documents | `app/[locale]/(shop)/trade/`, `actions/trade-*.ts` |
| Admin | Product, order, customer, lead, quotation, content and analytics management | `app/(admin)/admin/` |
| CRM | Lead pipeline, notes, activity, follow-up concepts | `actions/leads.ts`, admin lead components |
| Quotations | Quote composition, revision, buyer view and PDF | `actions/admin-quotations.ts`, `lib/quotations/` |
| Content and SEO | Blog, metadata, sitemap, feeds, structured data | `lib/seo.ts`, blog/admin modules |
| Newsletter | Subscribers, campaigns, automation, events, unsubscribe | `app/api/newsletter/`, newsletter actions |
| Referral | Referral codes, attribution, commission and payout records | referral actions/models |
| AI and visual tools | Chat assistants, rug analysis, room preview/customization | `app/api/chat/`, `components/ChatWidget.tsx` |

## 4. Storefront journey

1. Visitor lands on localized homepage.
2. Browses rugs by category, collection or product page.
3. Selects size/shape/color variant or customization where available.
4. Adds item to cart; server recalculates authoritative prices.
5. Checkout validates stock, discount, tax/shipping and buyer details.
6. Order is created and payment provider is initialized.
7. Signed webhook confirms provider event and updates order/payment state.
8. Customer receives order communication and can review order/invoice/tracking surfaces where configured.

## 5. Trade / B2B journey

1. Buyer applies for trade access and provides business information/documents.
2. Email verification and admin review/approval take place.
3. Trade account/member access and applicable tier pricing become available.
4. Buyer submits RFQ or sample request.
5. Sales/admin prepares quotation and revisions.
6. Buyer reviews/accepts proposal through secure/public token flow as implemented.
7. Trade order, milestone, invoice, payment and shipment records support fulfilment.

Exact state transitions should be confirmed in the corresponding action and enum definitions before changing workflow behavior.

## 6. Admin control plane

Admin routes cover dashboard, products, categories, collections, variants, inventory, orders, customers, leads, quotations, wholesale/custom inquiries, trade accounts, artisans, projects, blog, marketing, newsletter, referrals, room previews, reports, analytics and settings.

The admin is intended to centralize commercial operations. The presence of a page or database model alone does not establish that every workflow is production-ready.

## 7. What this project is not yet proven to be

Repository evidence alone cannot confirm:
- Production payment accounts are activated and webhooks point to the live domain.
- Email domain authentication/deliverability is correct.
- All cron endpoints are scheduled in production.
- Shipping carrier labels, live rates and customs integrations are operational.
- AI answers use fully authoritative live catalog data in every chat interface.
- A complete manufacturing execution system (loom allocation, material consumption, QC and dispatch) exists end-to-end.
- Current production build, full browser QA and security tests pass on this exact main commit.

## 8. Business-specific recommended direction

Knotiq Rugs is a manufacturer/exporter as well as a digital seller. The platform should progressively connect:
- Sales OS: lead → follow-up → sample → quote → order.
- Trade OS: verified buyer → tier pricing → RFQ → quotation → project order.
- Manufacturing OS: work order → material/loom/artisan allocation → stages → QC → packing → dispatch.
- Commerce OS: product → cart → payment → order → shipment → support.
- Management OS: margin, receivables, capacity, artisan productivity and country-wise sales.

Manufacturing OS is a roadmap proposal until the workflow is validated against all existing code and actual workshop processes.
