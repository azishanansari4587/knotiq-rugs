# 04 — Database Dictionary

## 1. Database facts

- ORM: Prisma.
- Provider: MySQL (`datasource db { provider = "mysql" }`).
- Schema file: `prisma/schema.prisma`.
- Primary identifiers are predominantly UUID strings; several business sequence fields (for example order number) are separate from internal IDs.
- This is a domain-oriented dictionary, not a substitute for the exact Prisma schema. Field-level types/defaults/relations must be checked in schema before migrations.

## 2. Model catalogue

### Identity and customer
| Model | Purpose |
|---|---|
| `User` | Account identity, credentials, role, verification and MFA/session metadata |
| `VerificationToken` | Email/identity verification token |
| `Address` | Customer address records |

### Product catalogue and commerce
| Model | Purpose |
|---|---|
| `Category`, `Collection` | Product taxonomy and curated groupings |
| `Product` | Rug/product master data, price, construction/material/SEO attributes |
| `ProductImage` | Product media and alt text |
| `ProductSpecification` | Product specification key/value rows |
| `ProductVariant` | SKU, size, color, price and stock |
| `Cart`, `CartItem` | Customer cart and line items |
| `Order`, `OrderItem` | Consumer order and immutable purchase-line snapshot |
| `Review`, `Wishlist` | Customer feedback and saved products |
| `RugCustomization` | Product color customization and preview |
| `Banner` | Promotional display content |
| `CustomRugRequest`, `CustomInquiry` | Custom rug requirements and inquiries |
| `WholesaleInquiry`, `ContactInquiry` | Commercial/contact enquiries |
| `Catalogue`, `CatalogueRequest` | Catalogue assets and access requests |
| `Offer`, `Coupon`, `CouponRedemption` | Promotions and redemption controls |
| `ShippingZone`, `ShippingRate`, `TaxRule` | Shipping and tax configuration |
| `StockReservation` | Temporary inventory reservation |

### Orders, payments and finance
| Model | Purpose |
|---|---|
| `OrderPayment` | Payment records associated with consumer orders |
| `OrderRefund` | Refund records |
| `OrderEvent` | Order lifecycle/audit events |
| `WebhookEvent` | Provider event deduplication/audit |
| `PaymentMethod` | Configured payment method data |
| `PaymentPlan`, `PaymentInstallment`, `PaymentPlanEvent` | Staged payment plans and instalment state |

### Trade / B2B
| Model | Purpose |
|---|---|
| `TradeAccount` | Business buyer account |
| `TradeMember` | Account members and role/access |
| `TradeInvite` | Invitation lifecycle |
| `TradeAddress` | Trade-specific addresses |
| `TradeTier`, `TradeTierVolumeBreak` | Pricing tiers and volume breaks |
| `TradeApplication`, `TradeApplicationDocument` | Buyer onboarding and supporting documents |
| `TradeAgreement`, `TradeAgreementAcceptance` | Terms and acceptance evidence |
| `RFQ`, `RFQItem` | Request for quotation and requested lines |
| `Quote`, `QuoteItem`, `QuoteActivity`, `QuoteVersion` | Quotation, lines, activity and revisions |
| `TradeOrder`, `TradeOrderItem` | B2B order and line items |
| `TradeOrderMilestone` | Trade order stage/payment milestone |
| `TradeShipment` | Shipment and tracking details |
| `Invoice`, `Payment` | Trade invoice and payment |
| `TradeHold`, `TradeMemo` | Account/order hold and internal memo |
| `TradeProject`, `TradeProjectItem` | Buyer project and its items |
| `TradeMessage` | Trade communication |
| `SampleRequest` | Sample requests |
| `TradeDocument` | Trade files/documents |
| `TradeAuditLog` | Trade security/business audit |
| `TradeNotification` | Buyer/admin notification |

### Content, marketing and relationship
| Model | Purpose |
|---|---|
| `BlogCategory`, `BlogAuthor`, `BlogTag`, `BlogPostTag`, `BlogPost`, `BlogRevision`, `BlogDistribution` | Editorial publishing and revision/distribution |
| `Subscriber`, `NewsletterConsentLog` | Subscriber and consent history |
| `NewsletterCampaign`, `NewsletterSend`, `NewsletterEvent`, `NewsletterSuppression` | Campaign delivery, engagement and suppression |
| `NewsletterTemplate`, `NewsletterAutomation`, `NewsletterAutomationStep`, `NewsletterAutomationRun` | Templates and automated journeys |
| `Visitor`, `SocialPost` | Visitor/social publishing data |
| `Referrer`, `ReferralCode`, `ReferralAttribution`, `ReferralClick`, `ReferralNotification` | Referral source, attribution and communication |
| `CommissionLedger`, `Payout` | Commission accounting and payout lifecycle |

