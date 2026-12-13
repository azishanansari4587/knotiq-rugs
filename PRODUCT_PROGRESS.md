# Product Import Progress

- Queue source: products-queue.json
- Done: []
- In progress: none
- Failed: []
- Notes:
  - DB models: `Product` (unique `slug`), `ProductVariant` (unique `sku`), `ProductImage`, `ProductSpec` (`prisma/schema.prisma`)
  - Admin form & actions: `components/admin/ProductForm.tsx`, `actions/product.ts` (`createProduct`, `updateProduct`)
  - Importer: `scripts/import-products.ts` (`--dry-run`, `--limit N`, idempotent slug upsert)
  - Branch for batches: `content/products-batch`
