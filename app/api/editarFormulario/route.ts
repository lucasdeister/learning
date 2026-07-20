import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

type PerguntaPayload = {
  texto?: string;
  ordem?: number;
  resposta?: string;
  alternativas?: Array<{
    texto?: string;
    ordem?: number;
  }>;
};

function normalizarPerguntas(perguntas: PerguntaPayload[]) {
  return perguntas
    .map((pergunta, indexPergunta) => {
      const alternativas = Array.isArray(pergunta.alternativas)
        ? pergunta.alternativas
          .map((alternativa, indexAlternativa) => ({
            texto: String(alternativa.texto ?? '').trim(),
            ordem: Number(alternativa.ordem ?? indexAlternativa + 1),
          }))
          .filter((alternativa) => alternativa.texto)
        : [];

      return {
        texto: String(pergunta.texto ?? '').trim(),
        ordem: Number(pergunta.ordem ?? indexPergunta + 1),
        resposta: String(pergunta.resposta ?? '').trim(),
        alternativas,
      };
    })
    .filter((pergunta) => pergunta.texto);
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id_entidade, objEntidade } = body;

    if (!id_entidade || !objEntidade) {
      return NextResponse.json({ erro: 'Campos obrigatórios ausentes' }, { status: 400 });
    }

    const perguntas = Array.isArray(objEntidade.perguntas) ? objEntidade.perguntas : [];
    const perguntasValidas = normalizarPerguntas(perguntas);
    const perguntasInvalidas = perguntasValidas.some((pergunta) => {
      const respostaExiste = pergunta.alternativas.some((alternativa) => alternativa.texto === pergunta.resposta);
      return pergunta.alternativas.length < 2 || !pergunta.resposta || !respostaExiste;
    });

    if (!objEntidade.nome || perguntasValidas.length < 1 || perguntasInvalidas) {
      return NextResponse.json(
        { erro: 'Informe dados válidos para o formulário.' },
        { status: 400 }
      );
    }

    const formulario = await prisma.$transaction(async (tx) => {
      await tx.formularioPergunta.deleteMany({
        where: {
          formularioId: Number(id_entidade),
        },
      });

      return tx.formulario.update({
        where: { id: Number(id_entidade) },
        data: {
          nome: objEntidade.nome,
          perguntas: {
            create: perguntasValidas.map((pergunta, indexPergunta) => ({
              texto: pergunta.texto,
              ordem: indexPergunta + 1,
              resposta: pergunta.resposta,
              alternativas: {
                create: pergunta.alternativas.map((alternativa, indexAlternativa) => ({
                  texto: alternativa.texto,
                  ordem: indexAlternativa + 1,
                })),
              },
            })),
          },
        },
        include: {
          perguntas: {
            orderBy: { ordem: 'asc' },
            include: {
              alternativas: {
                orderBy: { ordem: 'asc' },
              },
            },
          },
        },
      });
    });

    return NextResponse.json(formulario);
  } catch (error) {
    console.error('Erro ao atualizar formulário:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
