# 02 — Repository Structure

## 1. Top-level map

```text
/
├── app/                 Next.js App Router pages, layouts and API routes
│   ├── [locale]/        Locale-aware storefront and trade experiences
│   ├── (admin)/         Admin route group
│   └── api/             HTTP endpoints, webhooks and cron handlers
├── actions/             Server actions grouped by business domain
├── components/          Shared UI, storefront, admin and feature components
├── lib/                 Business logic, data access, auth, integrations, utilities
├── prisma/              Prisma schema and migrations/seeds
├── public/              Static public assets
├── scripts/             Development and SEO utility scripts
├── tests/               Unit/integration test files
├── docs/                Existing runbooks plus this documentation set
├── package.json         Scripts and dependencies
├── next.config.ts       Next.js configuration
├── middleware.ts        Request/locale/access middleware (inspect before changes)
├── vercel.json          Vercel deployment/cron configuration
└── .env.example         Environment-variable template
```

## 2. App routes

### Storefront
Common route families under `app/[locale]/(shop)/` include:
- Home page.
- Rugs/product listing and product detail.
- Category and collection pages.
- Cart, checkout and wishlist.
- Customer profile, orders and order detail.
- Custom-rugs and customization inquiry.
- Size guide, room preview and blog.
- Company/profile and informational pages.
- Trade landing, application, login and buyer portal pages.

Use the route tree on the current branch for the exact path names; route groups in parentheses are not URL segments.

### Admin
Admin route group: `app/(admin)/admin/`. Major areas:
- Dashboard and analytics.
- Products, bulk tools, categories, collections, variants and inventory.
- Orders, customers and leads.
- Quotations, wholesale inquiries and custom inquiries.
- Trade, artisans and projects.
- Blog, marketing, newsletter and referrals.
- Room previews, reports and settings.

### API
There are 37 `route.ts` handlers under `app/api/` in the inspected snapshot. Inventory is documented in [API documentation](05-API-DOCUMENTATION.md).

## 3. Server actions

The `actions/` directory has 65 TypeScript files in the inspected tree. Domain examples:
- Authentication/profile/user.
- Cart, checkout, pricing, coupon and inventory.
- Admin product/order/customer/lead/quotation operations.
- Trade application, verification, admin, invitation, portal, RFQ, samples, security, notifications and compliance.
- Blog, newsletter, referral, artisan, project and workshop-feed operations.

Server actions are backend entry points. Treat every exported action as a security boundary: validate input, authenticate, authorize, rate-limit where needed and avoid trusting client-calculated values.

## 4. Important library modules

| Path | Responsibility |
|---|---|
| `lib/auth-session.ts` | Session creation/verification |
| `lib/require-admin.ts` | Admin authorization helper |
| `lib/trade-auth.ts` | Trade access/session authorization |
| `lib/trade-pricing.ts` | Trade pricing logic |
| `lib/trade-currency.ts` | Trade currency helpers |
| `lib/trade-customs.ts` | Customs-related helpers |
| `lib/incoterms.ts` | Incoterm concepts |
| `lib/checkout/` | Checkout pricing and stock operations |
| `lib/quotations/` | Quote pricing, numbering and document generation |
| `lib/seo.ts` | SEO metadata and helpers |
| `lib/seo/product-seo.ts` | Product SEO |
| `lib/mail.ts` | Email transport |
| `lib/image-loader.ts` | Image delivery/loading |
| `lib/data.ts` | Shared/static data used by some UI/chat flows |
| `lib/room-preview/` | Room preview domain logic |
| `lib/milestone-plan/` | Milestone/payment-plan logic |

## 5. Existing docs worth reading

- `README-DEV.md`: local development, test database and seed instructions.
- `docs/PAYMENTS.md`: payment and financial operations runbook.
- `docs/quotations.md`: quotations and proforma module.
- `docs/SEO-RUNBOOK.md`, `docs/CONTENT-RUNBOOK.md`: content/SEO operations.
- `docs/trade-program-qa.md`, `docs/trade-audit.md`: trade workflow audit material.
- `docs/admin-security-audit.md`, `docs/admin-audit.md`: admin review material.
- `BASELINE.md`: historical SEO/performance baseline.
- `TEST-REPORT.md`: historical QA report; not a fresh test run on this snapshot.
- `TODO_CONFIRM.md`, `docs/facts-needed.md`: facts requiring owner confirmation.

## 6. Dependency overview

Core versions from `package.json`:
- Next.js `^16.3.2`, React/React DOM `19.2.3`, TypeScript `^5`.
- Tailwind CSS `^4`.
- Prisma client/CLI `^5.19.0`; MySQL datasource.
- Stripe `^20.3.0`, Razorpay `^2.9.6`.
- Cloudinary `^2.11.0`, next-cloudinary.
- AI SDK `^6.0.49`, Google/OpenAI provider SDKs.
- Nodemailer `^10.1.0`, Resend `^6.8.0`.
- Zod `^4.3.6`, bcryptjs, Zustand, React Hook Form, Recharts, Tiptap.
- Playwright `^1.64.1`, ESLint `^9`.

## 7. Naming and repository hygiene observations

- package name currently says `splendid-carpet`; align it with Knotiq Rugs when safe.
- README metadata/links should be checked for legacy names/domains before public release.
- Keep generated reports and screenshots intentional; avoid committing secrets, personal customer data or large build artifacts.
