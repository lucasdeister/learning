import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import {
  ensureCourseSharePointFolder,
  uploadCourseImageToSharePoint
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
      descricao: String(formData?.get('descricao') ?? ''),
      ativo: formData?.get('ativo') === 'false' ? false : true,
      url_img: String(formData?.get('url_img') ?? ''),
      setor: String(formData?.get('setor') ?? ''),
    } : body.objEntidade;
    const imagem = formData?.get('imagem');

    if (!id_entidade || !objEntidade ) {
      return NextResponse.json({ erro: 'Campos obrigatórios ausentes' }, { status: 400 });
    }

    await ensureCourseSharePointFolder(Number(id_entidade), objEntidade.nome);

    const urlImagem = imagem instanceof File
      ? (await uploadCourseImageToSharePoint(Number(id_entidade), objEntidade.nome, imagem)).url
      : objEntidade.url_img;

    const cursoAtualizado = await prisma.curso.update({
      where: { id: Number(id_entidade) },
      data: { 
            nome: objEntidade.nome,
            descricao: objEntidade.descricao,
            ativo: objEntidade.ativo,
            url_img: urlImagem,
            setor: objEntidade.setor
         }
    });

    return NextResponse.json(cursoAtualizado);
  } catch (error) {
    console.error('Erro ao atualizar curso:', error);
    return NextResponse.json({ erro: 'Erro interno do servidor' }, { status: 500 });
  }
}
