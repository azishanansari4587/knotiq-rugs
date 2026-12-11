# 08 — Implementation Roadmap

## 1. Delivery principles

- Stabilize security and money flows before adding more features.
- Prefer small reviewed pull requests with tests.
- Preserve current customer/order data and public URLs.
- Do not create duplicate business modules where an existing module can be extended safely.
- Separate actual feature status from aspirational roadmap.
- Each milestone must have owner, acceptance criteria, rollback and monitoring.

## 2. Prioritized roadmap

### Phase 0 — Production safety (P0)

**Scope**
- Fail-closed session secret and cron secret checks.
- SMTP TLS verification.
- Full admin action/API authorization audit.
- Upload and private document hardening.
- Payment webhook idempotency and reconciliation tests.
- Database backup/restore drill and migration review.
- Production cron inventory and scheduler setup.

**Acceptance**
- Missing secrets block protected operations.
- Unauthorized user cannot access admin/trade/customer records.
- Duplicate webhook does not double-settle payment or decrement stock twice.
- Cron jobs have documented schedules, authentication and failure alerts.
- Restore drill documented with recovery time/data-loss objectives.

### Phase 1 — Sales CRM and lead conversion (P1)

**Scope**
- Unified lead inbox for website, trade, referral, visits and manual entries.
- Pipeline and follow-up due dates.
- Company/contact history and notes.
- Sample request association.
- Quote and order linkage.
- WhatsApp/email template and reminder integration (provider selection required).
- Lead source, owner and win/loss analytics.

**Acceptance**
- Every lead has source, owner, status and next action.
- Overdue follow-ups visible.
- Lead can be converted to sample, quote and order without duplicate re-entry.
- Funnel metrics reconcile to source records.

### Phase 2 — Manufacturing OS (P1)

**Scope**
- Production work orders linked to customer order/quote.
- Construction-specific routing (hand-knotted, hand-tufted, hand-loomed, hooked, power-loomed).
- Material/yarn/dye lot inventory and consumption.
- Loom/workstation and artisan assignment.
- Planned/actual stage dates and production status.
- Quality checklist, defect photos and rework.
- Packing list, package dimensions/weight and dispatch documents.
- Costing, wastage and actual margin.

**Acceptance**
- Every production unit is traceable from confirmed order to dispatch.
- Material consumption and wastage reconcile.
- QC fail creates rework task and cannot be dispatched until released.
- Actual cost and margin can be calculated from recorded inputs.

### Phase 3 — Trade and commerce automation (P1/P2)

**Scope**
- Unified buyer identity and permission model.
- Sample-to-RFQ-to-quote-to-order conversion.
- Buyer portal with documents, order status and shipment visibility.
- Payment milestone reminders and receivables.
- Shipping/courier integration after provider selection.
- Unified AI service connected to live catalog and approved business data.
- Consolidated customer support and after-sales case management.

**Acceptance**
- Buyer only sees records belonging to their trade account.
- Quote acceptance creates a traceable order with commercial snapshot.
- AI answers are grounded in live catalog/policy data and do not invent availability/prices.
- Shipment status is traceable to provider/courier reference.

### Phase 4 — Management intelligence (P2)

**Scope**
- Revenue and gross margin dashboards.
- Quote conversion and lead response.
- Country/customer/product profitability.
- Production capacity and artisan productivity.
- Inventory valuation and ageing.
- Trade receivables, overdue and milestone cash flow.
- Scheduled owner reports.

**Acceptance**
- KPI formulas documented and reconciled to finance/order source records.
- Role-based access for sensitive margin/payroll/vendor data.
- Report timezone and date boundaries explicit.

## 3. Technical backlog

| Priority | Work item | Suggested location |
|---|---|---|
| P0 | Session secret fail-closed | `lib/auth-session.ts` |
| P0 | Cron secret fail-closed | `app/api/cron/**/route.ts` |
| P1 | SMTP TLS verification | `lib/mail.ts` |
| P1 | Shared rate limiting | room-preview API + `lib/` |
| P1 | Admin action auth matrix | `actions/admin-*.ts`, `app/api/admin/` |
| P1 | Upload magic-byte/privacy controls | `app/api/trade/upload-doc/route.ts`, secure-file route |
| P1 | Webhook replay/concurrency tests | `app/api/webhooks/`, tests |
| P1 | Cron schedule inventory | `vercel.json` + operations runbook |
| P2 | AI chat consolidation | `components/ChatWidget.tsx`, `components/AiChatbot.tsx`, chat actions/routes |
| P2 | Live catalog tool for AI | `lib/` product search service |
| P2 | Manufacturing domain design | new production domain after discovery |
| P2 | KPI definitions and dashboards | admin analytics/report modules |
| P3 | Package/repository metadata cleanup | `package.json`, `README.md` |

## 4. Suggested 30/60/90 day execution

| Window | Focus | Deliverable |
|---|---|---|
| Days 1–30 | P0 security, payment, cron, backup and smoke tests | Production readiness checklist signed |
| Days 31–60 | Lead pipeline, follow-up, sample and quotation conversion | Sales workflow measurable end-to-end |
| Days 61–90 | Production work order/QC/dispatch pilot | One construction type tracked from order to dispatch |

Timelines are planning estimates, not a promise; staffing, current defects and integrations may change them.

## 5. Build/QA definition of done

Every feature must include:
- Business requirement and role matrix.
- Schema/migration plan if data changes.
- Server-side validation and authorization.
- Auditability and idempotency where relevant.
- Unit tests for domain rules.
- Integration tests for DB/provider boundaries.
- Playwright test for critical user journeys.
- Accessibility and RTL review where relevant.
- Error handling, logging and monitoring.
- Documentation and rollback plan.

## 6. Decisions needed from business owner

- Which markets and currencies launch first.
- B2B vs B2C priority and buyer segments.
- Final shipping/courier and Incoterm policy.
- Tax/accounting rules confirmed by qualified finance/tax advisor.
- Payment providers and production account status.
- Production stages per construction type.
- Material inventory and costing granularity.
- Who can approve discounts, quotes, refunds and payouts.
- WhatsApp/email provider and consent rules.
- Data retention and backup objectives.

## 7. Risk register

| Risk | Impact | Mitigation |
|---|---|---|
| Secret fallback or unprotected cron | Account/job compromise | Fail closed, secret rotation, automated tests |
| Duplicate/out-of-order payment events | Incorrect balances/orders | Idempotency, reconciliation, event ledger |
| Inaccurate product/stock data | Overselling and disputes | Server-authoritative pricing and stock |
| Demo data presented as real | Buyer trust/reputation | Remove or label fixture data |
| Incomplete production traceability | Late delivery/cost overruns | Production OS pilot and QC gates |
| AI hallucinated product details | Commercial misquote | Ground responses in live data, approval guardrails |
| Unscheduled background jobs | Stale queue/stock/automation | Explicit scheduler and alerting |
| Historical QA assumed current | Defects reach production | Fresh commit-specific release gate |

## 8. Change control

This roadmap is advisory. Before implementation, inspect current `main`, open a feature branch, write acceptance tests, prepare migration/rollback, and submit a pull request. Do not implement changes directly on production branch without review.
