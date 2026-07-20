import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

type SubsecaoOrdenada = {
  id: number;
  ordem: number;
  id_secao: number;
};

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();

    const { subsecoes } = body as {
      subsecoes?: SubsecaoOrdenada[];
    };

    if (!subsecoes || !Array.isArray(subsecoes)) {
      return NextResponse.json(
        { error: 'Lista de subseções inválida.' },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      /**
       * PASSO 1
       * Move para ordens negativas temporárias
       * para evitar conflito no:
       *
       * @@unique([secaoId, ordem])
       */
      await Promise.all(
        subsecoes.map((subsecao, index) =>
          tx.subsecao.update({
            where: {
              id: subsecao.id,
            },
            data: {
              ordem: -(index + 1),
            },
          })
        )
      );

      /**
       * PASSO 2
       * Aplica a ordem final correta
       */
      await Promise.all(
        subsecoes.map((subsecao) =>
          tx.subsecao.update({
            where: {
              id: subsecao.id,
            },
            data: {
              ordem: subsecao.ordem,
            },
          })
        )
      );
    });

    return NextResponse.json(
      { success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao reordenar subseções:', error);

    return NextResponse.json(
      { error: 'Erro ao reordenar subseções.' },
      { status: 500 }
    );
  }
}