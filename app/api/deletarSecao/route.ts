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
        let caminhosArquivosSharePoint: string[] = [];
        const secaoAtual = await prisma.secao.findUnique({
            where: { id: Number(id) },
            select: {
                id: true,
                id_curso: true,
            },
        });

        if (!secaoAtual) {
            return NextResponse.json(
                { erro: 'Seção não encontrada' },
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
                    id_curso: secaoAtual.id_curso,
                },
            }),
            prisma.usuarioSubsecao.count({
                where: {
                    subsecao: {
                        secaoId: secaoAtual.id,
                    },
                },
            }),
            prisma.formularioTentativa.count({
                where: {
                    subsecao: {
                        secaoId: secaoAtual.id,
                    },
                },
            }),
        ]);

        if (totalUsuariosCurso > 0 || totalUsuariosSubsecoes > 0 || totalTentativasFormulario > 0) {
            return NextResponse.json(
                { erro: 'Esta seção pertence a um curso já iniciado por usuário(s) e não pode ser excluída.' },
                { status: 409 }
            );
        }

        await prisma.$transaction(async (tx) => {
            const secao = await tx.secao.findUnique({
                where: { id: Number(id) },
                select: {
                    id: true,
                    id_curso: true,
                    subsecoes: {
                        select: {
                            url: true,
                        },
                    },
                },
            });

            if (!secao) {
                throw new Error('Seção não encontrada');
            }

            caminhosArquivosSharePoint = secao.subsecoes
                .map((subsecao) => getLearningFilePathFromProxyUrl(subsecao.url))
                .filter(Boolean);

            await tx.secao.delete({
                where: { id: secao.id },
            });

            const secoesRestantes = await tx.secao.findMany({
                where: {
                    id_curso: secao.id_curso,
                },
                orderBy: {
                    ordem: 'asc',
                },
            });

            // Primeiro joga para ordens temporárias para evitar conflito no @@unique([id_curso, ordem])
            await Promise.all(
                secoesRestantes.map((item, index) =>
                    tx.secao.update({
                        where: { id: item.id },
                        data: {
                            ordem: -(index + 1),
                        },
                    })
                )
            );

            // Depois aplica a ordem final sequencial
            await Promise.all(
                secoesRestantes.map((item, index) =>
                    tx.secao.update({
                        where: { id: item.id },
                        data: {
                            ordem: index + 1,
                        },
                    })
                )
            );
        });

        await Promise.all(
            caminhosArquivosSharePoint.map((caminho) =>
                deleteSharePointLearningFile(caminho)
            )
        );

        return NextResponse.json(
            { sucesso: true },
            { status: 200 }
        );
    } catch (error) {
        console.error('Erro ao excluir seção:', error);

        return NextResponse.json(
            { erro: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
