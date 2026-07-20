import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';


export async function GET() {
  try {
    const formularios = await prisma.formulario.findMany({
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
      orderBy: {
        id: 'asc',
      },
    });

    return NextResponse.json(formularios);
  } catch (error) {
    console.error('Erro ao buscar formulários:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
