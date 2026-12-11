# 07 — Security, Reliability and Testing

## 1. Scope and evidence

This is a static source review, not a penetration test. Findings below should be reproduced against current code and deployment settings before remediation. Historical test reports are not evidence that this exact main commit currently passes.

## 2. Priority findings from reviewed source

| Priority | Area | Observation | Required action |
|---|---|---|---|
| P0 | Session secret | `lib/auth-session.ts` contains a fallback behavior when `SESSION_SECRET` is absent/too short | Fail closed in production; validate startup/configuration |
| P0 | Cron authentication | Several cron handlers have fail-open risk if `CRON_SECRET` is not configured | Reject missing secret; constant-time compare; test every cron route |
| P1 | SMTP TLS | `lib/mail.ts` includes `rejectUnauthorized: false` behavior | Enable certificate verification; fix CA/config rather than disabling validation |
| P1 | Room-preview rate limit | In-memory Map limiter in `app/api/room-preview/create/route.ts` is not shared across serverless instances | Use DB/Redis/shared limiter with expiry |
| P1 | Workshop feed | Fallback/demo activity can resemble real customer/order activity | Remove demo data in production or label it unmistakably |
| P1 | Admin action coverage | Must verify authentication/authorization in every privileged action and API, not just page layout | Audit action-by-action using `requireAdmin()` or equivalent |
| P1 | File uploads | Upload route checks file type/size; verify magic bytes, malware controls, storage privacy and ownership | Harden validation and download authorization |
| P2 | CSP | `lib/csp.ts` includes unsafe-inline/eval allowances | Reduce exceptions with nonce/hash strategy where feasible |
| P2 | Public quote token | Validate entropy, expiry, revocation and sanitized PDF output | Add token lifecycle and access audit |
| P2 | Test email endpoint | Ensure `/api/test-email` is restricted/disabled in production | Admin-only, rate-limited or removed from production |

## 3. Authentication and authorization checklist

- [ ] Session secret is mandatory and generated from cryptographically secure randomness.
- [ ] Password hashes use a modern adaptive hash and appropriate work factor.
- [ ] Session rotation/revocation is implemented after password/MFA/security changes.
- [ ] MFA secrets are encrypted at rest; recovery process is audited.
- [ ] Admin server actions verify session and role on every call.
- [ ] Trade member access is scoped to the correct trade account.
- [ ] Buyer object IDs cannot be used to access another buyer's order/document.
- [ ] Sensitive actions require recent authentication where appropriate.
- [ ] Login, password reset, invitation and OTP endpoints have rate limits.
- [ ] Error responses do not disclose whether private accounts exist.

## 4. Payments and financial controls

- [ ] Raw webhook body signature verified before parsing/trusting event.
- [ ] Unique provider event IDs prevent duplicate processing.
- [ ] Amount/currency/order reference reconciled against database.
- [ ] Out-of-order webhook events handled safely.
- [ ] Refunds and chargebacks recorded with audit events.
- [ ] Client never controls final price, tax, shipping or discount amount.
- [ ] Stock reservation/release uses transactions and safe concurrency.
- [ ] Payment failure does not leave order marked paid or stock permanently held.
- [ ] Production and test keys are separated.
- [ ] No card PAN/CVV is stored or logged by application.

## 5. Privacy and data governance

- Minimize collection of personal information.
- Restrict trade documents and customer addresses to authorized users.
- Encrypt secrets and sensitive document storage.
- Establish retention for visitor analytics, newsletter events, consent logs and trade files.
- Honor unsubscribe and erasure workflows.
- Avoid logging raw tokens, session cookies, passwords, API keys or full payment payloads.
- Maintain a documented breach and backup recovery procedure.

## 6. Historical QA evidence

A `TEST-REPORT.md` exists and records 77 passing tests (48 Playwright + 29 unit) with no failures on a different branch/head snapshot dated 26 Oct 2026. This is historical evidence only; it is not a fresh run on current `main`.

Current `package.json` scripts:
- `npm run lint`
- `npm run test`
- `npm run test:e2e`
- `npm run build`
- `npm run seo:audit`
- `npm run seo:audit:diff`

## 7. Required release gate

Run from a clean checkout with a disposable/staging database:
1. Install dependencies from lockfile.
2. Validate environment variables and database connectivity.
3. Run Prisma schema validation and migration status.
4. Run lint and unit/integration tests.
5. Run Playwright against preview/staging.
6. Run production build.
7. Execute manual smoke tests for signup/login, product, cart, checkout, webhooks, trade application, quote acceptance, PDF, file upload/download, newsletter unsubscribe and cron authentication.
8. Review logs and error tracking.
9. Confirm backups and rollback.
10. Record commit SHA, test output, environment and sign-off.

## 8. Performance and SEO evidence

Historical `BASELINE.md` records SEO/performance observations including canonical/hreflang, image alt, duplicate metadata and heavy page payload/LCP issues. These figures are historical and may no longer reflect the current branch or production site.

Re-run:
- Lighthouse on home, category, product, trade, cart and checkout.
- Sitemap and robots validation.
- Canonical/hreflang reciprocity.
- Structured data validation.
- Image dimensions, responsive formats and alt text.
- Mobile Core Web Vitals using real-user data where available.

## 9. Incident response minimum

For payment/security incident:
1. Preserve logs and relevant webhook/provider event IDs.
2. Disable compromised key/session or affected endpoint.
3. Rotate credentials and revoke sessions.
4. Reconcile orders, payments and stock against provider records.
5. Restore from known-good backup if needed.
6. Notify affected parties/regulators as legally required.
7. Document root cause and regression test.
