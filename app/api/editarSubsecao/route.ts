import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import {
    deleteSharePointLearningFile,
    getLearningFilePathFromProxyUrl,
    uploadSubsectionContentToSharePoint,
} from '@/app/lib/sharepoint.server';

export async function PUT(req: NextRequest) {
    try {

        const contentType = req.headers.get('content-type') ?? '';
        const isFormData = contentType.includes('multipart/form-data');
        const body = isFormData ? null : await req.json();
        const formData = isFormData ? await req.formData() : null;

        const id_entidade = isFormData ? Number(formData?.get('id_entidade')) : body.id_entidade;
        const objEntidade = isFormData ? {
            nome: String(formData?.get('nome') ?? ''),
            tempo: Number(formData?.get('tempo')),
            url: String(formData?.get('url') ?? ''),
            secaoId: Number(formData?.get('secaoId')),
            tipo: String(formData?.get('tipo') ?? 'CONTEUDO'),
            formularioId: formData?.get('formularioId'),
        } : body.objEntidade;
        const arquivo = formData?.get('arquivo');

        if (!id_entidade || !objEntidade) {
            return NextResponse.json({ erro: 'Campos obrigatórios ausentes' }, { status: 400 });
        }

        const tipoSubsecao = objEntidade.tipo === 'FORMULARIO' ? 'FORMULARIO' : 'CONTEUDO';

        if (tipoSubsecao === 'CONTEUDO' && !String(objEntidade.url ?? '').trim() && !(arquivo instanceof File)) {
            return NextResponse.json({ erro: 'Informe a URL do conteúdo ou selecione um arquivo.' }, { status: 400 });
        }

        if (tipoSubsecao === 'FORMULARIO' && !objEntidade.formularioId) {
            return NextResponse.json({ erro: 'Selecione um formulário.' }, { status: 400 });
        }

        const secao = await prisma.secao.findUnique({
            where: {
                id: Number(objEntidade.secaoId),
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
            return NextResponse.json({ erro: 'Seção não encontrada.' }, { status: 404 });
        }

        const subsecaoAtual = await prisma.subsecao.findUnique({
            where: {
                id: Number(id_entidade),
            },
            select: {
                url: true,
            },
        });

        if (!subsecaoAtual) {
            return NextResponse.json({ erro: 'Subseção não encontrada.' }, { status: 404 });
        }

        const caminhoArquivoAnterior = getLearningFilePathFromProxyUrl(subsecaoAtual.url);

        const urlConteudo = tipoSubsecao === 'CONTEUDO' && arquivo instanceof File
            ? (await uploadSubsectionContentToSharePoint(
                secao.id_curso,
                secao.curso.nome,
                Number(id_entidade),
                String(objEntidade.nome),
                arquivo
            )).url
            : String(objEntidade.url ?? '').trim();

        const subsecaoAtualizada = await prisma.subsecao.update({
            where: {
                id: Number(id_entidade),
            },
            data: {
                nome: String(objEntidade.nome).trim(),
                tempo: Number(objEntidade.tempo),
                url: tipoSubsecao === 'CONTEUDO' ? urlConteudo : '',
                secaoId: Number(objEntidade.secaoId),
                tipo: tipoSubsecao,
                formularioId: tipoSubsecao === 'FORMULARIO' ? Number(objEntidade.formularioId) : null,
            },
        });

        const caminhoArquivoAtual = getLearningFilePathFromProxyUrl(subsecaoAtualizada.url);

        if (caminhoArquivoAnterior && caminhoArquivoAnterior !== caminhoArquivoAtual) {
            await deleteSharePointLearningFile(caminhoArquivoAnterior);
        }

        return NextResponse.json(
            subsecaoAtualizada,
            { status: 200 }
        );
    } catch (error) {
        console.error('Erro ao editar subseção:', error);

        return NextResponse.json(
            { erro: 'Erro interno do servidor.' },
            { status: 500 }
        );
    }
}
