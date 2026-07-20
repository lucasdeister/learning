import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id_entidade, texto } = body;

    if (!id_entidade || !texto?.trim()) {
      return NextResponse.json(
        { erro: 'Campos obrigatórios ausentes' },
        { status: 400 }
      );
    }

    const alternativaAtual = await prisma.formularioAlternativa.findUnique({
      where: { id: Number(id_entidade) },
      include: {
        pergunta: true,
      },
    });

    if (!alternativaAtual) {
      return NextResponse.json(
        { erro: 'Alternativa não encontrada' },
        { status: 404 }
      );
    }

    const alternativaAtualizada = await prisma.$transaction(async (tx) => {
      const atualizada = await tx.formularioAlternativa.update({
        where: { id: Number(id_entidade) },
        data: {
          texto: texto.trim(),
        },
      });

      if (alternativaAtual.pergunta.resposta === alternativaAtual.texto) {
        await tx.formularioPergunta.update({
          where: {
            id: alternativaAtual.perguntaId,
          },
          data: {
            resposta: texto.trim(),
          },
        });
      }

      return atualizada;
    });

    return NextResponse.json(alternativaAtualizada);
  } catch (error) {
    console.error('Erro ao atualizar alternativa do formulário:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
