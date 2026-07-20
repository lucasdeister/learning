import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import {
    deleteSharePointLearningFile,
    getLearningFilePathFromProxyUrl,
} from '@/app/lib/sharepoint.server';

export async function DELETE(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
        return NextResponse.json(
            { erro: 'Id não fornecido' },
            { status: 400 }
        );
    }

    try {
        let caminhoArquivoSharePoint = '';
        const subsecaoAtual = await prisma.subsecao.findUnique({
            where: {
                id: Number(id),
            },
            select: {
                id: true,
                secao: {
                    select: {
                        id_curso: true,
                    },
                },
            },
        });

        if (!subsecaoAtual) {
            return NextResponse.json(
                { erro: 'Subseção não encontrada.' },
                { status: 404 }
            );
        }

        const [
            totalUsuariosCurso,
            totalUsuariosSubsecoes,
            totalTentativasFormulario,
        ] = await Promise.all([
            prisma.usuarioCurso.count({
                where: {
                    id_curso: subsecaoAtual.secao.id_curso,
                },
            }),
            prisma.usuarioSubsecao.count({
                where: {
                    subsecaoId: subsecaoAtual.id,
                },
            }),
            prisma.formularioTentativa.count({
                where: {
                    subsecaoId: subsecaoAtual.id,
                },
            }),
        ]);

        if (totalUsuariosCurso > 0 || totalUsuariosSubsecoes > 0 || totalTentativasFormulario > 0) {
            return NextResponse.json(
                { erro: 'Esta subseção pertence a um curso já iniciado por usuário(s) e não pode ser excluída.' },
                { status: 409 }
            );
        }

        await prisma.$transaction(async (tx) => {
            const subsecao = await tx.subsecao.findUnique({
                where: {
                    id: Number(id),
                },
                select: {
                    id: true,
                    secaoId: true,
                    url: true,
                },
            });

            if (!subsecao) {
                throw new Error('Subseção não encontrada.');
            }

            caminhoArquivoSharePoint = getLearningFilePathFromProxyUrl(subsecao.url);

            await tx.subsecao.delete({
                where: {
                    id: subsecao.id,
                },
            });

            const subsecoesRestantes = await tx.subsecao.findMany({
                where: {
                    secaoId: subsecao.secaoId,
                },
                orderBy: {
                    ordem: 'asc',
                },
            });

            await Promise.all(
                subsecoesRestantes.map((item, index) =>
                    tx.subsecao.update({
                        where: {
                            id: item.id,
                        },
                        data: {
                            ordem: -(index + 1),
                        },
                    })
                )
            );

            await Promise.all(
                subsecoesRestantes.map((item, index) =>
                    tx.subsecao.update({
                        where: {
                            id: item.id,
                        },
                        data: {
                            ordem: index + 1,
                        },
                    })
                )
            );
        });

        if (caminhoArquivoSharePoint) {
            await deleteSharePointLearningFile(caminhoArquivoSharePoint);
        }

        return NextResponse.json(
            { sucesso: true },
            { status: 200 }
        );
    } catch (error) {
        console.error('Erro ao excluir subseção:', error);

        return NextResponse.json(
            { erro: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
