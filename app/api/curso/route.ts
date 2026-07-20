import { prisma } from '@/app/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const cursos = await prisma.curso.findMany({
      include: {
        secoes: {
          include: {
            subsecoes: true
          }
        }
      }
    });

    return NextResponse.json(cursos);
  } catch (error) {
    console.error('Erro ao buscar cursos:', error);
    return new NextResponse(JSON.stringify({ error: 'Erro interno do servidor' }), {
      status: 500,
    });
  }
}
