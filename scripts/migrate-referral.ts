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
  console.log("=== Starting Referral & Influencer Program Database Migration ===");

  // 1. Extend Coupon with isReferral flag
  console.log("Checking Coupon.isReferral column...");
  if (!(await columnExists("Coupon", "isReferral"))) {
    console.log("Adding isReferral to Coupon table...");
    await db.$executeRawUnsafe(`
      ALTER TABLE \`Coupon\`
      ADD COLUMN \`isReferral\` BOOLEAN NOT NULL DEFAULT FALSE;
    `);
    console.log("✔ Added isReferral column to Coupon.");
  } else {
    console.log("✔ Column Coupon.isReferral already exists.");
  }

  // 2. Table: Referrer
  if (!(await tableExists("Referrer"))) {
    console.log("Creating Referrer table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`Referrer\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`name\` VARCHAR(191) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`phone\` VARCHAR(191) NOT NULL,
        \`whatsappOptIn\` BOOLEAN NOT NULL DEFAULT TRUE,
        \`whatsappOptInAt\` DATETIME(3) NULL,
        \`country\` VARCHAR(191) NULL DEFAULT 'India',
        \`type\` ENUM('INFLUENCER', 'CUSTOMER', 'PARTNER', 'DESIGNER') NOT NULL DEFAULT 'INFLUENCER',
        \`socialLinks\` JSON NULL,
        \`status\` ENUM('PENDING', 'ACTIVE', 'PAUSED', 'TERMINATED') NOT NULL DEFAULT 'PENDING',
        \`payoutMethod\` VARCHAR(191) NULL,
        \`payoutDetails\` TEXT NULL,
        \`taxInfo\` TEXT NULL,
        \`notes\` TEXT NULL,
        \`userId\` VARCHAR(191) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL,
        UNIQUE INDEX \`Referrer_email_key\`(\`email\`),
        UNIQUE INDEX \`Referrer_userId_key\`(\`userId\`),
        INDEX \`Referrer_status_idx\`(\`status\`),
        INDEX \`Referrer_email_idx\`(\`email\`),
        INDEX \`Referrer_phone_idx\`(\`phone\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`Referrer_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created Referrer table.");
  } else {
    console.log("✔ Table Referrer already exists.");
  }

  // 3. Table: ReferralCode
  if (!(await tableExists("ReferralCode"))) {
    console.log("Creating ReferralCode table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`ReferralCode\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`code\` VARCHAR(191) NOT NULL,
        \`referrerId\` VARCHAR(191) NOT NULL,
        \`couponId\` VARCHAR(191) NOT NULL,
        \`buyerDiscountPct\` DECIMAL(5, 2) NOT NULL DEFAULT 10.00,
        \`commissionPct\` DECIMAL(5, 2) NOT NULL DEFAULT 15.00,
        \`rules\` JSON NULL,
        \`isActive\` BOOLEAN NOT NULL DEFAULT TRUE,
        \`usageCount\` INT NOT NULL DEFAULT 0,
        \`totalUsageLimit\` INT NULL,
        \`startsAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`endsAt\` DATETIME(3) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL,
        UNIQUE INDEX \`ReferralCode_code_key\`(\`code\`),
        UNIQUE INDEX \`ReferralCode_couponId_key\`(\`couponId\`),
        INDEX \`ReferralCode_code_isActive_idx\`(\`code\`, \`isActive\`),
        INDEX \`ReferralCode_referrerId_idx\`(\`referrerId\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`ReferralCode_referrerId_fkey\` FOREIGN KEY (\`referrerId\`) REFERENCES \`Referrer\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT \`ReferralCode_couponId_fkey\` FOREIGN KEY (\`couponId\`) REFERENCES \`Coupon\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created ReferralCode table.");
  } else {
    console.log("✔ Table ReferralCode already exists.");
  }

  // 4. Table: ReferralAttribution
  if (!(await tableExists("ReferralAttribution"))) {
    console.log("Creating ReferralAttribution table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`ReferralAttribution\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`orderId\` VARCHAR(191) NOT NULL,
        \`referralCodeId\` VARCHAR(191) NOT NULL,
        \`referrerId\` VARCHAR(191) NOT NULL,
        \`buyerEmail\` VARCHAR(191) NULL,
        \`buyerUserId\` VARCHAR(191) NULL,
        \`source\` ENUM('LINK', 'MANUAL') NOT NULL DEFAULT 'MANUAL',
        \`clickId\` VARCHAR(191) NULL,
        \`discountAmount\` DECIMAL(12, 2) NOT NULL,
        \`commissionBase\` DECIMAL(12, 2) NOT NULL,
        \`commissionAmount\` DECIMAL(12, 2) NOT NULL,
        \`commissionBaseInr\` DECIMAL(12, 2) NOT NULL,
        \`commissionAmountInr\` DECIMAL(12, 2) NOT NULL,
        \`currency\` VARCHAR(191) NOT NULL,
        \`fxRate\` DECIMAL(12, 6) NOT NULL DEFAULT 1.000000,
        \`status\` ENUM('PENDING', 'APPROVED', 'PAID', 'REVERSED') NOT NULL DEFAULT 'PENDING',
        \`flags\` JSON NULL,
        \`approvedAt\` DATETIME(3) NULL,
        \`approvalDueDate\` DATETIME(3) NULL,
        \`paidAt\` DATETIME(3) NULL,
        \`reversedAt\` DATETIME(3) NULL,
        \`reversalReason\` TEXT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL,
        UNIQUE INDEX \`ReferralAttribution_orderId_key\`(\`orderId\`),
        INDEX \`ReferralAttribution_referrerId_status_idx\`(\`referrerId\`, \`status\`),
        INDEX \`ReferralAttribution_referralCodeId_idx\`(\`referralCodeId\`),
        INDEX \`ReferralAttribution_status_approvalDueDate_idx\`(\`status\`, \`approvalDueDate\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`ReferralAttribution_orderId_fkey\` FOREIGN KEY (\`orderId\`) REFERENCES \`Order\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT \`ReferralAttribution_referralCodeId_fkey\` FOREIGN KEY (\`referralCodeId\`) REFERENCES \`ReferralCode\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE,
        CONSTRAINT \`ReferralAttribution_referrerId_fkey\` FOREIGN KEY (\`referrerId\`) REFERENCES \`Referrer\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created ReferralAttribution table.");
  } else {
    console.log("✔ Table ReferralAttribution already exists.");
  }

  // 5. Table: Payout
  if (!(await tableExists("Payout"))) {
    console.log("Creating Payout table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`Payout\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`payoutNumber\` INT NOT NULL AUTO_INCREMENT,
        \`referrerId\` VARCHAR(191) NOT NULL,
        \`amount\` DECIMAL(12, 2) NOT NULL,
        \`amountInr\` DECIMAL(12, 2) NOT NULL,
        \`currency\` VARCHAR(191) NOT NULL DEFAULT 'INR',
        \`method\` VARCHAR(191) NOT NULL,
        \`reference\` VARCHAR(191) NOT NULL,
        \`status\` VARCHAR(191) NOT NULL DEFAULT 'PAID',
        \`note\` TEXT NULL,
        \`paidAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`paidBy\` VARCHAR(191) NOT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        UNIQUE INDEX \`Payout_payoutNumber_key\`(\`payoutNumber\`),
        INDEX \`Payout_referrerId_paidAt_idx\`(\`referrerId\`, \`paidAt\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`Payout_referrerId_fkey\` FOREIGN KEY (\`referrerId\`) REFERENCES \`Referrer\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created Payout table.");
  } else {
    console.log("✔ Table Payout already exists.");
  }

  // 6. Table: CommissionLedger
  if (!(await tableExists("CommissionLedger"))) {
    console.log("Creating CommissionLedger table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`CommissionLedger\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`referrerId\` VARCHAR(191) NOT NULL,
        \`attributionId\` VARCHAR(191) NULL,
        \`orderId\` VARCHAR(191) NULL,
        \`payoutId\` VARCHAR(191) NULL,
        \`type\` ENUM('ACCRUAL', 'APPROVAL', 'PAYOUT', 'REVERSAL', 'ADJUSTMENT') NOT NULL,
        \`amount\` DECIMAL(12, 2) NOT NULL,
        \`amountInr\` DECIMAL(12, 2) NOT NULL,
        \`currency\` VARCHAR(191) NOT NULL,
        \`runningBalanceInr\` DECIMAL(12, 2) NOT NULL,
        \`reason\` VARCHAR(255) NOT NULL,
        \`metadata\` JSON NULL,
        \`createdBy\` VARCHAR(191) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        INDEX \`CommissionLedger_referrerId_createdAt_idx\`(\`referrerId\`, \`createdAt\`),
        INDEX \`CommissionLedger_attributionId_idx\`(\`attributionId\`),
        INDEX \`CommissionLedger_payoutId_idx\`(\`payoutId\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`CommissionLedger_referrerId_fkey\` FOREIGN KEY (\`referrerId\`) REFERENCES \`Referrer\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT \`CommissionLedger_attributionId_fkey\` FOREIGN KEY (\`attributionId\`) REFERENCES \`ReferralAttribution\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT \`CommissionLedger_payoutId_fkey\` FOREIGN KEY (\`payoutId\`) REFERENCES \`Payout\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created CommissionLedger table.");
  } else {
    console.log("✔ Table CommissionLedger already exists.");
  }

  // 7. Table: ReferralClick
  if (!(await tableExists("ReferralClick"))) {
    console.log("Creating ReferralClick table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`ReferralClick\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`referralCodeId\` VARCHAR(191) NOT NULL,
        \`code\` VARCHAR(191) NOT NULL,
        \`ipHash\` VARCHAR(191) NULL,
        \`userAgentFamily\` VARCHAR(191) NULL,
        \`country\` VARCHAR(191) NULL,
        \`landingPath\` VARCHAR(191) NOT NULL DEFAULT '/',
        \`converted\` BOOLEAN NOT NULL DEFAULT FALSE,
        \`convertedOrderId\` VARCHAR(191) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        INDEX \`ReferralClick_referralCodeId_createdAt_idx\`(\`referralCodeId\`, \`createdAt\`),
        INDEX \`ReferralClick_code_createdAt_idx\`(\`code\`, \`createdAt\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`ReferralClick_referralCodeId_fkey\` FOREIGN KEY (\`referralCodeId\`) REFERENCES \`ReferralCode\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created ReferralClick table.");
  } else {
    console.log("✔ Table ReferralClick already exists.");
  }

  // 8. Table: ReferralNotification
  if (!(await tableExists("ReferralNotification"))) {
    console.log("Creating ReferralNotification table...");
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`ReferralNotification\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`referrerId\` VARCHAR(191) NOT NULL,
        \`orderId\` VARCHAR(191) NULL,
        \`channel\` ENUM('EMAIL', 'WHATSAPP') NOT NULL,
        \`event\` VARCHAR(191) NOT NULL,
        \`dedupeKey\` VARCHAR(191) NOT NULL,
        \`recipient\` VARCHAR(191) NOT NULL,
        \`status\` ENUM('QUEUED', 'SENT', 'FAILED', 'SKIPPED') NOT NULL DEFAULT 'QUEUED',
        \`providerMessageId\` VARCHAR(191) NULL,
        \`payload\` JSON NULL,
        \`error\` TEXT NULL,
        \`retryCount\` INT NOT NULL DEFAULT 0,
        \`sentAt\` DATETIME(3) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL,
        UNIQUE INDEX \`ReferralNotification_dedupeKey_key\`(\`dedupeKey\`),
        INDEX \`ReferralNotification_referrerId_createdAt_idx\`(\`referrerId\`, \`createdAt\`),
        INDEX \`ReferralNotification_status_retryCount_idx\`(\`status\`, \`retryCount\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`ReferralNotification_referrerId_fkey\` FOREIGN KEY (\`referrerId\`) REFERENCES \`Referrer\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);
    console.log("✔ Created ReferralNotification table.");
  } else {
    console.log("✔ Table ReferralNotification already exists.");
  }

  console.log("=== All Referral Tables & Columns Migrated Successfully! ===");
}

main()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
    process.exit(0);
  });

