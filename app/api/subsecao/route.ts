import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const idCurso = searchParams.get('id_curso');

    if (!idCurso) {
      return NextResponse.json(
        { error: 'O parâmetro id_curso é obrigatório.' },
        { status: 400 }
      );
    }

    const subsecoes = await prisma.subsecao.findMany({
      where: {
        secao: {
          id_curso: Number(idCurso),
        },
      },
      include: {
        secao: true,
      },
      orderBy: [
        {
          secaoId: 'asc',
        },
        {
          ordem: 'asc',
        },
      ],
    });

    return NextResponse.json(subsecoes);
  } catch (error) {
    console.error('Erro ao buscar subseções:', error);

    return NextResponse.json(
      { error: 'Erro ao buscar subseções.' },
      { status: 500 }
    );
  }
}