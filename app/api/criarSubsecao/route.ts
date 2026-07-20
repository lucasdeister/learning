import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { uploadSubsectionContentToSharePoint } from '@/app/lib/sharepoint.server';

export async function POST(req: NextRequest) {

    try {
        const contentType = req.headers.get('content-type') ?? '';
        const isFormData = contentType.includes('multipart/form-data');
        const body = isFormData ? null : await req.json();
        const formData = isFormData ? await req.formData() : null;

        const nome = isFormData ? String(formData?.get('nome') ?? '') : body.nome;
        const tempo = isFormData ? Number(formData?.get('tempo')) : body.tempo;
        const url = isFormData ? String(formData?.get('url') ?? '') : body.url;
        const secaoId = isFormData ? Number(formData?.get('secaoId')) : body.secaoId;
        const tipo = isFormData ? String(formData?.get('tipo') ?? 'CONTEUDO') : body.tipo ?? 'CONTEUDO';
        const formularioId = isFormData ? formData?.get('formularioId') : body.formularioId;
        const arquivo = formData?.get('arquivo');

        const tipoSubsecao = tipo === 'FORMULARIO' ? 'FORMULARIO' : 'CONTEUDO';

        if (!nome || !tempo || !secaoId) {
            return NextResponse.json(
                { error: 'Campos obrigatórios ausentes.' },
                { status: 400 }
            );
        }

        if (tipoSubsecao === 'CONTEUDO' && !String(url ?? '').trim() && !(arquivo instanceof File)) {
            return NextResponse.json(
                { error: 'Informe a URL do conteúdo ou selecione um arquivo.' },
                { status: 400 }
            );
        }

        if (tipoSubsecao === 'FORMULARIO' && !formularioId) {
            return NextResponse.json(
                { error: 'Selecione um formulário.' },
                { status: 400 }
            );
        }

        // Busca a seção para obter o curso vinculado
        const secao = await prisma.secao.findUnique({
            where: {
                id: Number(secaoId),
            },
            select: {
                id_curso: true,
                curso: {
                    select: {
                        nome: true,
                    },
                },
            },
        });

        if (!secao) {
            return NextResponse.json(
                { error: 'Seção não encontrada.' },
                { status: 404 }
            );
        }

        // Última ordem da subseção dentro da seção
        const ultimaSubsecao = await prisma.subsecao.findFirst({
            where: {
                secaoId: Number(secaoId),
            },
            orderBy: {
                ordem: 'desc',
            },
            select: {
                ordem: true,
            },
        });

        const novaOrdem = (ultimaSubsecao?.ordem ?? 0) + 1;

        const novaSubsecao = await prisma.subsecao.create({
            data: {
                nome,
                ordem: novaOrdem,
                tempo: tempo,
                url: tipoSubsecao === 'CONTEUDO' ? String(url).trim() : '',
                secaoId: Number(secaoId),
                tipo: tipoSubsecao,
                formularioId: tipoSubsecao === 'FORMULARIO' ? Number(formularioId) : null,
            },
        });

        if (tipoSubsecao === 'CONTEUDO' && arquivo instanceof File) {
            try {
                const conteudoSharePoint = await uploadSubsectionContentToSharePoint(
                    secao.id_curso,
                    secao.curso.nome,
                    novaSubsecao.id,
                    nome,
                    arquivo
                );

                const subsecaoAtualizada = await prisma.subsecao.update({
                    where: { id: novaSubsecao.id },
                    data: { url: conteudoSharePoint.url },
                });

                return NextResponse.json(subsecaoAtualizada, { status: 201 });
            } catch (error) {
                await prisma.subsecao.delete({ where: { id: novaSubsecao.id } });
                throw error;
            }
        }

        return NextResponse.json(novaSubsecao, { status: 201 });

    } catch (error: unknown) {
        console.error('Erro ao criar subseção:', error);

        return NextResponse.json(
            { error: 'Erro ao criar subseção.', detalhes: error },
            { status: 500 }
        );
    }
}
