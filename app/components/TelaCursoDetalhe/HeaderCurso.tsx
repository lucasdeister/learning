'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Botao from '../Botao/Botao';
import Loading from '../Loading/Loading';
import { useLearningContext } from '@/app/context/LearningContext';
import { adicionarVersaoImagem } from '@/app/lib/image';

import { IoPlay } from "react-icons/io5";
import { FiClock } from 'react-icons/fi';

type HeaderCursoProps = {
    idCurso: number;
    nome: string;
    setor: string;
    tempoTotal: string;
    totalAulas: number;
    totalSecoes: number;
    ultimaAtualizacao: string;
    imagem?: string | null;
    imagemAtualizadaEm?: string;
    statusUsuarioCurso?: 'EM_ANDAMENTO' | 'CONCLUIDO' | null;
};

export default function HeaderCurso({
    idCurso,
    nome,
    setor,
    tempoTotal,
    totalAulas,
    totalSecoes,
    ultimaAtualizacao,
    imagem,
    imagemAtualizadaEm,
    statusUsuarioCurso
}: HeaderCursoProps) {
    const imagemCurso = adicionarVersaoImagem(
        imagem?.trim() || "/img/logo_sistema.png",
        imagemAtualizadaEm
    );
    const router = useRouter();
    const { notify } = useLearningContext();
    const [iniciandoCurso, setIniciandoCurso] = useState(false);
    const cursoIniciado = Boolean(statusUsuarioCurso);
    const textoAcaoCurso = cursoIniciado ? 'Continuar Curso' : 'Iniciar Curso';
    const textoLoadingCurso = cursoIniciado ? 'Abrindo curso' : 'Iniciando curso';


    const styles = `
        flex
        border-2
        gap-x-2
        rounded
        cursor-pointer
        p-1.5
        transition-colors
        duration-500
        ease-in-out
    `;

    async function handleContinuarCurso() {
        if (iniciandoCurso) return;

        setIniciandoCurso(true);

        try {
            const resposta = await fetch('/api/iniciarCurso', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ idCurso }),
            });

            const data = await resposta.json();

            if (!resposta.ok) {
                throw new Error(data?.erro || 'Erro ao iniciar curso.');
            }

            router.push(`/curso-aula/${idCurso}`);
        } catch (error) {
            console.error(error);
            notify('Erro', error instanceof Error ? error.message : 'Erro ao iniciar curso.');
            setIniciandoCurso(false);
        }
    }

    return (
        <section className="bg-white border border-gray-100 rounded-xl shadow-sm grid grid-cols-1 lg:grid-cols-[300px_1fr] overflow-hidden">
            <Loading isLoading={iniciandoCurso} texto={textoLoadingCurso} />

            <div className="flex justify-center items-center overflow-hidden border-gray-100 p-4">
                <Image
                    src={imagemCurso}
                    alt={`Imagem do curso ${nome}`}
                    width={600}
                    height={400}
                    className="object-contain rounded"
                    priority
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] grid-rows-[auto_1fr_auto] gap-x-6 gap-y-6 p-6">
                <h1 className="text-3xl font-semibold text-gray-900">
                    {nome}
                </h1>

                <div className="flex gap-x-3 items-start md:justify-end">
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm h-fit">
                        {setor}
                    </span>

                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded text-sm h-fit flex items-center gap-x-2">
                        <FiClock size={15} />
                        {tempoTotal}
                    </span>
                </div>

                <Botao
                    tipo='button'
                    onClick={handleContinuarCurso}
                    disabled={iniciandoCurso}
                    style={`${styles} text-blue-600 hover:bg-blue-200 w-fit md:self-end ${iniciandoCurso ? 'opacity-60 cursor-not-allowed' : ''}`}
                    texto={
                        <>
                            <IoPlay size={20} />
                            {iniciandoCurso ? 'Iniciando...' : textoAcaoCurso}
                        </>
                    }
                />

                <div className="grid grid-cols-[auto_auto] gap-x-3 gap-y-3 text-sm text-gray-600 md:justify-self-end md:self-end">

                    <span className="text-right">Seções</span>
                    <span className="text-right">{totalSecoes}</span>

                    <span className="text-right">Aulas</span>
                    <span className="text-right">{totalAulas}</span>

                    <span className="text-right">Última atualização</span>
                    <span className="text-right">{ultimaAtualizacao}</span>
                </div>
            </div>
        </section>
    );
}
