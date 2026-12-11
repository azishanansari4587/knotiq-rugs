# 06 — Business Workflows

## 1. Retail commerce

```mermaid
flowchart TD
  Browse[Browse products] --> Select[Select size / variant / customization]
  Select --> Cart[Cart]
  Cart --> Validate[Server reprice + stock + coupon]
  Validate --> Checkout[Address + tax + shipping]
  Checkout --> Order[Create order + reserve stock]
  Order --> Pay[Initialize payment]
  Pay --> Hook[Signed provider webhook]
  Hook --> Paid[Payment reconciled]
  Paid --> Fulfil[Pack / dispatch / tracking]
  Fulfil --> Support[After-sales support]
```

Control points:
- Product/variant active and purchasable.
- Quantity and stock availability.
- Server-side price and currency conversion.
- Coupon validity, limits and eligibility.
- Shipping zone, rate and tax calculation.
- Order creation and stock reservation transaction.
- Payment confirmation only through trusted provider callback.
- Fulfilment and tracking updates must be auditable.

## 2. Custom rug enquiry

1. Buyer shares dimensions, construction, material, color, design reference, quantity and destination.
2. System records custom inquiry/request.
3. Sales/production reviews feasibility and missing specifications.
4. Sample/CAD/dye approval requirements are agreed.
5. Quotation records price, lead time, Incoterm, freight/tax assumptions and validity.
6. Approval triggers order/work order creation.
7. Production and quality milestones are updated.
8. Packing, dispatch and tracking are recorded.

Recommendation: enforce a structured specification checklist rather than relying only on free-text notes.

## 3. Trade buyer onboarding

1. Apply for trade account.
2. Verify email and business identity.
3. Admin reviews application and documents.
4. Approve/reject/request more information.
5. Assign buyer/member roles and pricing tier.
6. Invite additional team members if allowed.
7. Require MFA for privileged trade access where configured.
8. Record agreement acceptance and audit events.

## 4. RFQ and quotation lifecycle

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Sent
  Sent --> Viewed
  Viewed --> Accepted
  Viewed --> ChangeRequested
  ChangeRequested --> Revised
  Revised --> Sent
  Sent --> Rejected
  Sent --> Expired
  Accepted --> ConvertedToOrder
```

Actual enum transitions may differ. Keep quote revisions immutable enough to reproduce what buyer accepted. Snapshot:
- Buyer/company/contact and billing/shipping addresses.
- Rug specs, dimensions, construction, material and color.
- Quantity, unit, unit price, line discount and total.
- Currency, FX snapshot, tax mode and Incoterm.
- Freight, packing, insurance and lead-time terms.
- Quote expiry, payment terms and approval evidence.

## 5. Sample workflow

Recommended sample process:
- Request received → sample spec reviewed → sample fee/credit terms quoted → sample production/pick → QC → dispatch → delivery confirmation → buyer feedback → bulk RFQ/quote.
- Record sample SKU/design, physical dimensions, color batch, construction, dispatch courier and tracking.
- Connect sample to originating lead/account and future quote.

## 6. CRM lead management

Lead source examples: website, trade application, referral, showroom visit, event, social, email and direct outreach.

Recommended pipeline:
`New → Contacted → Qualified → Sample/Meeting → Quoted → Negotiation → Won/Lost`

Every lead should have:
- Owner, company, buyer type, country and source.
- Need, product category/construction, size/quantity and target date.
- Next action and due date.
- Activity log, notes and attachments.
- Quote/sample/order links.
- Lost reason and reactivation date.

Existing lead actions/components include pipeline, notes and activity concepts. Verify exact states and SLA logic in code. Historical implementation notes mention 12-hour warning and 24-hour breach thresholds; confirm they remain current before operational use.

## 7. Production and manufacturing workflow — recommended target

Current schema includes products, variants, artisans, projects, orders, samples and shipments. A complete production execution lifecycle was not established solely from the schema inventory. Treat the following as a proposed manufacturing module, not an existing feature claim.

```mermaid
flowchart TD
  Confirmed[Confirmed order / approved quote] --> WO[Production work order]
  WO --> Plan[Material + capacity planning]
  Plan --> Assign[Artisan / loom / line assignment]
  Assign --> Make[Weaving / tufting / finishing stages]
  Make --> QC[Quality inspection]
  QC -->|Pass| Pack[Packing]
  QC -->|Fail| Rework[Rework + reason]
  Rework --> Make
  Pack --> Dispatch[Dispatch + documents]
  Dispatch --> Tracking[Tracking + delivery]
```

Minimum production records:
- Work order and linked sales order/quote.
- Rug specification and approved design revision.
- Planned vs actual dimensions, area and quantity.
- Yarn/material lot, dye lot and consumption.
- Artisan/team, loom/workstation and planned dates.
- Stage timestamps, wastage, rework and reason codes.
- QC checklist, defect photos and approval.
- Packing dimensions/weight, package count and dispatch docs.
- Actual cost and gross margin.

## 8. Newsletter and lifecycle marketing

- Capture consent and consent text version.
- Double opt-in where required.
- Segment by buyer type, locale, country, interest and engagement.
- Campaign → queue → send → provider events.
- Suppress unsubscribe, complaint and hard bounce.
- Automation candidates: welcome, post-purchase, trade nurture, re-engagement and blog digest.
- Respect applicable privacy/marketing laws and retention policy.

## 9. Referral and commission

- Referral link/code click.
- Attribute qualifying lead/order under defined rules.
- Calculate commission in a ledger (immutable entries).
- Apply cancellation/refund clawback rules.
- Approve payout and record transfer reference.
- Reconcile unpaid, approved, paid and reversed balances.

## 10. Operational dashboards

Recommended KPIs:
- Leads by source, country, pipeline stage and owner.
- Lead response time, quote turnaround and win rate.
- Sample-to-quote and quote-to-order conversion.
- Sales by construction, buyer segment and destination.
- Gross margin by order and product.
- On-time production/dispatch and defect/rework rate.
- Stock value, stock ageing and reservation expiry.
- Trade receivables, overdue invoices and milestone collection.
- Capacity utilization and artisan productivity.

Do not label estimates as actuals. Every dashboard KPI needs a written formula, time zone and source-of-truth field.
