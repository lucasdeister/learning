import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { nome, id_curso } = body;

    if (!nome || !id_curso) {
      return NextResponse.json(
        { error: 'Campos obrigatórios ausentes.' },
        { status: 400 }
      );
    }

    // 🔥 pega a maior ordem existente do curso
    const ultimaSecao = await prisma.secao.findFirst({
      where: {
        id_curso: Number(id_curso),
      },
      orderBy: {
        ordem: 'desc',
      },
      select: {
        ordem: true,
      },
    });

    // 🔥 calcula a nova ordem
    const novaOrdem = (ultimaSecao?.ordem ?? 0) + 1;

    const novaSecao = await prisma.secao.create({
      data: {
        nome,
        ordem: novaOrdem,
        id_curso: Number(id_curso),
      },
    });

    return NextResponse.json(novaSecao, { status: 201 });
  } catch (error: unknown) {
    console.error('Erro ao criar seção:', error);
    return NextResponse.json(
      { error: 'Erro ao criar seção.', detalhes: error },
      { status: 500 }
    );
  }
}