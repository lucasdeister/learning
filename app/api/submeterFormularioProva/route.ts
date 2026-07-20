import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

const ID_USUARIO_MOCKADO = 1;

type RespostaPayload = {
  perguntaId?: number;
  alternativaId?: number;
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const formularioId = Number(body?.formularioId);
    const subsecaoId = Number(body?.subsecaoId);
    const respostas = Array.isArray(body?.respostas)
      ? body.respostas as RespostaPayload[]
      : [];

    if (!formularioId || !subsecaoId || respostas.length === 0) {
      return NextResponse.json(
        { erro: 'Dados da prova incompletos.' },
        { status: 400 }
      );
    }

    const subsecao = await prisma.subsecao.findUnique({
      where: {
        id: subsecaoId,
      },
      select: {
        id: true,
        tipo: true,
        formularioId: true,
      },
    });

    if (!subsecao || subsecao.tipo !== 'FORMULARIO' || subsecao.formularioId !== formularioId) {
      return NextResponse.json(
        { erro: 'Subseção de formulário inválida.' },
        { status: 400 }
      );
    }

    const formulario = await prisma.formulario.findUnique({
      where: {
        id: formularioId,
      },
      include: {
        perguntas: {
          orderBy: {
            ordem: 'asc',
          },
          include: {
            alternativas: true,
          },
        },
      },
    });

    if (!formulario || formulario.perguntas.length === 0) {
      return NextResponse.json(
        { erro: 'Formulário não encontrado ou sem perguntas.' },
        { status: 404 }
      );
    }

    const respostasPorPergunta = new Map(
      respostas.map((resposta) => [Number(resposta.perguntaId), Number(resposta.alternativaId)])
    );

    const respostasCorrigidas = formulario.perguntas.map((pergunta) => {
      const alternativaId = respostasPorPergunta.get(pergunta.id);
      const alternativaSelecionada = pergunta.alternativas.find((alternativa) => alternativa.id === alternativaId);
      const correta = alternativaSelecionada?.texto === pergunta.resposta;

      return {
        perguntaId: pergunta.id,
        alternativaId: alternativaSelecionada?.id ?? null,
        respostaSelecionada: alternativaSelecionada?.texto ?? '',
        respostaCorreta: pergunta.resposta,
        correta,
      };
    });

    const totalPerguntas = formulario.perguntas.length;
    const totalAcertos = respostasCorrigidas.filter((resposta) => resposta.correta).length;
    const nota = Number(((totalAcertos / totalPerguntas) * 10).toFixed(2));

    const tentativa = await prisma.$transaction(async (tx) => {
      const tentativaCriada = await tx.formularioTentativa.create({
        data: {
          id_usuario: ID_USUARIO_MOCKADO,
          formularioId,
          subsecaoId,
          totalPerguntas,
          totalAcertos,
          nota,
          respostas: {
            create: respostasCorrigidas,
          },
        },
        include: {
          respostas: true,
        },
      });

      await tx.usuarioSubsecao.upsert({
        where: {
          id_usuario_subsecaoId: {
            id_usuario: ID_USUARIO_MOCKADO,
            subsecaoId,
          },
        },
        create: {
          id_usuario: ID_USUARIO_MOCKADO,
          subsecaoId,
          concluido: true,
          concluidoEm: new Date(),
        },
        update: {
          concluido: true,
          concluidoEm: new Date(),
        },
      });

      return tentativaCriada;
    });

    return NextResponse.json(tentativa);
  } catch (error) {
    console.error('Erro ao submeter prova:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor.' }, { status: 500 });
  }
}
