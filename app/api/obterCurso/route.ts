import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

const ID_USUARIO_MOCKADO = 1;

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const id = req.nextUrl.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ erro: 'Id não fornecido' }, { status: 400 });
    }

    const curso = await prisma.curso.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        nome: true,
        descricao: true,
        ativo: true,
        createdAt: true,
        updatedAt: true,
        setor: true,
        url_img: true,
        usuarios: {
          where: {
            id_usuario: ID_USUARIO_MOCKADO,
          },
          select: {
            status: true,
          },
          take: 1,
        },
        secoes: {
          orderBy: {
            ordem: 'asc',
          },
          include: {
            subsecoes: {
              orderBy: {
                ordem: 'asc',
              },
              include: {
                usuarios: {
                  where: {
                    id_usuario: ID_USUARIO_MOCKADO,
                  },
                  select: {
                    concluido: true,
                  },
                  take: 1,
                },
              },
            },
          },
        },
      },
    });

    if (curso) {
      return NextResponse.json({
        id: curso.id,
        nome: curso.nome,
        descricao: curso.descricao,
        createdAt: curso.createdAt,
        updatedAt: curso.updatedAt,
        setor: curso.setor,
        url_img: curso.url_img,
        statusUsuarioCurso: curso.usuarios[0]?.status ?? null,
        secoes: curso.secoes.map((secao) => ({
          ...secao,
          subsecoes: secao.subsecoes.map((subsecao) => {
            const { usuarios, ...dadosSubsecao } = subsecao;

            return {
              ...dadosSubsecao,
              concluidoUsuario: usuarios[0]?.concluido ?? false,
            };
          }),
        })),
      });
    } else {
      return NextResponse.json({ existe: false });
    }

  } catch (error) {
    console.error('Erro ao verificar curso:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
