import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function PUT(req: NextRequest) {
  try {

    const body = await req.json();
    const { id_entidade, objEntidade } = body;

    if (!id_entidade || !objEntidade) {
      return NextResponse.json({ erro: 'Campos obrigatórios ausentes' }, { status: 400 });
    }

    const secaoAtualizada = await prisma.secao.update({
      where: { id: Number(id_entidade) },
      data: {
        nome: objEntidade.nome
      }
    });

    return NextResponse.json(secaoAtualizada);
  } catch (error) {
    console.error('Erro ao atualizar seção:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
