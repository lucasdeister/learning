import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import {
    ensureCourseSharePointFolder,
    uploadCourseImageToSharePoint
} from '@/app/lib/sharepoint.server';

export async function POST(req: NextRequest) {
    try {
        const contentType = req.headers.get('content-type') ?? '';
        const isFormData = contentType.includes('multipart/form-data');
        const body = isFormData ? null : await req.json();
        const formData = isFormData ? await req.formData() : null;

        const nome = isFormData ? String(formData?.get('nome') ?? '') : body.nome;
        const url_img = isFormData ? String(formData?.get('url_img') ?? '') : body.url_img;
        const descricao = isFormData ? String(formData?.get('descricao') ?? '') : body.descricao;
        const setor = isFormData ? String(formData?.get('setor') ?? '') : body.setor;
        const imagem = formData?.get('imagem');

        if (!nome || (!url_img && !(imagem instanceof File)) || !descricao || !setor) {
            return NextResponse.json(
                { error: 'Campos obrigatórios ausentes.' },
                { status: 400 }
            );
        }

        const novoCurso = await prisma.curso.create({
            data: {
                nome,
                url_img,
                descricao,
                ativo: true,
                setor,
            },
        });

        try {
            await ensureCourseSharePointFolder(novoCurso.id, nome);

            if (imagem instanceof File) {
                const imagemSharePoint = await uploadCourseImageToSharePoint(novoCurso.id, nome, imagem);

                const cursoAtualizado = await prisma.curso.update({
                    where: { id: novoCurso.id },
                    data: { url_img: imagemSharePoint.url },
                });

                return NextResponse.json(cursoAtualizado, { status: 201 });
            }
        } catch (error) {
            await prisma.curso.delete({ where: { id: novoCurso.id } });
            throw error;
        }

        return NextResponse.json(novoCurso, { status: 201 });
    } catch (error) {
        console.error('Erro ao criar curso:', error);

        return NextResponse.json(
            { error: 'Erro ao criar curso.' },
            { status: 500 }
        );
    }
}
