# Knotiq Rugs — Technical Documentation Hub

**Audience:** owner, developers, QA, operations  
**Language:** Hinglish (technical identifiers remain English)  
**Repository:** `azishanansari4587/knotiq-rugs`  
**Documentation snapshot:** 12 Dec 2026  
**Reviewed base:** `main` at `1184b752d1448480556996531346d6448558438f`

> Yeh documentation codebase inspection par based hai. Is branch mein sirf documentation add ki gayi hai. Existing application code, database schema, configuration aur production data ko modify nahi kiya gaya.

## Start here

1. [Project overview](01-PROJECT-OVERVIEW.md) — product purpose, capabilities, actors, status boundaries.
2. [Repository structure](02-FOLDER-STRUCTURE.md) — folders, important files, navigation.
3. [System architecture](03-SYSTEM-ARCHITECTURE.md) — runtime, data flow, integrations, deployment.
4. [Database dictionary](04-DATABASE-DICTIONARY.md) — Prisma models, relationships, enums, data ownership.
5. [API documentation](05-API-DOCUMENTATION.md) — route inventory, server actions, webhook and cron contracts.
6. [Business workflows](06-BUSINESS-WORKFLOWS.md) — shopping, trade, quotations, production opportunities, CRM.
7. [Security and testing](07-SECURITY-AND-TESTING.md) — threat review, operational safeguards, QA evidence.
8. [Implementation roadmap](08-IMPLEMENTATION-ROADMAP.md) — prioritized work plan and acceptance criteria.

## Important interpretation rules

- **Implemented in code** means relevant source files/models/routes exist. It does not prove production credentials, live provider approval, or successful real-world operation.
- **Configured** means a configuration file or environment-variable reference exists. It does not prove the external service is active.
- **Historical evidence** means a report exists but was not freshly rerun against this documentation snapshot.
- **Recommended / gap** means proposed future work, not a claim that current code already provides it.

## Snapshot facts

- Recursive repository tree: 1,316 entries.
- `app/api/`: 37 route handlers.
- `actions/`: 65 TypeScript action files.
- `prisma/schema.prisma`: MySQL datasource and 100+ domain models/enums (see database dictionary).
- Stack includes Next.js 16, React 19, TypeScript, Prisma 5, MySQL, Stripe, Razorpay, Cloudinary, AI SDKs, email providers and Playwright.
- Current Vercel cron configuration schedules analytics retention only; other cron endpoints need explicit scheduling review.

## Source of truth

When this guide conflicts with code, current code wins. Re-check `main` before implementation, especially schema, route handlers, provider configuration and deployment settings. Do not copy secrets or real customer data into documentation.
