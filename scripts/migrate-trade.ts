import { db } from "../lib/db";

async function columnExists(table: string, column: string): Promise<boolean> {
  const result: any = await db.$queryRawUnsafe(`
    SELECT COLUMN_NAME 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${table}' AND COLUMN_NAME = '${column}';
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
  console.log("=== Starting Knotiq B2B Trade Program Migration ===");

  // 1. Add tradeStatus and tradeTrack to User table
  console.log("Checking User table columns...");
  if (!(await columnExists("User", "tradeStatus"))) {
    console.log("Adding tradeStatus to User...");
    await db.$executeRawUnsafe(`
      ALTER TABLE \`User\` 
      ADD COLUMN \`tradeStatus\` ENUM('NONE', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED') NOT NULL DEFAULT 'NONE';
    `);
    console.log("Added tradeStatus column.");
  } else {
    console.log("Column tradeStatus already exists on User.");
  }

  if (!(await columnExists("User", "tradeTrack"))) {
    console.log("Adding tradeTrack to User...");
    await db.$executeRawUnsafe(`
      ALTER TABLE \`User\` 
      ADD COLUMN \`tradeTrack\` ENUM('WHOLESALE', 'RETAIL', 'DESIGNER') NULL;
    `);
    console.log("Added tradeTrack column.");
  } else {
    console.log("Column tradeTrack already exists on User.");
  }

  // 2. Table: TradeAccount
  if (!(await tableExists("TradeAccount"))) {
    console.log("Creating TradeAccount table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE \`TradeAccount\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`userId\` VARCHAR(191) NOT NULL UNIQUE,
        \`companyName\` VARCHAR(191) NOT NULL,
        \`businessType\` VARCHAR(191) NOT NULL,
        \`tradeStatus\` ENUM('NONE', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED') NOT NULL DEFAULT 'APPROVED',
        \`track\` ENUM('WHOLESALE', 'RETAIL', 'DESIGNER') NOT NULL DEFAULT 'WHOLESALE',
        \`taxId\` VARCHAR(191) NULL,
        \`website\` VARCHAR(191) NULL,
        \`country\` VARCHAR(191) NOT NULL,
        \`city\` VARCHAR(191) NOT NULL,
        \`currency\` VARCHAR(10) NOT NULL DEFAULT 'USD',
        \`discountPercent\` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
        \`priceMultiplier\` DECIMAL(6, 4) NOT NULL DEFAULT 1.0000,
        \`assignedManager\` VARCHAR(191) NULL,
        \`notes\` TEXT NULL,
        \`approvedAt\` DATETIME(3) NULL,
        \`approvedBy\` VARCHAR(191) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`TradeAccount_tradeStatus_idx\` (\`tradeStatus\`),
        INDEX \`TradeAccount_track_idx\` (\`track\`),
        CONSTRAINT \`TradeAccount_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("Created TradeAccount table.");
  } else {
    console.log("TradeAccount table already exists.");
  }

  // 3. Table: TradeApplication
  if (!(await tableExists("TradeApplication"))) {
    console.log("Creating TradeApplication table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE \`TradeApplication\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`track\` ENUM('WHOLESALE', 'RETAIL', 'DESIGNER') NOT NULL DEFAULT 'WHOLESALE',
        \`status\` ENUM('NONE', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED') NOT NULL DEFAULT 'PENDING',
        \`companyName\` VARCHAR(191) NOT NULL,
        \`businessType\` VARCHAR(191) NOT NULL,
        \`website\` VARCHAR(191) NULL,
        \`country\` VARCHAR(191) NOT NULL,
        \`city\` VARCHAR(191) NOT NULL,
        \`yearsInBusiness\` VARCHAR(191) NULL,
        \`taxId\` VARCHAR(191) NULL,
        \`contactName\` VARCHAR(191) NOT NULL,
        \`contactRole\` VARCHAR(191) NOT NULL,
        \`contactEmail\` VARCHAR(191) NOT NULL,
        \`contactPhone\` VARCHAR(191) NOT NULL,
        \`categoriesOfInterest\` JSON NOT NULL,
        \`estimatedVolume\` VARCHAR(191) NOT NULL,
        \`preferredStyles\` JSON NULL,
        \`customNeeds\` BOOLEAN NOT NULL DEFAULT FALSE,
        \`targetMarkets\` VARCHAR(191) NULL,
        \`hearAboutUs\` VARCHAR(191) NULL,
        \`notes\` TEXT NULL,
        \`adminNotes\` TEXT NULL,
        \`reviewedBy\` VARCHAR(191) NULL,
        \`reviewedAt\` DATETIME(3) NULL,
        \`userId\` VARCHAR(191) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`TradeApplication_status_idx\` (\`status\`),
        INDEX \`TradeApplication_contactEmail_idx\` (\`contactEmail\`),
        INDEX \`TradeApplication_track_idx\` (\`track\`),
        CONSTRAINT \`TradeApplication_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("Created TradeApplication table.");
  } else {
    console.log("TradeApplication table already exists.");
  }

  // 4. Table: RFQ
  if (!(await tableExists("RFQ"))) {
    console.log("Creating RFQ table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE \`RFQ\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`rfqNumber\` VARCHAR(191) NOT NULL UNIQUE,
        \`tradeAccountId\` VARCHAR(191) NOT NULL,
        \`status\` VARCHAR(191) NOT NULL DEFAULT 'SUBMITTED',
        \`totalEstimatedAmount\` DECIMAL(10, 2) NULL,
        \`currency\` VARCHAR(10) NOT NULL DEFAULT 'USD',
        \`notes\` TEXT NULL,
        \`adminNotes\` TEXT NULL,
        \`shippingAddress\` JSON NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`RFQ_tradeAccountId_idx\` (\`tradeAccountId\`),
        INDEX \`RFQ_status_idx\` (\`status\`),
        CONSTRAINT \`RFQ_tradeAccountId_fkey\` FOREIGN KEY (\`tradeAccountId\`) REFERENCES \`TradeAccount\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("Created RFQ table.");
  } else {
    console.log("RFQ table already exists.");
  }

  // 5. Table: RFQItem
  if (!(await tableExists("RFQItem"))) {
    console.log("Creating RFQItem table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE \`RFQItem\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`rfqId\` VARCHAR(191) NOT NULL,
        \`productId\` VARCHAR(191) NULL,
        \`productName\` VARCHAR(191) NOT NULL,
        \`productSlug\` VARCHAR(191) NULL,
        \`productImage\` VARCHAR(500) NULL,
        \`craft\` VARCHAR(191) NULL,
        \`size\` VARCHAR(191) NOT NULL,
        \`color\` VARCHAR(191) NULL,
        \`quantity\` INT NOT NULL DEFAULT 1,
        \`unitPrice\` DECIMAL(10, 2) NULL,
        \`notes\` TEXT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`RFQItem_rfqId_idx\` (\`rfqId\`),
        CONSTRAINT \`RFQItem_rfqId_fkey\` FOREIGN KEY (\`rfqId\`) REFERENCES \`RFQ\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("Created RFQItem table.");
  } else {
    console.log("RFQItem table already exists.");
  }

  // 6. Table: SampleRequest
  if (!(await tableExists("SampleRequest"))) {
    console.log("Creating SampleRequest table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE \`SampleRequest\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`requestNumber\` VARCHAR(191) NOT NULL UNIQUE,
        \`tradeAccountId\` VARCHAR(191) NOT NULL,
        \`status\` VARCHAR(191) NOT NULL DEFAULT 'REQUESTED',
        \`items\` JSON NOT NULL,
        \`shippingName\` VARCHAR(191) NOT NULL,
        \`shippingStreet\` VARCHAR(191) NOT NULL,
        \`shippingCity\` VARCHAR(191) NOT NULL,
        \`shippingState\` VARCHAR(191) NULL,
        \`shippingCountry\` VARCHAR(191) NOT NULL,
        \`shippingZip\` VARCHAR(191) NOT NULL,
        \`shippingPhone\` VARCHAR(191) NOT NULL,
        \`trackingNumber\` VARCHAR(191) NULL,
        \`courier\` VARCHAR(191) NULL,
        \`notes\` TEXT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`SampleRequest_tradeAccountId_idx\` (\`tradeAccountId\`),
        INDEX \`SampleRequest_status_idx\` (\`status\`),
        CONSTRAINT \`SampleRequest_tradeAccountId_fkey\` FOREIGN KEY (\`tradeAccountId\`) REFERENCES \`TradeAccount\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("Created SampleRequest table.");
  } else {
    console.log("SampleRequest table already exists.");
  }

  // 7. Table: TradeDocument
  if (!(await tableExists("TradeDocument"))) {
    console.log("Creating TradeDocument table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE \`TradeDocument\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`title\` VARCHAR(191) NOT NULL,
        \`description\` TEXT NULL,
        \`fileUrl\` VARCHAR(500) NOT NULL,
        \`fileType\` VARCHAR(50) NOT NULL,
        \`category\` VARCHAR(50) NOT NULL,
        \`minTrack\` ENUM('WHOLESALE', 'RETAIL', 'DESIGNER') NULL,
        \`isPublic\` BOOLEAN NOT NULL DEFAULT FALSE,
        \`sortOrder\` INT NOT NULL DEFAULT 0,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`TradeDocument_category_idx\` (\`category\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("Created TradeDocument table.");
  } else {
    console.log("TradeDocument table already exists.");
  }

  // 8. Table: TradeAuditLog
  if (!(await tableExists("TradeAuditLog"))) {
    console.log("Creating TradeAuditLog table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE \`TradeAuditLog\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`entityType\` VARCHAR(50) NOT NULL,
        \`entityId\` VARCHAR(191) NOT NULL,
        \`action\` VARCHAR(50) NOT NULL,
        \`previousState\` JSON NULL,
        \`newState\` JSON NULL,
        \`performedBy\` VARCHAR(191) NOT NULL,
        \`note\` TEXT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`TradeAuditLog_entity_idx\` (\`entityType\`, \`entityId\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("Created TradeAuditLog table.");
  } else {
    console.log("TradeAuditLog table already exists.");
  }

  console.log("=== Trade migration completed successfully! ===");
}

main()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
