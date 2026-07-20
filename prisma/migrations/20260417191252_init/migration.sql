/*
  Warnings:

  - Added the required column `setor` to the `curso` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "curso" ADD COLUMN     "setor" TEXT NOT NULL;
