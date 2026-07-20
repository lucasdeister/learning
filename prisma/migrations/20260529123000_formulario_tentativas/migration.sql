CREATE TABLE "formulario_tentativa" (
    "id" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "formularioId" INTEGER NOT NULL,
    "subsecaoId" INTEGER NOT NULL,
    "totalPerguntas" INTEGER NOT NULL,
    "totalAcertos" INTEGER NOT NULL,
    "nota" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "formulario_tentativa_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "formulario_tentativa_resposta" (
    "id" SERIAL NOT NULL,
    "tentativaId" INTEGER NOT NULL,
    "perguntaId" INTEGER NOT NULL,
    "alternativaId" INTEGER,
    "respostaSelecionada" TEXT NOT NULL,
    "respostaCorreta" TEXT NOT NULL,
    "correta" BOOLEAN NOT NULL,

    CONSTRAINT "formulario_tentativa_resposta_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "formulario_tentativa" ADD CONSTRAINT "formulario_tentativa_formularioId_fkey" FOREIGN KEY ("formularioId") REFERENCES "formulario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "formulario_tentativa" ADD CONSTRAINT "formulario_tentativa_subsecaoId_fkey" FOREIGN KEY ("subsecaoId") REFERENCES "subsecao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "formulario_tentativa_resposta" ADD CONSTRAINT "formulario_tentativa_resposta_tentativaId_fkey" FOREIGN KEY ("tentativaId") REFERENCES "formulario_tentativa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "formulario_tentativa_resposta" ADD CONSTRAINT "formulario_tentativa_resposta_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "formulario_pergunta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "formulario_tentativa_resposta" ADD CONSTRAINT "formulario_tentativa_resposta_alternativaId_fkey" FOREIGN KEY ("alternativaId") REFERENCES "formulario_alternativa"("id") ON DELETE SET NULL ON UPDATE CASCADE;
