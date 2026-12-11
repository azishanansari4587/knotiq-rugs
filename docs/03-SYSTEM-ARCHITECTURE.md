# 03 — System Architecture

## 1. Runtime topology

```mermaid
flowchart TB
  Browser[Customer / Trade / Admin browser] --> Next[Next.js App Router]
  Next --> Pages[Server components and client UI]
  Next --> Actions[Server actions]
  Next --> Routes[Route handlers]
  Actions --> Domain[Domain services in lib]
  Routes --> Domain
  Domain --> Prisma[Prisma Client]
  Prisma --> MySQL[(MySQL)]
  Domain --> Stripe[Stripe]
  Domain --> Razorpay[Razorpay]
  Domain --> Mail[SMTP / Resend]
  Domain --> Media[Cloudinary]
  Domain --> AI[AI provider endpoints]
  Cron[Scheduler] --> Routes
  Stripe --> Hooks[Payment webhooks]
  Razorpay --> Hooks
  Hooks --> Domain
```

## 2. Architectural layers

1. **Presentation:** localized Next.js routes, layouts, React components and admin screens.
2. **Application:** server actions and API route handlers. These receive requests and orchestrate domain operations.
3. **Domain:** pricing, stock, trade authorization, quotations, milestone plans, SEO, mail and preview helpers in `lib/`.
4. **Persistence:** Prisma models and MySQL.
5. **External services:** payment gateways, email delivery, image hosting, AI providers and deployment platform.

Keep business rules in reusable domain modules rather than duplicating them in UI components or route handlers.

## 3. Data flow and trust boundaries

### Store checkout
- Browser submits product/variant identifiers, quantities, address and selected options.
- Server reloads authoritative product/variant data and recalculates price.
- Coupon, tax, shipping and currency rules are checked server-side.
- Stock reservation/order creation should be transactional.
- Payment provider is initialized with server-generated amount/metadata.
- Provider webhook signature is validated; duplicate events must be idempotent.
- Order payment and fulfilment states are updated on the server.

Never accept a browser-provided total as the final payable amount.

### Trade quotation
- Trade identity and permissions are verified server-side.
- Buyer submits RFQ or request details.
- Admin creates quotation with buyer and line-item snapshots.
- Buyer-facing public token should expose only intended fields.
- Acceptance/revision activity should be audited.
- Conversion to trade order should preserve quote version and commercial terms.

### Media uploads
- Browser sends upload/document request.
- API validates size/type and access rights.
- Persisted asset reference should be scoped to its owner/entity.
- For sensitive trade documents, require private storage and time-limited authorized retrieval.

## 4. Persistence model

Prisma schema uses MySQL. Domain models include catalog, cart, order, customer, trade account, RFQ/quote, invoice/payment/shipment, newsletter, blog, artisan/project, room preview, referral and stock reservation. See [database dictionary](04-DATABASE-DICTIONARY.md).

## 5. Integrations

| Integration | Evidence in repository | Production verification required |
|---|---|---|
| MySQL / Prisma | `prisma/schema.prisma`, `DATABASE_URL` | Connection, backup, migrations, indexes |
| Stripe | SDK dependency, webhook route, checkout code | Live keys, webhook endpoint, event coverage, refund flow |
| Razorpay | SDK dependency, webhook route, checkout code | Live key pair, secret, webhook endpoint |
| SMTP / Resend | `lib/mail.ts`, env template | DNS SPF/DKIM/DMARC, TLS, deliverability |
| Cloudinary | SDK, image loader, cloud name env | Upload presets, transformations, access policy |
| AI | AI SDKs and chat endpoints | Provider key, model availability, cost/rate limits, privacy |
| Vercel | `vercel.json` | Environment variables, build, cron schedules, logs |

## 6. Locale and presentation

Locale configuration supports English and Arabic RTL, plus an English pseudo-locale used for testing/visual QA. Verify all newly added content, forms, currency/number formatting and RTL layouts across locales.

## 7. Scheduling

Current `vercel.json` includes a monthly analytics retention schedule at `/api/analytics/retention`. Repository also contains cron endpoints for stock release, newsletter queue/automation/cleanup, referrals, milestone plans, scheduled publishing and room-preview SLA. They will not run merely because route files exist. Configure and test each required schedule in the deployment platform or a trusted external scheduler.

## 8. Deployment flow

Recommended controlled flow:
1. Local development against a disposable database.
2. Run lint, unit/integration tests and Playwright.
3. Build using the same Node/runtime settings as deployment.
4. Apply reviewed Prisma migrations with backup/rollback plan.
5. Deploy to preview and test critical flows.
6. Promote to production.
7. Verify health, checkout, webhooks, email, cron and logs.
8. Keep rollback artifact and database recovery plan.

## 9. Architecture rules for future developers

- Server is authoritative for prices, inventory, permissions and payment state.
- Use transactions for multi-record financial/inventory operations.
- Use idempotency for webhooks and retryable jobs.
- Use explicit state transitions and audit trails.
- Keep secrets server-only; never prefix secret values with `NEXT_PUBLIC_`.
- Do not use in-memory state for distributed rate limits or durable queues.
- Keep external provider calls behind small adapters so providers can be tested/mocked.
