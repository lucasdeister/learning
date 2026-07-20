/*
  Warnings:

  - You are about to drop the column `tipo` on the `subsessao` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "subsessao" DROP COLUMN "tipo";

-- DropEnum
DROP TYPE "TipoSubsessao";
