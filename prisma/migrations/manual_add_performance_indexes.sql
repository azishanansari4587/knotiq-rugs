-- Performance Optimization Indexes Migration
-- Run this SQL directly in your Hostinger MySQL database

-- Product table indexes
CREATE INDEX `Product_categoryId_isArchived_isFeatured_idx` ON `Product`(`categoryId`, `isArchived`, `isFeatured`);
CREATE INDEX `Product_collectionId_isArchived_idx` ON `Product`(`collectionId`, `isArchived`);
CREATE INDEX `Product_createdAt_idx` ON `Product`(`createdAt`);

-- ProductVariant table indexes
CREATE INDEX `ProductVariant_productId_color_idx` ON `ProductVariant`(`productId`, `color`);
CREATE INDEX `ProductVariant_productId_size_idx` ON `ProductVariant`(`productId`, `size`);
CREATE INDEX `ProductVariant_productId_stock_idx` ON `ProductVariant`(`productId`, `stock`);

-- ProductSpecification table indexes
CREATE INDEX `ProductSpecification_productId_name_value_idx` ON `ProductSpecification`(`productId`, `name`, `value`);
