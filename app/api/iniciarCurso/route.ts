import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

const ID_USUARIO_MOCKADO = 1;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const idCurso = Number(body?.idCurso);

    if (!idCurso) {
      return NextResponse.json(
        { erro: 'Curso não informado.' },
        { status: 400 }
      );
    }

    const curso = await prisma.curso.findUnique({
      where: {
        id: idCurso,
      },
      select: {
        id: true,
        secoes: {
          select: {
            subsecoes: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    if (!curso) {
      return NextResponse.json(
        { erro: 'Curso não encontrado.' },
        { status: 404 }
      );
    }

    const idsSubsecoes = curso.secoes.flatMap((secao) =>
      secao.subsecoes.map((subsecao) => subsecao.id)
    );

    const resultado = await prisma.$transaction(async (tx) => {
      const usuarioCursoAtual = await tx.usuarioCurso.findUnique({
        where: {
          id_usuario_id_curso: {
            id_usuario: ID_USUARIO_MOCKADO,
            id_curso: curso.id,
          },
        },
      });

      const usuarioCurso = usuarioCursoAtual
        ? usuarioCursoAtual
        : await tx.usuarioCurso.create({
          data: {
            id_usuario: ID_USUARIO_MOCKADO,
            id_curso: curso.id,
            status: 'EM_ANDAMENTO',
            iniciadoEm: new Date(),
          },
        });

      if (idsSubsecoes.length > 0) {
        await tx.usuarioSubsecao.createMany({
          data: idsSubsecoes.map((subsecaoId) => ({
            id_usuario: ID_USUARIO_MOCKADO,
            subsecaoId,
            concluido: false,
          })),
          skipDuplicates: true,
        });
      }

      return usuarioCurso;
    });

    return NextResponse.json(
      {
        usuarioCurso: resultado,
        totalSubsecoes: idsSubsecoes.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao iniciar curso:', error);

    return NextResponse.json(
      { erro: 'Erro interno do servidor.' },
      { status: 500 }
    );
  }
}
