-- DropForeignKey
ALTER TABLE `TradeAccount` DROP FOREIGN KEY `TradeAccount_userId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeAccount` DROP FOREIGN KEY `TradeAccount_tierId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeMember` DROP FOREIGN KEY `TradeMember_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeMember` DROP FOREIGN KEY `TradeMember_userId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeInvite` DROP FOREIGN KEY `TradeInvite_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeAddress` DROP FOREIGN KEY `TradeAddress_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeTierVolumeBreak` DROP FOREIGN KEY `TradeTierVolumeBreak_tradeTierId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeApplicationDocument` DROP FOREIGN KEY `TradeApplicationDocument_applicationId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeAgreementAcceptance` DROP FOREIGN KEY `TradeAgreementAcceptance_agreementId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeAgreementAcceptance` DROP FOREIGN KEY `TradeAgreementAcceptance_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeAgreementAcceptance` DROP FOREIGN KEY `TradeAgreementAcceptance_memberId_fkey`;

-- DropForeignKey
ALTER TABLE `Quote` DROP FOREIGN KEY `Quote_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `Quote` DROP FOREIGN KEY `Quote_rfqId_fkey`;

-- DropForeignKey
ALTER TABLE `QuoteItem` DROP FOREIGN KEY `QuoteItem_quoteId_fkey`;

-- DropForeignKey
ALTER TABLE `QuoteVersion` DROP FOREIGN KEY `QuoteVersion_quoteId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeOrder` DROP FOREIGN KEY `TradeOrder_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeOrder` DROP FOREIGN KEY `TradeOrder_quoteId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeOrderItem` DROP FOREIGN KEY `TradeOrderItem_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeOrderMilestone` DROP FOREIGN KEY `TradeOrderMilestone_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeShipment` DROP FOREIGN KEY `TradeShipment_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `Invoice` DROP FOREIGN KEY `Invoice_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `Invoice` DROP FOREIGN KEY `Invoice_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_invoiceId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeHold` DROP FOREIGN KEY `TradeHold_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeMemo` DROP FOREIGN KEY `TradeMemo_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeProject` DROP FOREIGN KEY `TradeProject_tradeAccountId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeProjectItem` DROP FOREIGN KEY `TradeProjectItem_projectId_fkey`;

-- DropForeignKey
ALTER TABLE `TradeMessage` DROP FOREIGN KEY `TradeMessage_tradeAccountId_fkey`;

-- DropIndex
DROP INDEX `TradeAccount_status_idx` ON `TradeAccount`;

-- DropIndex
DROP INDEX `TradeApplication_applicationNumber_key` ON `TradeApplication`;

-- DropIndex
DROP INDEX `TradeApplication_appStatus_idx` ON `TradeApplication`;

-- AlterTable
ALTER TABLE `Product` MODIFY `availableShapes` longtext NULL,
    MODIFY `options` longtext NULL,
    MODIFY `dominantColors` longtext NULL,
    MODIFY `slugHistory` longtext NULL,
    MODIFY `tags` longtext NULL,
    MODIFY `faq` longtext NULL,
    MODIFY `shippingReturnsDetails` longtext NULL,
    MODIFY `externalListings` longtext NULL;

-- AlterTable
ALTER TABLE `RugCustomization` MODIFY `originalColors` longtext NOT NULL,
    MODIFY `customizedColors` longtext NOT NULL;

-- AlterTable
ALTER TABLE `Project` MODIFY `gallery` longtext NOT NULL;

-- AlterTable
ALTER TABLE `CustomInquiry` MODIFY `inspirationImages` longtext NULL;

-- AlterTable
ALTER TABLE `WholesaleInquiry` MODIFY `items` longtext NOT NULL,
    MODIFY `userInfo` longtext NOT NULL;

-- AlterTable
ALTER TABLE `Settings` MODIFY `socialLinks` longtext NULL;

-- AlterTable
ALTER TABLE `Visitor` MODIFY `viewedProducts` longtext NOT NULL;

-- AlterTable
ALTER TABLE `PaymentMethod` MODIFY `credentials` longtext NULL;

-- AlterTable
ALTER TABLE `BlogPost` MODIFY `tags` longtext NULL;

-- AlterTable
ALTER TABLE `Offer` MODIFY `productIds` longtext NULL,
    MODIFY `collectionIds` longtext NULL;

-- AlterTable
ALTER TABLE `TradeAccount` DROP COLUMN `agreementAcceptedAt`,
    DROP COLUMN `agreementAcceptedBy`,
    DROP COLUMN `agreementVersionAccepted`,
    DROP COLUMN `assignedManagerId`,
    DROP COLUMN `billingAddress`,
    DROP COLUMN `creditLimit`,
    DROP COLUMN `moq`,
    DROP COLUMN `paymentTermsText`,
    DROP COLUMN `portalModules`,
    DROP COLUMN `status`,
    DROP COLUMN `taxIds`,
    DROP COLUMN `tierId`,
    DROP COLUMN `tradingName`,
    MODIFY `userId` varchar(191) NOT NULL;

-- AlterTable
ALTER TABLE `TradeApplication` DROP COLUMN `appStatus`,
    DROP COLUMN `applicationNumber`,
    DROP COLUMN `assignedReviewerId`,
    DROP COLUMN `checklist`,
    DROP COLUMN `emailVerifiedAt`,
    DROP COLUMN `instagram`,
    DROP COLUMN `internalNotes`,
    DROP COLUMN `portfolioUrl`,
    DROP COLUMN `postalCode`,
    DROP COLUMN `registrationNumber`,
    DROP COLUMN `streetAddress`,
    DROP COLUMN `tradingName`,
    DROP COLUMN `verificationTokenHash`,
    MODIFY `categoriesOfInterest` longtext NOT NULL,
    MODIFY `preferredStyles` longtext NULL;

-- AlterTable
ALTER TABLE `RFQ` MODIFY `shippingAddress` longtext NULL;

-- AlterTable
ALTER TABLE `SampleRequest` MODIFY `items` longtext NOT NULL;

-- AlterTable
ALTER TABLE `TradeAuditLog` MODIFY `previousState` longtext NULL,
    MODIFY `newState` longtext NULL;

-- DropTable
DROP TABLE `TradeMember`;

-- DropTable
DROP TABLE `TradeInvite`;

-- DropTable
DROP TABLE `TradeAddress`;

-- DropTable
DROP TABLE `TradeTier`;

-- DropTable
DROP TABLE `TradeTierVolumeBreak`;

-- DropTable
DROP TABLE `TradeApplicationDocument`;

-- DropTable
DROP TABLE `TradeAgreement`;

-- DropTable
DROP TABLE `TradeAgreementAcceptance`;

-- DropTable
DROP TABLE `Quote`;

-- DropTable
DROP TABLE `QuoteItem`;

-- DropTable
DROP TABLE `QuoteVersion`;

-- DropTable
DROP TABLE `TradeOrder`;

-- DropTable
DROP TABLE `TradeOrderItem`;

-- DropTable
DROP TABLE `TradeOrderMilestone`;

-- DropTable
DROP TABLE `TradeShipment`;

-- DropTable
DROP TABLE `Invoice`;

-- DropTable
DROP TABLE `Payment`;

-- DropTable
DROP TABLE `TradeHold`;

-- DropTable
DROP TABLE `TradeMemo`;

-- DropTable
DROP TABLE `TradeProject`;

-- DropTable
DROP TABLE `TradeProjectItem`;

-- DropTable
DROP TABLE `TradeMessage`;

-- CreateIndex
CREATE INDEX `TradeApplication_userId_fkey` ON `TradeApplication`(`userId` ASC);

-- AddForeignKey
ALTER TABLE `TradeAccount` ADD CONSTRAINT `TradeAccount_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
