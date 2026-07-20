ALTER TABLE "subsecao" ADD COLUMN "tipo" TEXT NOT NULL DEFAULT 'CONTEUDO';
ALTER TABLE "subsecao" ADD COLUMN "formularioId" INTEGER;

ALTER TABLE "subsecao" ADD CONSTRAINT "subsecao_formularioId_fkey"
    FOREIGN KEY ("formularioId") REFERENCES "formulario"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
