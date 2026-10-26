# Knotiq Rugs — Payment Architecture, Multi-Currency, & Financial Operations Runbook

**Site**: [knotiqrugs.com](https://www.knotiqrugs.com)  
**Legal Entity**: Knotiq Rugs Private Limited  
**Atelier Location**: Bhadohi (Carpet City), Uttar Pradesh, India  
**Tax Registration**: GSTIN, Import-Export Code (IEC), Letter of Undertaking (LUT) for Zero-Rated Exports  
**Security Standard**: PCI DSS SAQ-A Compliance Posture (Zero raw cardholder data touches application servers)  

---

## 1. System Architecture & Core Principles

```
  +---------------------------------------------------------------------------------+
  |                                  BUYER BROWSER                                  |
  |  - Cart & Checkout UI (Next.js App Router, React 19)                            |
  |  - Geo-IP Detection: Destination Country & Native Presentment Currency          |
  |  - Stripe Elements (js.stripe.com) / Razorpay Checkout Modal                    |
  +---------------------------------------+-----------------------------------------+
                                          |
                        Server Action / REST Submission
                                          |
  +---------------------------------------v-----------------------------------------+
  |                           KNOTIQ SECURE BACKEND RUNTIME                         |
  |                                                                                 |
  |  1. Pricing Engine (lib/checkout/pricing-engine.ts):                            |
  |     - Pure DB validation: line prices, variants, stock, active offers/coupons   |
  |     - Multi-Currency FX calculation (USD, EUR, GBP, AED, AUD, CAD, JPY, INR)   |
  |     - Incoterms Resolution: Domestic vs DAP (Delivered at Place) for exports    |
  |     - Statutory Tax Breakdown: Indian CGST/SGST/IGST vs Zero-Rated LUT Export   |
  |                                                                                 |
  |  2. Atomic Stock Lock (lib/checkout/stock.ts):                                  |
  |     - Conditional MySQL decrement inside db.$transaction                       |
  |     - Automatic 30-minute expiry release cron (/api/cron/release-stock)         |
  |                                                                                 |
  |  3. Gateway Client Initialization:                                              |
  |     - Stripe: PaymentIntent creation with strict metadata & presentment cents   |
  |     - Razorpay: Orders API with paise calculation & receipt reference           |
  |     - Bank Wire: Proforma generation with institutional beneficiary details     |
  +---------------------------------------+-----------------------------------------+
                                          |
                Webhook Dispatch (Raw Payload + Cryptographic Signature)
                                          |
  +---------------------------------------v-----------------------------------------+
  |                             WEBHOOK INGESTION ENGINE                            |
  |  - /api/webhooks/stripe (Stripe-Signature verified via Stripe SDK)              |
  |  - /api/webhooks/razorpay (x-razorpay-signature verified via timing-safe HMAC)  |
  |  - Idempotency Guarantee: WebhookEvent unique ID deduplication                  |
  |  - Transactional Order settlement, OrderPayment capture, and Audit OrderEvent   |
  |  - High-end automated emails (lib/checkout/order-emails.ts)                     |
  |  - Printable A4 Legal Tax & Commercial Invoice (/api/orders/[id]/invoice)       |
  +---------------------------------------------------------------------------------+
```

### Key Security & Integrity Guarantees
1. **Zero Client Price Trust**: Client-sent amounts or prices are completely discarded. The server queries authoritative catalog pricing, active variants, coupon eligibility, and verified tax rules from MySQL.
2. **Atomic Inventory Reservation**: Rugs are unique or low-batch woven works. Variant inventory decrements conditionally (`stock >= quantity`) inside an atomic database transaction. If payment initialization fails or expires, inventory reverts automatically.
3. **PCI SAQ-A Compliance**: Cardholder PAN, CVV, and expiry never transit or reside in our server memory or database. Card collection occurs strictly within Stripe Elements iframes or Razorpay's PCI-certified modal overlay.
4. **Idempotent Webhooks**: All webhook events log to `WebhookEvent`. Duplicate webhooks (retries, concurrent deliveries) return `200 { idempotent: true }` without double-crediting or re-triggering stock deductions.
5. **Cryptographically Signed Admin Actions**: Admin refunds, wire settlements, and tracking updates require cryptographically verified session tokens (`await requireAdmin()`).

---

## 2. Environment Variables & Gateway Configuration

Configure these in your production environment (`.env` or Vercel Environment Variables):

| Variable | Environment | Description | Example / Format |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Server | MySQL connection string with connection pool | `mysql://user:pass@host:3306/knotiq` |
| `AUTH_SECRET` | Server | Cryptographic key for admin & customer session JWTs | `openssl rand -hex 32` |
| `CRON_SECRET` | Server | Bearer token for automated stock release cron | `openssl rand -hex 24` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Public/Client | Stripe Publishable Key | `pk_live_...` or `pk_test_...` |
| `STRIPE_SECRET_KEY` | Server | Stripe Restricted Secret Key | `sk_live_...` or `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Server | Stripe Signing Secret for `/api/webhooks/stripe` | `whsec_...` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public/Client | Razorpay Key ID | `rzp_live_...` or `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Server | Razorpay Secret Key | Standard 24-character alphanumeric secret |
| `RAZORPAY_WEBHOOK_SECRET` | Server | Webhook secret for `/api/webhooks/razorpay` | Custom secret entered in Razorpay Dashboard |
| `SMTP_HOST` | Server | Transactional email provider host | `smtp.resend.com` or `smtp.sendgrid.net` |
| `SMTP_PORT` | Server | SMTP port | `587` or `465` |
| `SMTP_USER` | Server | SMTP Username | `resend` / `apikey` |
| `SMTP_PASSWORD` | Server | SMTP Password / API Token | Secret |
| `EMAIL_FROM` | Server | Sender identity for atelier dispatch emails | `"Knotiq Rugs Atelier" <concierge@knotiqrugs.com>` |
| `NEXT_PUBLIC_SITE_URL` | Public/Client | Canonical storefront URL | `https://www.knotiqrugs.com` |

---

## 3. Webhook Endpoints & Event Registry

### 3.1 Stripe Webhook
- **URL**: `https://www.knotiqrugs.com/api/webhooks/stripe`
- **Method**: `POST`
- **Header**: `stripe-signature`
- **Configured Events**:
  - `payment_intent.succeeded`: Marks order `isPaid: true`, records `OrderPayment`, dispatches `sendPaymentReceivedEmail`.
  - `payment_intent.payment_failed`: Releases reserved stock, records failure code in `OrderPayment`, transitions order to `FAILED`.
  - `charge.refunded`: Ingests partial or full gateway refunds initiated externally, updates `OrderRefund`, and writes audit `OrderEvent`.

### 3.2 Razorpay Webhook
- **URL**: `https://www.knotiqrugs.com/api/webhooks/razorpay`
- **Method**: `POST`
- **Header**: `x-razorpay-signature` (HMAC SHA-256 verified using `crypto.timingSafeEqual`)
- **Configured Events**:
  - `payment.captured`: Marks order `isPaid: true`, clears buyer cart, records payment.
  - `order.paid`: Confirms full order settlement.
  - `payment.failed`: Records decline code, releases reserved inventory stock.
  - `refund.processed`: Ingests Razorpay dashboard refunds into Knotiq order history.

---

## 4. Test Credentials & Validation Flows

### 4.1 Stripe Testing (Test Mode)
Use Stripe test publishable key `pk_test_...` and secret `sk_test_...`:

| Scenario | Card Number | Expiry | CVC | Expected Result |
| :--- | :--- | :--- | :--- | :--- |
| **Standard Success** | `4242 4242 4242 4242` | Any future date | `123` | Immediate authorization & capture (`payment_intent.succeeded`) |
| **3D Secure (3DS)** | `4000 0027 6000 3184` | Any future date | `123` | Triggers Stripe 3DS modal challenge; completes on approval |
| **Card Declined** | `4000 0000 0000 0002` | Any future date | `123` | Declined with `card_declined`; stock reverted |
| **Insufficient Funds** | `4000 0000 0000 0999` | Any future date | `123` | Declined with `insufficient_funds`; customer prompted to retry |

### 4.2 Razorpay Testing (Test Mode)
Use Razorpay test Key ID `rzp_test_...` and Secret:
- **Success Flow**: Use any test card (e.g. `4111 1111 1111 1111`) or simulated UPI / Netbanking (`Success` button in simulator).
- **Failure Flow**: Select `Failure` in the test modal to simulate bank timeout or user drop-off.
- **Webhook CLI Testing**:
  ```bash
  razorpay-cli listen --forward-to localhost:3000/api/webhooks/razorpay
  ```

### 4.3 Bank Wire (Proforma) Flow
1. Buyer selects **Institutional Bank Wire Transfer (RTGS / NEFT / SWIFT)** at checkout.
2. Order is created in `PENDING` payment status with inventory reserved for 48 hours.
3. Proforma email is dispatched with HDFC Bhadohi Atelier bank details.
4. Patron transfers funds and quotes Order Number (`#KR-XXXX`).
5. Finance Administrator inspects bank statement, navigates to `/admin/orders/[id]`, clicks **Mark as Paid (Bank Wire)**, enters the bank UTR reference, and confirms.
6. Order transitions to `PAID`, inventory is permanently allocated, and the official Tax Invoice is released to the buyer.

---

## 5. Production Go-Live Checklist

Complete this checklist prior to processing real transactions:

- [ ] **Gateway Production Accounts**:
  - Stripe account activated for international exports; export purpose code `P0103` (Export of goods).
  - Razorpay live credentials activated; international currency payments enabled on dashboard.
- [ ] **Webhook Endpoints Registered**:
  - Stripe Dashboard → Webhooks → Add Endpoint `https://www.knotiqrugs.com/api/webhooks/stripe`. Copy `whsec_...` to production environment.
  - Razorpay Dashboard → Settings → Webhooks → Add URL `https://www.knotiqrugs.com/api/webhooks/razorpay`. Set custom secret in `RAZORPAY_WEBHOOK_SECRET`.
- [ ] **Tax & Shipping Rules Configured**:
  - Domestic GST: Standard Hand-Knotted Carpet rate (12% / 18%) entered under `/admin/settings/tax`.
  - Export LUT Rule: Zero-Rated Export without payment of IGST under Section 16 of IGST Act confirmed under `/admin/settings/tax`.
  - Shipping Zones: Tiered rates, international express rates, and oversized quote thresholds verified under `/admin/settings/shipping`.
- [ ] **Scheduled Stock Release Cron**:
  - Configure recurring cron job (every 10 minutes) targeting `https://www.knotiqrugs.com/api/cron/release-stock` with header `Authorization: Bearer <CRON_SECRET>`.
- [ ] **Content Security Policy (CSP)**:
  - Confirm `lib/csp.ts` includes `https://*.stripe.com` and `https://*.razorpay.com` in `script-src`, `connect-src`, and `frame-src`.
- [ ] **Email Delivery**:
  - Verify SPF, DKIM, and DMARC DNS records for `knotiqrugs.com` with transactional mail provider.

---

## 6. Refund, Cancellation, & Dispute Runbook

### 6.1 Processing Customer Refunds
Admins can process full or partial refunds directly from `/admin/orders/[id]`:

1. **Verify Order Status**:
   - Locate the order in the Admin Orders table (`/admin/orders`).
   - Confirm the order is currently `PAID` or `PARTIALLY_REFUNDED`.
2. **Open Refund Modal**:
   - In the top action bar, click **Issue Refund**.
3. **Specify Details**:
   - **Amount**: Enter exact amount in original order currency (cannot exceed remaining balance).
   - **Reason**: Enter clear customer-facing rationale (e.g. *"Customer requested return within 14-day window"*, *"Minor weave defect allowance agreed with client"*).
   - **Restore Inventory**: Check this box if the rug was returned to the Bhadohi atelier undamaged and is ready for re-listing. Leave unchecked if rug was kept by customer (concession/allowance) or damaged in transit.
4. **Execution**:
   - The action executes the live gateway refund API (Stripe `stripe.refunds.create` or Razorpay `razorpay.payments.refund`).
   - If successful, `paymentStatus` transitions to `REFUNDED` (if full) or `PARTIALLY_REFUNDED` (if partial).
   - An immutable `OrderRefund` record and `OrderEvent` audit entry are written.
   - An automated brand-styled **Refund Confirmation Email** is dispatched to the patron.

### 6.2 Responding to Payment Disputes & Chargebacks
If a patron files a dispute with their card issuer:
1. **Gather Evidence**:
   - Download the official Tax & Commercial Invoice from `/api/orders/[id]/invoice`.
   - Retrieve courier waybill (AWB) delivery proof and signature receipt from DHL Express / FedEx portal.
   - Export order audit timeline from `/admin/orders/[id]`.
2. **Submit via Gateway Dashboard**:
   - Upload evidence within the required 7-day window.
   - Specify export Incoterm `DAP` and proof of customs handover.

---

## 7. Verification & Automated QA Suite

Run the complete payment QA suite and pricing engine unit tests:

```bash
# Run pure pricing engine calculation tests (20 tests)
npx tsx --test lib/checkout/pricing-engine.test.ts

# Run payments security, webhook idempotency, IDOR, and stock race tests (9 tests)
npx tsx --test tests/payments-qa.test.ts

# Run static TypeScript compilation verification
npx tsc --noEmit
```

*Maintained by Knotiq Rugs Atelier Engineering & Finance Desk.*
