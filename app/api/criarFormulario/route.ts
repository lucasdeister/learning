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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nome, perguntas = [] } = body;

    if (!nome || !Array.isArray(perguntas)) {
      return NextResponse.json(
        { erro: 'Campos obrigatórios ausentes.' },
        { status: 400 }
      );
    }

    const perguntasValidas = normalizarPerguntas(perguntas);
    const perguntasInvalidas = perguntasValidas.some((pergunta) => {
      const respostaExiste = pergunta.alternativas.some((alternativa) => alternativa.texto === pergunta.resposta);
      return pergunta.alternativas.length < 2 || !pergunta.resposta || !respostaExiste;
    });

    if (perguntasValidas.length < 1 || perguntasInvalidas) {
      return NextResponse.json(
        { erro: 'Informe perguntas, alternativas e respostas válidas.' },
        { status: 400 }
      );
    }

    const formulario = await prisma.formulario.create({
      data: {
        nome,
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

    return NextResponse.json(formulario, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar formulário:', error);
    return NextResponse.json({ erro: 'Erro ao criar formulário.' }, { status: 500 });
  }
}
