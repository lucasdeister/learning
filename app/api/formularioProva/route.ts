import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const id = Number(req.nextUrl.searchParams.get('id'));

    if (!id) {
      return NextResponse.json(
        { erro: 'Formulário não informado.' },
        { status: 400 }
      );
    }

    const formulario = await prisma.formulario.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        nome: true,
        perguntas: {
          orderBy: {
            ordem: 'asc',
          },
          select: {
            id: true,
            texto: true,
            ordem: true,
            alternativas: {
              orderBy: {
                ordem: 'asc',
              },
              select: {
                id: true,
                texto: true,
                ordem: true,
              },
            },
          },
        },
      },
    });

    if (!formulario) {
      return NextResponse.json({ existe: false }, { status: 404 });
    }

    return NextResponse.json(formulario);
  } catch (error) {
    console.error('Erro ao buscar prova:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor.' }, { status: 500 });
  }
}
