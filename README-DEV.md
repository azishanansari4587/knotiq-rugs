# Local Development & Testing Guide — Knotiq Rugs

This guide documents the local development credentials, database safeguards, seed workflows, and testing instructions for the `knotiq-rugs` platform.

---

## 1. Safety Guard & Environment Configuration

All development operations are protected by **Rule 0 Safety Guards**.
Database connections are verified before any seed or destructive operation can execute.

Local environment overrides are maintained in `.env.local` (which is excluded from Git via `.gitignore`):
```env
# Local Development Environment (.env.local)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SESSION_SECRET=e7bf93a52c09d311fa89b25123d49ec28190c741e98bb4b9cf87948a39a041f5
ADMIN_EMAIL=admin@knotiq.local

# Mock / Local SMTP Sink
SMTP_HOST=127.0.0.1
SMTP_PORT=1025
SMTP_SECURE=false

# Test Payment Keys
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_TYooMQauvdEDq54NiTphI7jx
STRIPE_SECRET_KEY=sk_test_4eC39HqLyjWDarjtT1zdp7dc
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_sample12345
```

---

## 2. Default Test Credentials (Dummy Local Accounts)

All dummy passwords are encrypted via `bcryptjs` with salt rounds = 12.

| Account Type | Email | Password | Role / Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@knotiq.local` | `DevAdmin@2026!Secured` | Superadmin, full access to `/admin` dashboard |
| **Customer** | `customer@knotiq.local` | `DevCustomer@2026!` | Storefront buyer, saved India & US addresses |
| **Trade (Approved)** | `trade.approved@knotiq.local` | `DevTrade@2026!` | B2B / Trade portal buyer with 20% discount |
| **Trade (Pending)** | `trade.pending@knotiq.local` | `DevTrade@2026!` | Submitted B2B application awaiting admin approval |

---

## 3. How to Reset / Re-Seed Database Data

The seed script is **completely idempotent** (uses `upsert`). Re-running it will reset accounts, products, offers, and settings without creating duplicates:

```bash
npm run seed:dev
```

---

## 4. Running Tests

### Automated Unit & Integration Tests (Pricing Engine, Security, QA)
```bash
npm run test
```

### End-to-End Playwright Browser Tests
```bash
npm run test:e2e
```
