# 05 — API and Server Action Documentation

## 1. API inventory

The inspected `app/api/` tree contains 37 route handlers. This table lists route families and their responsibilities. HTTP methods, request/response payloads and auth requirements must be read from each handler before a client integration is written; do not infer methods from the path.

| Route | Responsibility |
|---|---|
| `/api/admin/quotations/[id]/pdf` | Admin quotation PDF output |
| `/api/admin/trade/pending-count` | Pending trade application count |
| `/api/analytics/data-deletion` | Analytics privacy/data deletion request |
| `/api/analytics/retention` | Analytics retention job |
| `/api/chat` | AI chat endpoint |
| `/api/cron/milestone-plan` | Milestone plan job |
| `/api/cron/newsletter-automations` | Newsletter automation runner |
| `/api/cron/newsletter-cleanup` | Newsletter cleanup job |
| `/api/cron/newsletter-queue` | Newsletter send queue |
| `/api/cron/publish-scheduled` | Scheduled content publishing |
| `/api/cron/referrals` | Referral processing |
| `/api/cron/release-expired-stock` | Expired stock reservation release |
| `/api/cron/release-stock` | Stock release job |
| `/api/cron/room-preview-sla` | Room preview SLA processing |
| `/api/currency/rates` | Currency rates |
| `/api/geo` | Geolocation/context helper |
| `/api/indexnow` | Search engine IndexNow submission |
| `/api/newsletter/track/click` | Newsletter click tracking |
| `/api/newsletter/track/open` | Newsletter open tracking |
| `/api/newsletter/unsubscribe-one-click` | One-click unsubscribe |
| `/api/orders/[id]/invoice` | Customer/order invoice |
| `/api/q/[token]/pdf` | Public token-based quotation PDF |
| `/api/room-preview/confirm` | Confirm preview request |
| `/api/room-preview/create` | Create preview request |
| `/api/room-preview/status` | Preview status |
| `/api/rug/[id]` | Rug resource endpoint |
| `/api/rug/analyze` | Rug image/attribute analysis |
| `/api/rug/save-customization` | Save rug customization |
| `/api/swatch/confirm` | Confirm swatch request |
| `/api/swatch/create` | Create swatch request |
| `/api/test-email` | Email test endpoint; ensure disabled or tightly restricted in production |
| `/api/track` | Tracking/analytics endpoint |
| `/api/trade/secure-file` | Authorized trade document retrieval |
| `/api/trade/upload-doc` | Trade document upload |
| `/api/webhooks/newsletter` | Newsletter provider webhook |
| `/api/webhooks/razorpay` | Razorpay payment webhook |
| `/api/webhooks/stripe` | Stripe payment webhook |

## 2. Server action inventory

There are 65 files under `actions/`. Important families:
- `auth.ts`, `profile.ts`, `user.ts`: identity/account operations.
- `cart.ts`, `cart-pricing.ts`, `checkout.ts`, `inventory.ts`, `coupon.ts`: commerce.
- `admin-*.ts`: privileged admin operations.
- `leads.ts`: lead pipeline.
- `admin-quotations.ts`: quote lifecycle.
- `trade-application.ts`, `trade-verification.ts`, `trade-admin.ts`, `trade-invite.ts`, `trade-portal.ts`, `rfq.ts`, `trade-samples.ts`, `trade-security.ts`, `trade-notifications.ts`, `trade-compliance.ts`: B2B.
- Newsletter, referral, artisan, project and workshop feed actions: marketing and operations.

## 3. Key business endpoints to document at code level

For each handler, record:
- HTTP method and content type.
- Authentication requirement and role/ownership policy.
- Zod/input validation schema.
- Request fields and response shape.
- Database reads/writes and transaction boundary.
- External provider calls.
- Error codes and retry behavior.
- Rate limits, idempotency and audit logging.
- PII/security classification.

Suggested per-endpoint template:

```md
### METHOD /api/example
- Purpose:
- Auth:
- Authorization:
- Request:
- Success response:
- Errors:
- Side effects:
- Rate limit:
- Idempotency:
- Tests:
```

## 4. Webhook requirements

### Stripe and Razorpay
- Verify provider signature against raw request body and server-only webhook secret.
- Reject invalid signatures.
- Persist provider event ID with unique constraint/idempotency handling.
- Make event processing safe under retries and concurrent delivery.
- Reconcile amount, currency, order reference and payment state before marking paid.
- Never trust a browser redirect as payment confirmation.
- Log event outcome without storing unnecessary card/payment secrets.
- Test duplicate, out-of-order, invalid-signature, partial-failure and refund scenarios.

### Newsletter webhook
- Verify provider signature/authentication.
- Normalize event types and suppress hard bounces/complaints/unsubscribes.
- Make repeated delivery idempotent.
- Respect one-click unsubscribe and consent records.

## 5. Cron endpoint requirements

Cron routes should:
- Require a configured secret; fail closed if the secret is missing.
- Compare credentials safely and avoid leaking secret values in logs.
- Be idempotent and process bounded batches.
- Use database leases/locks for concurrent invocations.
- Expose counts and failure summaries without exposing personal data.
- Have a documented schedule, timezone and retry policy.
- Alert on missed/failed runs.

Current Vercel schedule only explicitly includes analytics retention. Review and schedule all other required cron routes deliberately.

## 6. Public token and file routes

- Public quotation token should be high entropy, scoped, revocable and optionally expiring.
- PDF view should return a deliberately sanitized buyer view.
- Trade document download must verify the authenticated trade member and account ownership.
- Upload validation should check extension, MIME and file signature (magic bytes), size, malware scanning where possible, and private storage.
- Never use guessable IDs as sole authorization.

## 7. API test matrix

| Scenario | Expected behavior |
|---|---|
| Missing/invalid session | 401 or safe unauthenticated response |
| Authenticated but wrong role | 403 |
| Wrong account/object owner | 404/403 without data leak |
| Invalid body/oversized upload | 400/413 |
| Rate limit exceeded | 429 |
| Invalid webhook signature | 400/401 |
| Duplicate webhook event | Safe idempotent response |
| Cron secret missing/wrong | Reject; never execute |
| Provider timeout | Safe retry/reconciliation; no duplicate order |
| Database transaction failure | No partial financial/inventory state |

## 8. Client integration rule

Do not create a client integration based only on this route inventory. Open the relevant `route.ts` and action source to confirm the exact method, validation schema and return contract. This document intentionally avoids inventing undocumented payload fields.
