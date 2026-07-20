'use client';

import { useQuery } from "@tanstack/react-query";
import ICurso from "@/app/Interface/ICurso";
import ISecao from "@/app/Interface/ISecao";
import { useLearningContext } from "@/app/context/LearningContext";
import CardProgresso from "./CardProgresso";
import ConteudoCurso from "./ConteudoCurso";
import DetalhesCurso from "./DetalhesCurso";
import HeaderCurso from "./HeaderCurso";



type TelaCursoDetalheProps = {
    idCurso: number;
};

export default function TelaCursoDetalhe({ idCurso }: TelaCursoDetalheProps) {
    const {
        converterTempoParaMinutos,
        formatarTempoTotal,
        formatarTempoSubsecao,
        formatarData
    } = useLearningContext();

    const { data: curso, isLoading, isError } = useQuery<ICurso>({
        queryKey: ["curso-detalhe", idCurso],
        enabled: Number.isFinite(idCurso),
        queryFn: async () => {
            const response = await fetch(`/api/obterCurso?id=${idCurso}`);
            const data = await response.json();

            if (!response.ok || data?.existe === false) {
                throw new Error("Curso não encontrado");
            }

            return data;
        },
    });

    const secoes = curso?.secoes ?? [];

    const obterMinutosSecao = (secao: ISecao) => {
        return secao.subsecoes?.reduce((total, subsecao) => {
            return total + converterTempoParaMinutos(subsecao.tempo);
        }, 0) ?? 0;
    };

    const tempoTotalCurso = secoes.reduce((total, secao) => total + obterMinutosSecao(secao), 0);

    const totalAulas = secoes.reduce((total, secao) => total + (secao.subsecoes?.length ?? 0), 0);
    const totalAulasConcluidas = secoes.reduce((total, secao) => {
        const subsecoesConcluidas = secao.subsecoes?.filter((subsecao) => subsecao.concluidoUsuario).length ?? 0;

        return total + subsecoesConcluidas;
    }, 0);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-100 p-3 flex items-center justify-center text-gray-600">
                Carregando curso...
            </div>
        );
    }

    if (isError || !curso) {
        return (
            <div className="min-h-screen bg-gray-100 p-3 flex items-center justify-center text-gray-600">
                Curso não encontrado.
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-3">
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-stretch">
                <HeaderCurso
                    idCurso={idCurso}
                    nome={curso.nome}
                    setor={curso.setor}
                    tempoTotal={formatarTempoTotal(tempoTotalCurso)}
                    totalAulas={totalAulas}
                    totalSecoes={secoes.length}
                    ultimaAtualizacao={curso.updatedAt ? formatarData(curso.updatedAt).split(" - ")[0] : "-"}
                    imagem={curso.url_img}
                    imagemAtualizadaEm={curso.updatedAt}
                    statusUsuarioCurso={curso.statusUsuarioCurso}
                />

                <CardProgresso
                    totalAulas={totalAulas}
                    aulasConcluidas={totalAulasConcluidas}
                />

                <div className="flex flex-col gap-y-6 xl:col-span-2">
                    <DetalhesCurso descricao={curso.descricao} />
                    <ConteudoCurso
                        secoes={secoes}
                        obterTempoSecao={(secao) => formatarTempoTotal(obterMinutosSecao(secao))}
                        formatarTempoSubsecao={formatarTempoSubsecao}
                    />
                </div>
            </div>
        </div>
    );
}
