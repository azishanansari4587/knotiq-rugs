-- DropForeignKey
ALTER TABLE `TradeAccount` DROP FOREIGN KEY `TradeAccount_userId_fkey`;

-- AlterTable
ALTER TABLE `TradeAccount` ADD COLUMN `agreementAcceptedAt` DATETIME(3) NULL,
    ADD COLUMN `agreementAcceptedBy` VARCHAR(191) NULL,
    ADD COLUMN `agreementVersionAccepted` VARCHAR(191) NULL,
    ADD COLUMN `assignedManagerId` VARCHAR(191) NULL,
    ADD COLUMN `billingAddress` JSON NULL,
    ADD COLUMN `creditLimit` DECIMAL(12, 2) NULL,
    ADD COLUMN `moq` VARCHAR(191) NULL,
    ADD COLUMN `paymentTermsText` VARCHAR(191) NULL,
    ADD COLUMN `portalModules` JSON NULL,
    ADD COLUMN `status` ENUM('APPLIED', 'ACTIVE', 'SUSPENDED', 'CLOSED') NOT NULL DEFAULT 'ACTIVE',
    ADD COLUMN `taxIds` JSON NULL,
    ADD COLUMN `tierId` VARCHAR(191) NULL,
    ADD COLUMN `tradingName` VARCHAR(191) NULL,
    MODIFY `userId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `TradeApplication` ADD COLUMN `appStatus` ENUM('EMAIL_UNVERIFIED', 'PENDING', 'UNDER_REVIEW', 'INFO_REQUESTED', 'WAITLISTED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    ADD COLUMN `applicationNumber` VARCHAR(191) NULL,
    ADD COLUMN `assignedReviewerId` VARCHAR(191) NULL,
    ADD COLUMN `checklist` JSON NULL,
    ADD COLUMN `emailVerifiedAt` DATETIME(3) NULL,
    ADD COLUMN `instagram` VARCHAR(191) NULL,
    ADD COLUMN `internalNotes` TEXT NULL,
    ADD COLUMN `portfolioUrl` VARCHAR(191) NULL,
    ADD COLUMN `postalCode` VARCHAR(191) NULL,
    ADD COLUMN `registrationNumber` VARCHAR(191) NULL,
    ADD COLUMN `streetAddress` VARCHAR(191) NULL,
    ADD COLUMN `tradingName` VARCHAR(191) NULL,
    ADD COLUMN `verificationTokenHash` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `TradeMember` (
    `id` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `role` ENUM('OWNER', 'BUYER', 'FINANCE', 'VIEWER') NOT NULL DEFAULT 'BUYER',
    `status` ENUM('INVITED', 'ACTIVE', 'SUSPENDED', 'REMOVED') NOT NULL DEFAULT 'ACTIVE',
    `title` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `canApproveOrders` BOOLEAN NOT NULL DEFAULT false,
    `spendingLimit` DECIMAL(10, 2) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `TradeMember_userId_idx`(`userId`),
    INDEX `TradeMember_tradeAccountId_idx`(`tradeAccountId`),
    UNIQUE INDEX `TradeMember_tradeAccountId_userId_key`(`tradeAccountId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeInvite` (
    `id` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `role` ENUM('OWNER', 'BUYER', 'FINANCE', 'VIEWER') NOT NULL DEFAULT 'BUYER',
    `tokenHash` VARCHAR(191) NOT NULL,
    `invitedBy` VARCHAR(191) NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `TradeInvite_tokenHash_key`(`tokenHash`),
    INDEX `TradeInvite_email_idx`(`email`),
    INDEX `TradeInvite_tokenHash_idx`(`tokenHash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeAddress` (
    `id` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `recipientName` VARCHAR(191) NOT NULL,
    `companyName` VARCHAR(191) NULL,
    `streetAddress` VARCHAR(191) NOT NULL,
    `apartment` VARCHAR(191) NULL,
    `city` VARCHAR(191) NOT NULL,
    `state` VARCHAR(191) NULL,
    `postalCode` VARCHAR(191) NOT NULL,
    `country` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `deliveryNotes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `TradeAddress_tradeAccountId_idx`(`tradeAccountId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeTier` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `track` ENUM('WHOLESALE', 'RETAIL', 'DESIGNER') NOT NULL,
    `discountPercent` DECIMAL(5, 2) NOT NULL,
    `priceMultiplier` DECIMAL(6, 4) NOT NULL,
    `description` TEXT NULL,
    `moqText` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `TradeTier_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeTierVolumeBreak` (
    `id` VARCHAR(191) NOT NULL,
    `tradeTierId` VARCHAR(191) NOT NULL,
    `minQuantity` INTEGER NOT NULL,
    `discountPercent` DECIMAL(5, 2) NOT NULL,
    `priceMultiplier` DECIMAL(6, 4) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TradeTierVolumeBreak_tradeTierId_idx`(`tradeTierId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeApplicationDocument` (
    `id` VARCHAR(191) NOT NULL,
    `applicationId` VARCHAR(191) NOT NULL,
    `documentType` ENUM('BUSINESS_REGISTRATION', 'TAX_CERTIFICATE', 'RESALE_CERTIFICATE', 'TRADE_LICENSE', 'PORTFOLIO', 'OTHER') NOT NULL DEFAULT 'BUSINESS_REGISTRATION',
    `fileName` VARCHAR(191) NOT NULL,
    `fileUrl` VARCHAR(191) NOT NULL,
    `fileSize` INTEGER NOT NULL,
    `mimeType` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'UPLOADED',
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TradeApplicationDocument_applicationId_idx`(`applicationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeAgreement` (
    `id` VARCHAR(191) NOT NULL,
    `version` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `contentMarkdown` LONGTEXT NOT NULL,
    `effectiveDate` DATETIME(3) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `TradeAgreement_version_key`(`version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeAgreementAcceptance` (
    `id` VARCHAR(191) NOT NULL,
    `agreementId` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `memberId` VARCHAR(191) NULL,
    `acceptedByEmail` VARCHAR(191) NOT NULL,
    `acceptedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,

    INDEX `TradeAgreementAcceptance_tradeAccountId_idx`(`tradeAccountId`),
    INDEX `TradeAgreementAcceptance_agreementId_idx`(`agreementId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Quote` (
    `id` VARCHAR(191) NOT NULL,
    `quoteNumber` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `rfqId` VARCHAR(191) NULL,
    `status` ENUM('DRAFT', 'SENT', 'REVISION_REQUESTED', 'ACCEPTED', 'DECLINED', 'EXPIRED') NOT NULL DEFAULT 'DRAFT',
    `version` INTEGER NOT NULL DEFAULT 1,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `incoterm` VARCHAR(191) NOT NULL DEFAULT 'FOB',
    `shippingMethod` VARCHAR(191) NULL,
    `paymentTerms` VARCHAR(191) NULL,
    `subtotalAmount` DECIMAL(12, 2) NOT NULL,
    `shippingAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `insuranceAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `totalAmount` DECIMAL(12, 2) NOT NULL,
    `leadTimeWeeks` VARCHAR(191) NULL,
    `validUntil` DATETIME(3) NOT NULL,
    `notes` TEXT NULL,
    `internalNotes` TEXT NULL,
    `pdfUrl` VARCHAR(191) NULL,
    `createdBy` VARCHAR(191) NOT NULL,
    `acceptedAt` DATETIME(3) NULL,
    `declinedAt` DATETIME(3) NULL,
    `declineReason` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Quote_quoteNumber_key`(`quoteNumber`),
    UNIQUE INDEX `Quote_rfqId_key`(`rfqId`),
    INDEX `Quote_tradeAccountId_idx`(`tradeAccountId`),
    INDEX `Quote_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `QuoteItem` (
    `id` VARCHAR(191) NOT NULL,
    `quoteId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NULL,
    `productName` VARCHAR(191) NOT NULL,
    `sku` VARCHAR(191) NULL,
    `craft` VARCHAR(191) NULL,
    `material` VARCHAR(191) NULL,
    `size` VARCHAR(191) NOT NULL,
    `shape` VARCHAR(191) NULL,
    `color` VARCHAR(191) NULL,
    `customSpecs` JSON NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `unitRetailPrice` DECIMAL(10, 2) NULL,
    `unitTradePrice` DECIMAL(10, 2) NOT NULL,
    `totalPrice` DECIMAL(12, 2) NOT NULL,
    `leadTimeWeeks` VARCHAR(191) NULL,
    `notes` TEXT NULL,

    INDEX `QuoteItem_quoteId_idx`(`quoteId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `QuoteVersion` (
    `id` VARCHAR(191) NOT NULL,
    `quoteId` VARCHAR(191) NOT NULL,
    `versionNumber` INTEGER NOT NULL,
    `snapshotData` JSON NOT NULL,
    `createdReason` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `QuoteVersion_quoteId_idx`(`quoteId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeOrder` (
    `id` VARCHAR(191) NOT NULL,
    `orderNumber` VARCHAR(191) NOT NULL,
    `buyerPoNumber` VARCHAR(191) NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `quoteId` VARCHAR(191) NULL,
    `status` ENUM('CONFIRMED', 'IN_PRODUCTION', 'QC_INSPECTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'CONFIRMED',
    `currency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `incoterm` VARCHAR(191) NOT NULL DEFAULT 'FOB',
    `subtotalAmount` DECIMAL(12, 2) NOT NULL,
    `shippingAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `totalAmount` DECIMAL(12, 2) NOT NULL,
    `paidAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `shippingAddress` JSON NOT NULL,
    `billingAddress` JSON NULL,
    `strikeOffRequired` BOOLEAN NOT NULL DEFAULT false,
    `strikeOffApproved` BOOLEAN NOT NULL DEFAULT false,
    `strikeOffNotes` TEXT NULL,
    `targetDispatch` DATETIME(3) NULL,
    `confirmedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `TradeOrder_orderNumber_key`(`orderNumber`),
    UNIQUE INDEX `TradeOrder_quoteId_key`(`quoteId`),
    INDEX `TradeOrder_tradeAccountId_idx`(`tradeAccountId`),
    INDEX `TradeOrder_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeOrderItem` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NULL,
    `productName` VARCHAR(191) NOT NULL,
    `sku` VARCHAR(191) NULL,
    `size` VARCHAR(191) NOT NULL,
    `shape` VARCHAR(191) NULL,
    `color` VARCHAR(191) NULL,
    `craft` VARCHAR(191) NULL,
    `material` VARCHAR(191) NULL,
    `customSpecs` JSON NULL,
    `quantity` INTEGER NOT NULL,
    `unitPrice` DECIMAL(10, 2) NOT NULL,
    `totalPrice` DECIMAL(12, 2) NOT NULL,

    INDEX `TradeOrderItem_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeOrderMilestone` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `stage` ENUM('YARN_DYEING', 'LOOM_SETUP', 'WEAVING', 'WASHING_FINISHING', 'STRIKE_OFF_APPROVAL', 'QC_INSPECTION', 'PACKAGING') NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `mediaUrls` JSON NULL,
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TradeOrderMilestone_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeShipment` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `carrier` VARCHAR(191) NOT NULL,
    `trackingNumber` VARCHAR(191) NOT NULL,
    `trackingUrl` VARCHAR(191) NULL,
    `shippingType` VARCHAR(191) NOT NULL DEFAULT 'AIR_EXPRESS',
    `billOfLading` VARCHAR(191) NULL,
    `dispatchedAt` DATETIME(3) NOT NULL,
    `estimatedArrival` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `documents` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `TradeShipment_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Invoice` (
    `id` VARCHAR(191) NOT NULL,
    `invoiceNumber` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NULL,
    `type` ENUM('PROFORMA', 'COMMERCIAL', 'TAX_INVOICE') NOT NULL DEFAULT 'PROFORMA',
    `status` ENUM('DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED') NOT NULL DEFAULT 'ISSUED',
    `currency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `subtotalAmount` DECIMAL(12, 2) NOT NULL,
    `taxAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `shippingAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `totalAmount` DECIMAL(12, 2) NOT NULL,
    `amountPaid` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `balanceDue` DECIMAL(12, 2) NOT NULL,
    `bankDetails` JSON NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `issuedDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `pdfUrl` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Invoice_invoiceNumber_key`(`invoiceNumber`),
    INDEX `Invoice_tradeAccountId_idx`(`tradeAccountId`),
    INDEX `Invoice_orderId_idx`(`orderId`),
    INDEX `Invoice_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Payment` (
    `id` VARCHAR(191) NOT NULL,
    `invoiceId` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `paymentMethod` VARCHAR(191) NOT NULL DEFAULT 'WIRE_TRANSFER',
    `referenceNumber` VARCHAR(191) NOT NULL,
    `proofFileUrl` VARCHAR(191) NULL,
    `status` ENUM('PENDING_VERIFICATION', 'CONFIRMED', 'REJECTED') NOT NULL DEFAULT 'PENDING_VERIFICATION',
    `confirmedBy` VARCHAR(191) NULL,
    `confirmedAt` DATETIME(3) NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Payment_invoiceId_idx`(`invoiceId`),
    INDEX `Payment_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeHold` (
    `id` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `variantId` VARCHAR(191) NULL,
    `clientLabel` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'EXPIRED', 'CONVERTED_TO_ORDER', 'RELEASED') NOT NULL DEFAULT 'ACTIVE',
    `expiresAt` DATETIME(3) NOT NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TradeHold_tradeAccountId_idx`(`tradeAccountId`),
    INDEX `TradeHold_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeMemo` (
    `id` VARCHAR(191) NOT NULL,
    `memoNumber` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `variantId` VARCHAR(191) NULL,
    `rugDetails` JSON NOT NULL,
    `status` ENUM('DISPATCHED', 'ACTIVE_LOAN', 'RETURN_REQUESTED', 'RETURNED', 'CONVERTED_TO_PURCHASE', 'OVERDUE') NOT NULL DEFAULT 'ACTIVE_LOAN',
    `dispatchDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `returnDueDate` DATETIME(3) NOT NULL,
    `returnedDate` DATETIME(3) NULL,
    `trackingNumber` VARCHAR(191) NULL,
    `courier` VARCHAR(191) NULL,
    `conditionNotes` TEXT NULL,
    `depositAmount` DECIMAL(10, 2) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `TradeMemo_memoNumber_key`(`memoNumber`),
    INDEX `TradeMemo_tradeAccountId_idx`(`tradeAccountId`),
    INDEX `TradeMemo_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeProject` (
    `id` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `clientName` VARCHAR(191) NULL,
    `notes` TEXT NULL,
    `shareToken` VARCHAR(191) NULL,
    `isShareable` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `TradeProject_shareToken_key`(`shareToken`),
    INDEX `TradeProject_tradeAccountId_idx`(`tradeAccountId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeProjectItem` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `variantId` VARCHAR(191) NULL,
    `roomLabel` VARCHAR(191) NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TradeProjectItem_projectId_idx`(`projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TradeMessage` (
    `id` VARCHAR(191) NOT NULL,
    `tradeAccountId` VARCHAR(191) NOT NULL,
    `senderId` VARCHAR(191) NOT NULL,
    `senderRole` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(191) NULL,
    `content` TEXT NOT NULL,
    `attachments` JSON NULL,
    `quoteId` VARCHAR(191) NULL,
    `orderId` VARCHAR(191) NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TradeMessage_tradeAccountId_idx`(`tradeAccountId`),
    INDEX `TradeMessage_quoteId_idx`(`quoteId`),
    INDEX `TradeMessage_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `TradeAccount_status_idx` ON `TradeAccount`(`status`);

-- CreateIndex
CREATE INDEX `TradeAccount_tierId_idx` ON `TradeAccount`(`tierId`);

-- CreateIndex
CREATE UNIQUE INDEX `TradeApplication_applicationNumber_key` ON `TradeApplication`(`applicationNumber`);

-- CreateIndex
CREATE INDEX `TradeApplication_appStatus_idx` ON `TradeApplication`(`appStatus`);

-- AddForeignKey
ALTER TABLE `TradeAccount` ADD CONSTRAINT `TradeAccount_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeAccount` ADD CONSTRAINT `TradeAccount_tierId_fkey` FOREIGN KEY (`tierId`) REFERENCES `TradeTier`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeMember` ADD CONSTRAINT `TradeMember_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeMember` ADD CONSTRAINT `TradeMember_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeInvite` ADD CONSTRAINT `TradeInvite_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeAddress` ADD CONSTRAINT `TradeAddress_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeTierVolumeBreak` ADD CONSTRAINT `TradeTierVolumeBreak_tradeTierId_fkey` FOREIGN KEY (`tradeTierId`) REFERENCES `TradeTier`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeApplicationDocument` ADD CONSTRAINT `TradeApplicationDocument_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `TradeApplication`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeAgreementAcceptance` ADD CONSTRAINT `TradeAgreementAcceptance_agreementId_fkey` FOREIGN KEY (`agreementId`) REFERENCES `TradeAgreement`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeAgreementAcceptance` ADD CONSTRAINT `TradeAgreementAcceptance_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeAgreementAcceptance` ADD CONSTRAINT `TradeAgreementAcceptance_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `TradeMember`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Quote` ADD CONSTRAINT `Quote_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Quote` ADD CONSTRAINT `Quote_rfqId_fkey` FOREIGN KEY (`rfqId`) REFERENCES `RFQ`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuoteItem` ADD CONSTRAINT `QuoteItem_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `Quote`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuoteVersion` ADD CONSTRAINT `QuoteVersion_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `Quote`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeOrder` ADD CONSTRAINT `TradeOrder_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeOrder` ADD CONSTRAINT `TradeOrder_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `Quote`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeOrderItem` ADD CONSTRAINT `TradeOrderItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `TradeOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeOrderMilestone` ADD CONSTRAINT `TradeOrderMilestone_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `TradeOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeShipment` ADD CONSTRAINT `TradeShipment_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `TradeOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Invoice` ADD CONSTRAINT `Invoice_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Invoice` ADD CONSTRAINT `Invoice_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `TradeOrder`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_invoiceId_fkey` FOREIGN KEY (`invoiceId`) REFERENCES `Invoice`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeHold` ADD CONSTRAINT `TradeHold_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeMemo` ADD CONSTRAINT `TradeMemo_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeProject` ADD CONSTRAINT `TradeProject_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeProjectItem` ADD CONSTRAINT `TradeProjectItem_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `TradeProject`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TradeMessage` ADD CONSTRAINT `TradeMessage_tradeAccountId_fkey` FOREIGN KEY (`tradeAccountId`) REFERENCES `TradeAccount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
