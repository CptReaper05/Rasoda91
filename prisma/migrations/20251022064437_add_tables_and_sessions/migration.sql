/*
  Warnings:

  - Made the column `tableNumber` on table `order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `customerName` on table `order` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `order` ADD COLUMN `customerPhone` VARCHAR(191) NULL,
    ADD COLUMN `isBilled` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `sessionId` VARCHAR(191) NULL,
    ADD COLUMN `tableId` VARCHAR(191) NULL,
    MODIFY `tableNumber` VARCHAR(191) NOT NULL,
    MODIFY `customerName` VARCHAR(191) NOT NULL;

-- CreateTable
CREATE TABLE `Table` (
    `id` VARCHAR(191) NOT NULL,
    `tableNumber` VARCHAR(191) NOT NULL,
    `capacity` INTEGER NOT NULL DEFAULT 4,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Table_tableNumber_key`(`tableNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Order_tableNumber_customerName_sessionId_idx` ON `Order`(`tableNumber`, `customerName`, `sessionId`);

-- CreateIndex
CREATE INDEX `Order_sessionId_idx` ON `Order`(`sessionId`);

-- AddForeignKey
ALTER TABLE `Order` ADD CONSTRAINT `Order_tableId_fkey` FOREIGN KEY (`tableId`) REFERENCES `Table`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
