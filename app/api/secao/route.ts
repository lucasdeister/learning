import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const id_curso = searchParams.get('id_curso');

    if (!id_curso) {
      return NextResponse.json(
        { error: 'Parâmetro id_curso é obrigatório.' },
        { status: 400 }
      );
    }

    const secoes = await prisma.secao.findMany({
      where: {
        id_curso: Number(id_curso),
      },
      orderBy: {
        ordem: 'asc',
      },
    });

    return NextResponse.json(secoes, { status: 200 });
  } catch (error) {
    console.error('Erro ao buscar seções:', error);

    return NextResponse.json(
      { error: 'Erro ao buscar seções.' },
      { status: 500 }
    );
  }
}