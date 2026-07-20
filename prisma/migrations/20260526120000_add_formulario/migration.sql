-- CreateTable
CREATE TABLE "formulario" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "pergunta" TEXT NOT NULL,
    "resposta" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "formulario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formulario_alternativa" (
    "id" SERIAL NOT NULL,
    "texto" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "formularioId" INTEGER NOT NULL,

    CONSTRAINT "formulario_alternativa_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "formulario_alternativa_formularioId_ordem_key" ON "formulario_alternativa"("formularioId", "ordem");

-- AddForeignKey
ALTER TABLE "formulario_alternativa" ADD CONSTRAINT "formulario_alternativa_formularioId_fkey" FOREIGN KEY ("formularioId") REFERENCES "formulario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
