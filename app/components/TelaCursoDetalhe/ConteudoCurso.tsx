'use client';

import { FaBook } from "react-icons/fa";

import CardSecao from "./CardSecao";
import ISecao from "@/app/Interface/ISecao";

type ConteudoCursoProps = {
    secoes: ISecao[];
    obterTempoSecao: (secao: ISecao) => string;
    formatarTempoSubsecao: (tempo: string | number | null | undefined) => string;
};

export default function ConteudoCurso({
    secoes,
    obterTempoSecao,
    formatarTempoSubsecao
}: ConteudoCursoProps) {

    return (
        <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-7">

            <div className="flex items-center gap-x-2 mb-6">

                <FaBook size={22} className="text-gray-700" />

                <h2 className="text-2xl font-semibold text-gray-900">
                    Conteúdo do Curso
                </h2>

            </div>

            <div className="flex flex-col gap-y-4">

                {secoes.length > 0 ? (
                    secoes.map((secao) => {
                        const subsecoes = secao.subsecoes ?? [];

                        return (
                            <CardSecao
                                key={secao.id ?? secao.ordem}
                                titulo={`Seção ${secao.ordem} - ${secao.nome}`}
                                progresso={`${subsecoes.length} aula${subsecoes.length === 1 ? "" : "s"} | ${obterTempoSecao(secao)}`}
                                subsecoes={subsecoes.map((subsecao) => ({
                                    nome: subsecao.nome,
                                    tempo: formatarTempoSubsecao(subsecao.tempo),
                                    concluido: Boolean(subsecao.concluidoUsuario),
                                    tipo: subsecao.tipo,
                                }))}
                            />
                        );
                    })
                ) : (
                    <div className="text-gray-500">
                        Nenhuma seção cadastrada para este curso.
                    </div>
                )}

            </div>

        </section>
    );
}
