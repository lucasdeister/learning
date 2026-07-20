-- CreateTable
CREATE TABLE "formulario_pergunta" (
    "id" SERIAL NOT NULL,
    "texto" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "resposta" TEXT NOT NULL,
    "formularioId" INTEGER NOT NULL,

    CONSTRAINT "formulario_pergunta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "formulario_pergunta_formularioId_ordem_key" ON "formulario_pergunta"("formularioId", "ordem");

-- AddForeignKey
ALTER TABLE "formulario_pergunta" ADD CONSTRAINT "formulario_pergunta_formularioId_fkey" FOREIGN KEY ("formularioId") REFERENCES "formulario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed one question per existing form using the previous single-question columns.
INSERT INTO "formulario_pergunta" ("texto", "ordem", "resposta", "formularioId")
SELECT "pergunta", 1, "resposta", "id"
FROM "formulario";

-- AlterTable
ALTER TABLE "formulario_alternativa" ADD COLUMN "perguntaId" INTEGER;

-- Move existing alternatives to the generated question.
UPDATE "formulario_alternativa" alternativa
SET "perguntaId" = pergunta."id"
FROM "formulario_pergunta" pergunta
WHERE alternativa."formularioId" = pergunta."formularioId";

-- DropForeignKey
ALTER TABLE "formulario_alternativa" DROP CONSTRAINT "formulario_alternativa_formularioId_fkey";

-- DropIndex
DROP INDEX "formulario_alternativa_formularioId_ordem_key";

-- AlterTable
ALTER TABLE "formulario_alternativa" ALTER COLUMN "perguntaId" SET NOT NULL;
ALTER TABLE "formulario_alternativa" DROP COLUMN "formularioId";

-- CreateIndex
CREATE UNIQUE INDEX "formulario_alternativa_perguntaId_ordem_key" ON "formulario_alternativa"("perguntaId", "ordem");

-- AddForeignKey
ALTER TABLE "formulario_alternativa" ADD CONSTRAINT "formulario_alternativa_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "formulario_pergunta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "formulario" DROP COLUMN "pergunta";
ALTER TABLE "formulario" DROP COLUMN "resposta";
