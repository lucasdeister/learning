import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const id = req.nextUrl.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ erro: 'Id não fornecido' }, { status: 400 });
    }

    const secao = await prisma.secao.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        nome: true
      },
    });

    if (secao) {
      return NextResponse.json({
        id: secao.id,
        nome: secao.nome
      });
    } else {
      return NextResponse.json({ existe: false });
    }

  } catch (error) {
    console.error('Erro ao verificar seção:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
