-- Representa curso nao iniciado pela ausencia de registro em usuario_curso.
ALTER TABLE "usuario_curso" ALTER COLUMN "status" DROP DEFAULT;

UPDATE "usuario_curso"
SET "status" = 'EM_ANDAMENTO'
WHERE "status" = 'NAO_INICIADO';

ALTER TYPE "StatusUsuarioCurso" RENAME TO "StatusUsuarioCurso_old";

CREATE TYPE "StatusUsuarioCurso" AS ENUM ('EM_ANDAMENTO', 'CONCLUIDO');

ALTER TABLE "usuario_curso"
ALTER COLUMN "status" TYPE "StatusUsuarioCurso"
USING ("status"::text::"StatusUsuarioCurso");

ALTER TABLE "usuario_curso" ALTER COLUMN "status" SET DEFAULT 'EM_ANDAMENTO';

DROP TYPE "StatusUsuarioCurso_old";
