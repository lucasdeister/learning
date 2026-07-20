/*
  Warnings:

  - You are about to drop the column `cursoId` on the `secao` table. All the data in the column will be lost.
  - You are about to drop the column `cursoId` on the `usuario_curso` table. All the data in the column will be lost.
  - You are about to drop the column `usuarioId` on the `usuario_curso` table. All the data in the column will be lost.
  - You are about to drop the column `usuarioId` on the `usuario_subsecao` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[id_curso,ordem]` on the table `secao` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id_usuario,id_curso]` on the table `usuario_curso` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id_usuario,subsecaoId]` on the table `usuario_subsecao` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `id_curso` to the `secao` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_curso` to the `usuario_curso` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_usuario` to the `usuario_curso` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_usuario` to the `usuario_subsecao` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "secao" DROP CONSTRAINT "secao_cursoId_fkey";

-- DropForeignKey
ALTER TABLE "usuario_curso" DROP CONSTRAINT "usuario_curso_cursoId_fkey";

-- DropIndex
DROP INDEX "secao_cursoId_ordem_key";

-- DropIndex
DROP INDEX "usuario_curso_usuarioId_cursoId_key";

-- DropIndex
DROP INDEX "usuario_subsecao_usuarioId_subsecaoId_key";

-- AlterTable
ALTER TABLE "secao" DROP COLUMN "cursoId",
ADD COLUMN     "id_curso" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "usuario_curso" DROP COLUMN "cursoId",
DROP COLUMN "usuarioId",
ADD COLUMN     "id_curso" INTEGER NOT NULL,
ADD COLUMN     "id_usuario" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "usuario_subsecao" DROP COLUMN "usuarioId",
ADD COLUMN     "id_usuario" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "secao_id_curso_ordem_key" ON "secao"("id_curso", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_curso_id_usuario_id_curso_key" ON "usuario_curso"("id_usuario", "id_curso");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_subsecao_id_usuario_subsecaoId_key" ON "usuario_subsecao"("id_usuario", "subsecaoId");

-- AddForeignKey
ALTER TABLE "secao" ADD CONSTRAINT "secao_id_curso_fkey" FOREIGN KEY ("id_curso") REFERENCES "curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_curso" ADD CONSTRAINT "usuario_curso_id_curso_fkey" FOREIGN KEY ("id_curso") REFERENCES "curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;
