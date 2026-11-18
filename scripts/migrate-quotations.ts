import { db } from "../lib/db";

async function columnExists(table: string, column: string): Promise<boolean> {
  const result: any = await db.$queryRawUnsafe(`
    SELECT COLUMN_NAME 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}';
  `);
  return Array.isArray(result) && result.length > 0;
}

async function indexExists(table: string, indexName: string): Promise<boolean> {
  const result: any = await db.$queryRawUnsafe(`
    SELECT INDEX_NAME 
    FROM INFORMATION_SCHEMA.STATISTICS 
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND INDEX_NAME = '${indexName}';
  `);
  return Array.isArray(result) && result.length > 0;
}

async function tableExists(table: string): Promise<boolean> {
  const result: any = await db.$queryRawUnsafe(`
    SELECT TABLE_NAME 
    FROM INFORMATION_SCHEMA.TABLES 
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}';
  `);
  return Array.isArray(result) && result.length > 0;
}

async function main() {
  console.log("=== Starting Quotations Module Database Migration ===");

  // =========================================================================
  // 1. UPDATE Quote TABLE
  // =========================================================================
  console.log("\n[1/3] Migrating `Quote` table...");

  // Allow tradeAccountId to be NULL (for standalone retail quotes)
  console.log("Making Quote.tradeAccountId nullable...");
  try {
    await db.$executeRawUnsafe(`
      ALTER TABLE \`Quote\` MODIFY COLUMN \`tradeAccountId\` VARCHAR(191) NULL;
    `);
    console.log("✔ Quote.tradeAccountId is now nullable.");
  } catch (err: any) {
    console.warn("Notice updating tradeAccountId nullability:", err.message);
  }

  // Quote Columns definitions to check & add
  const quoteColumns: Array<{ name: string; definition: string }> = [
    { name: "parentQuoteId", definition: "VARCHAR(191) NULL" },
    { name: "buyerType", definition: "ENUM('RETAIL', 'INTERIOR_DESIGNER', 'WHOLESALE', 'HOSPITALITY', 'OTHER') NOT NULL DEFAULT 'RETAIL'" },
    { name: "buyerName", definition: "VARCHAR(255) NOT NULL DEFAULT 'Knotiq Client'" },
    { name: "buyerCompany", definition: "VARCHAR(255) NULL" },
    { name: "buyerEmail", definition: "VARCHAR(255) NOT NULL DEFAULT ''" },
    { name: "buyerPhone", definition: "VARCHAR(100) NULL" },
    { name: "buyerCountry", definition: "VARCHAR(10) NOT NULL DEFAULT 'US'" },
    { name: "buyerTaxId", definition: "VARCHAR(100) NULL" },
    { name: "billingAddress", definition: "JSON NULL" },
    { name: "shippingAddress", definition: "JSON NULL" },
    { name: "projectName", definition: "VARCHAR(255) NULL" },
    { name: "reference", definition: "VARCHAR(255) NULL" },
    { name: "sourceType", definition: "VARCHAR(100) NULL" },
    { name: "sourceId", definition: "VARCHAR(191) NULL" },
    { name: "baseCurrency", definition: "VARCHAR(10) NOT NULL DEFAULT 'INR'" },
    { name: "fxRateToINR", definition: "DECIMAL(12, 6) NOT NULL DEFAULT 1.000000" },
    { name: "discountType", definition: "VARCHAR(20) NULL" },
    { name: "discountValue", definition: "DECIMAL(10, 2) NULL" },
    { name: "discountAmount", definition: "DECIMAL(10, 2) NOT NULL DEFAULT 0.00" },
    { name: "packingCharge", definition: "DECIMAL(10, 2) NOT NULL DEFAULT 0.00" },
    { name: "taxMode", definition: "ENUM('NONE', 'EXPORT_ZERO_RATED', 'GST_DOMESTIC', 'VAT_DESTINATION') NOT NULL DEFAULT 'EXPORT_ZERO_RATED'" },
    { name: "taxRate", definition: "DECIMAL(5, 2) NOT NULL DEFAULT 0.00" },
    { name: "taxAmount", definition: "DECIMAL(10, 2) NOT NULL DEFAULT 0.00" },
    { name: "totalAmountBaseINR", definition: "DECIMAL(12, 2) NULL" },
    { name: "deliveryPort", definition: "VARCHAR(255) NULL" },
    { name: "leadTimeDays", definition: "INT NULL" },
    { name: "depositPercent", definition: "INT NULL DEFAULT 50" },
    { name: "paymentMilestones", definition: "JSON NULL" },
    { name: "issueDate", definition: "DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)" },
    { name: "bankDetailsSnapshot", definition: "JSON NULL" },
    { name: "termsSnapshot", definition: "TEXT NULL" },
    { name: "coverNote", definition: "TEXT NULL" },
    { name: "attachments", definition: "JSON NULL" },
    { name: "publicToken", definition: "VARCHAR(191) NULL" },
    { name: "sentAt", definition: "DATETIME(3) NULL" },
    { name: "viewedAt", definition: "DATETIME(3) NULL" },
    { name: "viewCount", definition: "INT NOT NULL DEFAULT 0" },
    { name: "lastReminderAt", definition: "DATETIME(3) NULL" },
    { name: "convertedOrderId", definition: "VARCHAR(191) NULL" },
  ];

  for (const col of quoteColumns) {
    const exists = await columnExists("Quote", col.name);
    if (!exists) {
      console.log(`Adding Quote.${col.name}...`);
      await db.$executeRawUnsafe(`
        ALTER TABLE \`Quote\` ADD COLUMN \`${col.name}\` ${col.definition};
      `);
      console.log(`✔ Added Quote.${col.name}`);
    } else {
      console.log(`- Quote.${col.name} already exists.`);
    }
  }

  // Populate publicToken for existing records that may have NULL
  console.log("Backfilling publicToken on existing Quote records if needed...");
  await db.$executeRawUnsafe(`
    UPDATE \`Quote\` SET \`publicToken\` = UUID() WHERE \`publicToken\` IS NULL OR \`publicToken\` = '';
  `);

  // Make publicToken NOT NULL
  try {
    await db.$executeRawUnsafe(`
      ALTER TABLE \`Quote\` MODIFY COLUMN \`publicToken\` VARCHAR(191) NOT NULL;
    `);
  } catch (err: any) {
    console.warn("Notice modifying publicToken to NOT NULL:", err.message);
  }

  // Add unique index on publicToken
  if (!(await indexExists("Quote", "Quote_publicToken_key"))) {
    console.log("Creating unique index Quote_publicToken_key...");
    try {
      await db.$executeRawUnsafe(`
        CREATE UNIQUE INDEX \`Quote_publicToken_key\` ON \`Quote\`(\`publicToken\`);
      `);
      console.log("✔ Created unique index Quote_publicToken_key.");
    } catch (err: any) {
      console.warn("Index notice:", err.message);
    }
  }

  // Add index on buyerEmail
  if (!(await indexExists("Quote", "Quote_buyerEmail_idx"))) {
    console.log("Creating index Quote_buyerEmail_idx...");
    try {
      await db.$executeRawUnsafe(`
        CREATE INDEX \`Quote_buyerEmail_idx\` ON \`Quote\`(\`buyerEmail\`);
      `);
      console.log("✔ Created index Quote_buyerEmail_idx.");
    } catch (err: any) {
      console.warn("Index notice:", err.message);
    }
  }

  // Add index on parentQuoteId
  if (!(await indexExists("Quote", "Quote_parentQuoteId_idx"))) {
    console.log("Creating index Quote_parentQuoteId_idx...");
    try {
      await db.$executeRawUnsafe(`
        CREATE INDEX \`Quote_parentQuoteId_idx\` ON \`Quote\`(\`parentQuoteId\`);
      `);
      console.log("✔ Created index Quote_parentQuoteId_idx.");
    } catch (err: any) {
      console.warn("Index notice:", err.message);
    }
  }

  // =========================================================================
  // 2. UPDATE QuoteItem TABLE
  // =========================================================================
  console.log("\n[2/3] Migrating `QuoteItem` table...");

  // Allow unitTradePrice to be NULL
  console.log("Making QuoteItem.unitTradePrice nullable...");
  try {
    await db.$executeRawUnsafe(`
      ALTER TABLE \`QuoteItem\` MODIFY COLUMN \`unitTradePrice\` DECIMAL(10, 2) NULL;
    `);
    console.log("✔ QuoteItem.unitTradePrice is now nullable.");
  } catch (err: any) {
    console.warn("Notice updating unitTradePrice nullability:", err.message);
  }

  const quoteItemColumns: Array<{ name: string; definition: string }> = [
    { name: "imageUrl", definition: "VARCHAR(1024) NULL" },
    { name: "description", definition: "TEXT NULL" },
    { name: "collection", definition: "VARCHAR(255) NULL" },
    { name: "quality", definition: "VARCHAR(255) NULL" },
    { name: "pileHeight", definition: "VARCHAR(100) NULL" },
    { name: "origin", definition: "VARCHAR(255) NULL DEFAULT 'Handmade in Bhadohi, India'" },
    { name: "hsCode", definition: "VARCHAR(100) NULL" },
    { name: "isCustom", definition: "BOOLEAN NOT NULL DEFAULT FALSE" },
    { name: "unitPrice", definition: "DECIMAL(12, 2) NOT NULL DEFAULT 0.00" },
    { name: "unitPriceBaseINR", definition: "DECIMAL(12, 2) NULL" },
    { name: "lineDiscount", definition: "DECIMAL(10, 2) NULL DEFAULT 0.00" },
    { name: "lineTotal", definition: "DECIMAL(12, 2) NOT NULL DEFAULT 0.00" },
    { name: "leadTimeDays", definition: "INT NULL" },
    { name: "sortOrder", definition: "INT NOT NULL DEFAULT 0" },
  ];

  for (const col of quoteItemColumns) {
    const exists = await columnExists("QuoteItem", col.name);
    if (!exists) {
      console.log(`Adding QuoteItem.${col.name}...`);
      await db.$executeRawUnsafe(`
        ALTER TABLE \`QuoteItem\` ADD COLUMN \`${col.name}\` ${col.definition};
      `);
      console.log(`✔ Added QuoteItem.${col.name}`);
    } else {
      console.log(`- QuoteItem.${col.name} already exists.`);
    }
  }

  if (!(await indexExists("QuoteItem", "QuoteItem_sortOrder_idx"))) {
    console.log("Creating index QuoteItem_sortOrder_idx...");
    try {
      await db.$executeRawUnsafe(`
        CREATE INDEX \`QuoteItem_sortOrder_idx\` ON \`QuoteItem\`(\`sortOrder\`);
      `);
      console.log("✔ Created index QuoteItem_sortOrder_idx.");
    } catch (err: any) {
      console.warn("Index notice:", err.message);
    }
  }

  // =========================================================================
  // 3. CREATE QuoteActivity TABLE
  // =========================================================================
  console.log("\n[3/3] Migrating `QuoteActivity` table...");
  if (!(await tableExists("QuoteActivity"))) {
    console.log("Creating QuoteActivity table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`QuoteActivity\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`quoteId\` VARCHAR(191) NOT NULL,
        \`action\` VARCHAR(100) NOT NULL,
        \`actorType\` VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
        \`actorId\` VARCHAR(191) NULL,
        \`details\` JSON NULL,
        \`ipHash\` VARCHAR(191) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`QuoteActivity_quoteId_idx\` (\`quoteId\`),
        INDEX \`QuoteActivity_createdAt_idx\` (\`createdAt\`),
        CONSTRAINT \`QuoteActivity_quoteId_fkey\` FOREIGN KEY (\`quoteId\`) REFERENCES \`Quote\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created QuoteActivity table.");
  } else {
    console.log("- QuoteActivity table already exists.");
  }

  console.log("\n=== Quotations Module Migration Completed Successfully! ===");
}

main()
  .catch((e) => {
    console.error("Migration error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
