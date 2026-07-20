import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const id = req.nextUrl.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ erro: 'Id não fornecido' }, { status: 400 });
    }

    const subsecao = await prisma.subsecao.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        nome: true,
        tempo: true,
        url: true,
        secaoId: true,
        tipo: true,
        formularioId: true
      },
    });

    if (subsecao) {
      return NextResponse.json({
        id: subsecao.id,
        nome: subsecao.nome,
        tempo: subsecao.tempo,
        url: subsecao.url,
        secaoId: subsecao.secaoId,
        tipo: subsecao.tipo,
        formularioId: subsecao.formularioId
      });
    } else {
      return NextResponse.json({ existe: false });
    }

  } catch (error) {
    console.error('Erro ao verificar seção:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
