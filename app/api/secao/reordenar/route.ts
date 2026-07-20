import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

type SecaoOrdenada = {
  id: number;
  ordem: number;
};

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();

    const { secoes } = body as { secoes?: SecaoOrdenada[] };

    if (!secoes || !Array.isArray(secoes) || secoes.length === 0) {
      return NextResponse.json(
        { error: 'Lista de seções inválida.' },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      // 1ª etapa: manda para ordens temporárias negativas
      for (const secao of secoes) {
        await tx.secao.update({
          where: { id: secao.id },
          data: { ordem: -secao.id },
        });
      }

      // 2ª etapa: aplica as ordens finais
      for (const secao of secoes) {
        await tx.secao.update({
          where: { id: secao.id },
          data: { ordem: secao.ordem },
        });
      }
    });

    return NextResponse.json({ sucesso: true });
  } catch (error) {
    console.error('Erro ao reordenar seções:', error);

    return NextResponse.json(
      { error: 'Erro ao reordenar seções.' },
      { status: 500 }
    );
  }
}