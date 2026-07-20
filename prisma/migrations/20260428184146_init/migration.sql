/*
  Warnings:

  - You are about to drop the `sessao` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `subsessao` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `subsessao_anexo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `usuario_subsessao` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "sessao" DROP CONSTRAINT "sessao_cursoId_fkey";

-- DropForeignKey
ALTER TABLE "subsessao" DROP CONSTRAINT "subsessao_sessaoId_fkey";

-- DropForeignKey
ALTER TABLE "subsessao_anexo" DROP CONSTRAINT "subsessao_anexo_subsessaoId_fkey";

-- DropForeignKey
ALTER TABLE "usuario_subsessao" DROP CONSTRAINT "usuario_subsessao_subsessaoId_fkey";

-- DropTable
DROP TABLE "sessao";

-- DropTable
DROP TABLE "subsessao";

-- DropTable
DROP TABLE "subsessao_anexo";

-- DropTable
DROP TABLE "usuario_subsessao";

-- CreateTable
CREATE TABLE "secao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "cursoId" INTEGER NOT NULL,

    CONSTRAINT "secao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subsecao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "tempo" INTEGER NOT NULL,
    "secaoId" INTEGER NOT NULL,

    CONSTRAINT "subsecao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subsecao_anexo" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "tipoArquivo" TEXT,
    "subsecaoId" INTEGER NOT NULL,

    CONSTRAINT "subsecao_anexo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuario_subsecao" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "subsecaoId" INTEGER NOT NULL,
    "concluido" BOOLEAN NOT NULL DEFAULT false,
    "concluidoEm" TIMESTAMP(3),

    CONSTRAINT "usuario_subsecao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "secao_cursoId_ordem_key" ON "secao"("cursoId", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "subsecao_secaoId_ordem_key" ON "subsecao"("secaoId", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_subsecao_usuarioId_subsecaoId_key" ON "usuario_subsecao"("usuarioId", "subsecaoId");

-- AddForeignKey
ALTER TABLE "secao" ADD CONSTRAINT "secao_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subsecao" ADD CONSTRAINT "subsecao_secaoId_fkey" FOREIGN KEY ("secaoId") REFERENCES "secao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subsecao_anexo" ADD CONSTRAINT "subsecao_anexo_subsecaoId_fkey" FOREIGN KEY ("subsecaoId") REFERENCES "subsecao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_subsecao" ADD CONSTRAINT "usuario_subsecao_subsecaoId_fkey" FOREIGN KEY ("subsecaoId") REFERENCES "subsecao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
