import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

const ID_USUARIO_MOCKADO = 1;

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const subsecaoId = Number(body?.subsecaoId);
    const concluido = Boolean(body?.concluido);

    if (!subsecaoId) {
      return NextResponse.json(
        { erro: 'Subseção não informada.' },
        { status: 400 }
      );
    }

    const subsecao = await prisma.subsecao.findUnique({
      where: {
        id: subsecaoId,
      },
      select: {
        id: true,
        tipo: true,
      },
    });

    if (!subsecao) {
      return NextResponse.json(
        { erro: 'Subseção não encontrada.' },
        { status: 404 }
      );
    }

    if (subsecao.tipo === 'FORMULARIO') {
      return NextResponse.json(
        { erro: 'Subseções do tipo formulário não podem ser marcadas manualmente.' },
        { status: 400 }
      );
    }

    const usuarioSubsecao = await prisma.usuarioSubsecao.upsert({
      where: {
        id_usuario_subsecaoId: {
          id_usuario: ID_USUARIO_MOCKADO,
          subsecaoId,
        },
      },
      create: {
        id_usuario: ID_USUARIO_MOCKADO,
        subsecaoId,
        concluido,
        concluidoEm: concluido ? new Date() : null,
      },
      update: {
        concluido,
        concluidoEm: concluido ? new Date() : null,
      },
    });

    return NextResponse.json(usuarioSubsecao);
  } catch (error) {
    console.error('Erro ao atualizar conclusão da subseção:', error);

    return NextResponse.json(
      { erro: 'Erro interno do servidor.' },
      { status: 500 }
    );
  }
}
