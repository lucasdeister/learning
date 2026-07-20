/*
  Warnings:

  - You are about to drop the column `imagemUrl` on the `curso` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "curso" DROP COLUMN "imagemUrl",
ADD COLUMN     "url_img" TEXT;
