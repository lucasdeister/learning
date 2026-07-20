import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import {
    deleteSharePointLearningCourseFolder,
    getCourseFolderPath,
    getCourseFolderPathFromLearningFilePath,
    getLearningFilePathFromProxyUrl,
} from '@/app/lib/sharepoint.server';

export async function DELETE(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
        return NextResponse.json({ erro: 'Id não fornecido' }, { status: 400 });
    }
    try {
        const curso = await prisma.curso.findUnique({
            where: { id: Number(id) },
            select: {
                nome: true,
                url_img: true,
                secoes: {
                    select: {
                        subsecoes: {
                            select: {
                                url: true,
                            },
                        },
                    },
                },
            },
        });

        if (!curso) {
            return NextResponse.json({ erro: 'Curso não encontrado' }, { status: 404 });
        }

        const [
            totalUsuariosCurso,
            totalUsuariosSubsecoes,
            totalTentativasFormulario,
        ] = await Promise.all([
            prisma.usuarioCurso.count({
                where: {
                    id_curso: Number(id),
                },
            }),
            prisma.usuarioSubsecao.count({
                where: {
                    subsecao: {
                        secao: {
                            id_curso: Number(id),
                        },
                    },
                },
            }),
            prisma.formularioTentativa.count({
                where: {
                    subsecao: {
                        secao: {
                            id_curso: Number(id),
                        },
                    },
                },
            }),
        ]);

        if (totalUsuariosCurso > 0 || totalUsuariosSubsecoes > 0 || totalTentativasFormulario > 0) {
            return NextResponse.json(
                { erro: 'Este curso já foi iniciado por usuário(s) e não pode ser excluído.' },
                { status: 409 }
            );
        }

        const caminhosArquivos = [
            getLearningFilePathFromProxyUrl(curso.url_img ?? ''),
            ...curso.secoes.flatMap((secao) =>
                secao.subsecoes.map((subsecao) =>
                    getLearningFilePathFromProxyUrl(subsecao.url)
                )
            ),
        ].filter(Boolean);

        const pastasCursoSharePoint = Array.from(new Set([
            getCourseFolderPath(Number(id), curso.nome),
            ...caminhosArquivos
                .map((caminho) => getCourseFolderPathFromLearningFilePath(caminho))
                .filter(Boolean),
        ]));

        await prisma.curso.delete({
            where: { id: Number(id) },
        });

        await Promise.all(
            pastasCursoSharePoint.map((pasta) =>
                deleteSharePointLearningCourseFolder(pasta)
            )
        );

        return NextResponse.json({ sucesso: true }, { status: 200 });
    } catch (error) {
        console.error('Erro ao excluir curso:', error);
        return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
    }
}
