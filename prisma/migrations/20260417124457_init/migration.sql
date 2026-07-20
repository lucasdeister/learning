-- CreateEnum
CREATE TYPE "TipoSubsessao" AS ENUM ('VIDEO', 'POWERPOINT', 'QUESTIONARIO', 'PDF');

-- CreateEnum
CREATE TYPE "StatusUsuarioCurso" AS ENUM ('NAO_INICIADO', 'EM_ANDAMENTO', 'CONCLUIDO');

-- CreateTable
CREATE TABLE "curso" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "imagemUrl" TEXT,
    "descricao" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "curso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "cursoId" INTEGER NOT NULL,

    CONSTRAINT "sessao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subsessao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "tempo" INTEGER NOT NULL,
    "tipo" "TipoSubsessao" NOT NULL,
    "sessaoId" INTEGER NOT NULL,

    CONSTRAINT "subsessao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subsessao_anexo" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "tipoArquivo" TEXT,
    "subsessaoId" INTEGER NOT NULL,

    CONSTRAINT "subsessao_anexo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuario_curso" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "status" "StatusUsuarioCurso" NOT NULL DEFAULT 'NAO_INICIADO',
    "iniciadoEm" TIMESTAMP(3),
    "concluidoEm" TIMESTAMP(3),

    CONSTRAINT "usuario_curso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuario_subsessao" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "subsessaoId" INTEGER NOT NULL,
    "concluido" BOOLEAN NOT NULL DEFAULT false,
    "concluidoEm" TIMESTAMP(3),

    CONSTRAINT "usuario_subsessao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sessao_cursoId_ordem_key" ON "sessao"("cursoId", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "subsessao_sessaoId_ordem_key" ON "subsessao"("sessaoId", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_curso_usuarioId_cursoId_key" ON "usuario_curso"("usuarioId", "cursoId");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_subsessao_usuarioId_subsessaoId_key" ON "usuario_subsessao"("usuarioId", "subsessaoId");

-- AddForeignKey
ALTER TABLE "sessao" ADD CONSTRAINT "sessao_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subsessao" ADD CONSTRAINT "subsessao_sessaoId_fkey" FOREIGN KEY ("sessaoId") REFERENCES "sessao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subsessao_anexo" ADD CONSTRAINT "subsessao_anexo_subsessaoId_fkey" FOREIGN KEY ("subsessaoId") REFERENCES "subsessao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_curso" ADD CONSTRAINT "usuario_curso_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_subsessao" ADD CONSTRAINT "usuario_subsessao_subsessaoId_fkey" FOREIGN KEY ("subsessaoId") REFERENCES "subsessao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
