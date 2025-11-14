/*
  Warnings:

  - You are about to alter the column `role` on the `user` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(1))` to `Enum(EnumId(0))`.

*/
-- AlterTable
ALTER TABLE `user` ADD COLUMN `createdBy` VARCHAR(191) NULL,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `mobileNumber` VARCHAR(191) NULL,
    ADD COLUMN `rank` VARCHAR(191) NULL,
    MODIFY `role` ENUM('LEAD_MANAGER', 'MANAGER', 'WAITER', 'CHEF') NOT NULL DEFAULT 'WAITER';
