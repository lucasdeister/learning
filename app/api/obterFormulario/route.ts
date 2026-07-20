import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const id = req.nextUrl.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ erro: 'Id não fornecido' }, { status: 400 });
    }

    const formulario = await prisma.formulario.findUnique({
      where: { id: Number(id) },
      include: {
        perguntas: {
          orderBy: {
            ordem: 'asc',
          },
          include: {
            alternativas: {
              orderBy: {
                ordem: 'asc',
              },
            },
          },
        },
      },
    });

    if (!formulario) {
      return NextResponse.json({ existe: false });
    }

    return NextResponse.json(formulario);
  } catch (error) {
    console.error('Erro ao buscar formulário:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