### Craft, projects and visual tools
| Model | Purpose |
|---|---|
| `Artisan` | Artisan profile and product association |
| `Project` | Portfolio/project showcase |
| `RoomPreviewRequest`, `RoomPreviewEvent` | Room preview job and lifecycle |
| `Settings` | Application settings |
| `RateLimit` | Persisted rate-limit state |

## 3. Important relations and ownership

- `User` is related to addresses, cart, orders, reviews, wishlist, inquiries, trade membership/application, subscriptions and payment plans.
- `Product` belongs to a category and optionally a collection/artisan; it owns images, specifications, variants, reviews, custom requests and customizations.
- `Cart` belongs to a user; cart items reference product and optional variant/customization.
- `Order` belongs to a user and owns order items, payments, refunds, events, stock reservations and optional payment/referral plan links.
- Trade account owns members, addresses, applications/agreements, RFQs, quotes and trade orders.
- `Quote` owns quote items, revisions and activity records; optional trade-account association allows non-trade proposals in the current design.
- Newsletter campaign owns sends; subscriber owns sends, consent logs and automation runs.
- Referral attribution links referrer/code to a resulting customer/order context and commission ledger/payout records.

## 4. Selected field examples (verify schema before relying on these)

- `User`: `id`, `firstName`, `lastName`, `email`, `password`, `role`, `emailVerified`, `sessionVersion`, `mfaSecret`, `mfaEnabled`.
- `Product`: `name`, `slug`, `description`, `basePrice`, `material`, `construction`, `pileHeight`, `backing`, `categoryId`, optional `collectionId` and `artisanId`.
- `ProductVariant`: `sku`, `size`, `shape`, `color`, `price`, `stock`, `productId`.
- `Order`: `orderNumber`, `currency`, subtotal/discount/shipping/tax/total, payment and fulfilment statuses, addresses, payment provider, tracking number and Incoterm.
- `Subscriber`: normalized email, status, locale, country, type, consent timestamps/version, unsubscribe state and engagement score.

## 5. Enums

Schema includes enums for:
- Subscriber lifecycle, audience type/frequency and newsletter campaign/send/event/automation state.
- User roles, order lifecycle, inquiry/contact/catalogue states.
- Blog publishing/distribution.
- Trade status, track, account/member/application states and document types.
- Quote status, buyer type, tax mode, trade order and milestone states.
- Invoice/payment/hold/memo states.
- Order payment status, coupon type/scope, shipping rate type.
- Room preview status.
- Payment plan/installment type/status/trigger.
- Referral source/status, commission ledger and notification channels/status.

## 6. Database design risks and improvement points

1. **Financial precision:** use Decimal/minor-unit safe calculations; never use JS floating-point arithmetic for money.
2. **Snapshots:** preserve product name/SKU/specification/price/tax/currency and buyer address on historical order/quote documents.
3. **Indexes:** review indexes for every high-volume query (status + createdAt, accountId + status, campaign queue, SKU, external provider IDs).
4. **Uniqueness:** enforce idempotency/unique constraints for webhook IDs, quote numbers, payment provider IDs and referral attribution where business rules require it.
5. **State history:** financial, order, quote and trade transitions should create immutable audit events.
6. **PII retention:** define retention/erasure for addresses, IP hashes, consent, trade documents and visitor data.
7. **Migrations:** never edit production schema manually; create reviewed Prisma migrations and backup before destructive operations.
8. **Production domain gap:** schema contains artisan/project and order/shipment data, but a fully normalized manufacturing execution chain (work order, material lots, consumption, loom assignment, QC inspection, rework) was not established from this model inventory. Confirm all related source files before designing new models.

## 7. ER overview

```mermaid
erDiagram
  USER ||--o{ ADDRESS : has
  USER ||--o| CART : owns
  CART ||--o{ CART_ITEM : contains
  PRODUCT ||--o{ PRODUCT_VARIANT : offers
  PRODUCT ||--o{ PRODUCT_IMAGE : displays
  PRODUCT ||--o{ PRODUCT_SPECIFICATION : describes
  USER ||--o{ ORDER : places
  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ ORDER_PAYMENT : paid_by
  ORDER ||--o{ ORDER_EVENT : records
  TRADE_ACCOUNT ||--o{ TRADE_MEMBER : includes
  TRADE_ACCOUNT ||--o{ RFQ : requests
  RFQ ||--o{ RFQ_ITEM : contains
  TRADE_ACCOUNT ||--o{ QUOTE : receives
  QUOTE ||--o{ QUOTE_ITEM : includes
  QUOTE ||--o{ QUOTE_VERSION : revises
  QUOTE ||--o{ QUOTE_ACTIVITY : records
  TRADE_ACCOUNT ||--o{ TRADE_ORDER : places
  TRADE_ORDER ||--o{ TRADE_ORDER_ITEM : contains
  TRADE_ORDER ||--o{ TRADE_SHIPMENT : ships
```

The diagram is conceptual; inspect Prisma relation names and optionality for exact cardinality.
