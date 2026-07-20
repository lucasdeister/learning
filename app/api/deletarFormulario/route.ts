import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ erro: 'Id não fornecido' }, { status: 400 });
  }

  try {
    const vinculos = await prisma.subsecao.findMany({
      where: {
        formularioId: Number(id),
      },
      take: 3,
      select: {
        nome: true,
        secao: {
          select: {
            nome: true,
            curso: {
              select: {
                nome: true,
              },
            },
          },
        },
      },
      orderBy: {
        id: 'asc',
      },
    });

    if (vinculos.length > 0) {
      return NextResponse.json(
        {
          erro: `Este formulário está vinculado a subseções de curso e não pode ser excluído. Remova o vínculo antes de excluir.`,
        },
        { status: 409 }
      );
    }

    await prisma.formulario.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ sucesso: true }, { status: 200 });
  } catch (error) {
    console.error('Erro ao excluir formulário:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
