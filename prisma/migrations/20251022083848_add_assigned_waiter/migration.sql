-- AlterTable
ALTER TABLE `order` ADD COLUMN `assignedWaiterId` VARCHAR(191) NULL,
    ADD COLUMN `assignedWaiterName` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `settings` MODIFY `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    MODIFY `currencySymbol` VARCHAR(191) NOT NULL DEFAULT '₹';

-- CreateIndex
CREATE INDEX `Order_status_assignedWaiterId_idx` ON `Order`(`status`, `assignedWaiterId`);
