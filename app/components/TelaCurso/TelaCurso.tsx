'use client';

import { useEffect, useMemo, useCallback, useState } from "react";
import CardCurso from "./CardCurso";
import Campo from "../Campo/Campo";
import Label from "../Label/Label";
import TabButton from "../TabButton/TabButton";
import Select from "../Select/Select";
import Paginacao from "../Paginacao/Paginacao";
import { useFiltroPaginacao } from "@/app/hooks/useFiltroPaginacao";
import { useQuery } from "@tanstack/react-query";
import ICurso from "@/app/Interface/ICurso";
import Loading from "../Loading/Loading";
import { useLearningContext } from "@/app/context/LearningContext";


type SetorOption = { value: string; label: string };

export default function TelaCurso() {

    const { converterTempoParaMinutos, formatarTempoTotal } = useLearningContext();

    const { data: cursos = [], isLoading } = useQuery<ICurso[]>({
        queryKey: ["curso"],
        queryFn: async () => {
            const response = await fetch("/api/curso");

            if (!response.ok) {
                throw new Error("Erro ao buscar cursos");
            }

            return response.json();
        },
    });

    const [aba, setAba] = useState<"cursos" | "funcao" | "setor">("funcao");
    const [setor, setSetor] = useState("");

    const handleSelecionarAba = useCallback((novaAba: "cursos" | "funcao" | "setor") => {
        setAba(novaAba);

        if (novaAba !== "setor") {
            setSetor("");
        }
    }, []);

    const cursosFiltradosPorAbaESetor = useMemo(() => {
        switch (aba) {
            // case "funcao":
            //     return cursos.filter((curso) => curso.categoria === "funcao");

            // case "cursos":
            //     return cursos.filter((curso) => curso.categoria === "cursos");

            case "setor":
                if (!setor) return cursos;

                return cursos.filter((curso) => curso.setor === setor);

            default:
                return cursos;
        }
    }, [aba, setor, cursos]);

    const filterCurso = useCallback((curso: ICurso, termo: string) => {
        return curso.nome.toLowerCase().includes(termo);
    }, []);

    const {
        pesquisa,
        setPesquisa,
        paginatedItems,
        totalPages,
        currentPage,
        setCurrentPage,
    } = useFiltroPaginacao<ICurso>(cursosFiltradosPorAbaESetor, filterCurso);

    useEffect(() => {
        setCurrentPage(1);
    }, [aba, setor, setCurrentPage]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loading texto="Carregando cursos..." />
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col overflow-hidden p-6">
            <div className="flex flex-col flex-1 overflow-hidden p-2 bg-white">
                <div className="grid py-6 grid-cols-1 border-gray-300 lg:grid-cols-[1fr_auto]">
                    <div className="flex flex-wrap items-center gap-x-2">
                        <TabButton active={aba === "funcao"} onClick={() => handleSelecionarAba("funcao")}>
                            Cursos da minha função
                        </TabButton>

                        <TabButton active={aba === "cursos"} onClick={() => handleSelecionarAba("cursos")}>
                            Cursos
                        </TabButton>

                        <TabButton active={aba === "setor"} onClick={() => handleSelecionarAba("setor")}>
                            Cursos por setor
                        </TabButton>

                        {aba === "setor" && (
                            <div className="w-36">
                                <Select<SetorOption>
                                    value={setor ?? ""}
                                    onChange={setSetor}
                                    placeholder="Selecione"
                                    queryKey={["setores"]}
                                    loadOptions={async () => [
                                        { value: "ADM", label: "ADM" },
                                        { value: "Financeiro", label: "Financeiro" },
                                        { value: "Controladoria", label: "Controladoria" }
                                    ]}
                                    getOptionLabel={(o) => o.label}
                                    getOptionValue={(o) => o.value}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex justify-start items-center gap-x-2 w-104">
                        <Label
                            nome_campo="Pesquisa"
                            cor_texto="text-gray-600"
                            htmlFor="pesquisa"
                        />
                        <div className="w-full">
                            <Campo
                                id="pesquisa"
                                name="pesquisa"
                                tipo="text"
                                value={pesquisa}
                                metodo={(valor) => setPesquisa(String(valor))}
                            />
                        </div>
                    </div>

                </div>

                <div className="flex-1 flex items-start">
                    {paginatedItems.length > 0 ? (
                        <div className="w-full grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                            {paginatedItems.map((curso) => {

                                const tempoTotalCurso = curso.secoes?.reduce((totalSecoes, secao) => {

                                    const tempoSecao = secao.subsecoes?.reduce((totalSubsecoes, subsecao) => {
                                        return totalSubsecoes + converterTempoParaMinutos(subsecao?.tempo);
                                    }, 0) ?? 0;

                                    return totalSecoes + tempoSecao;

                                }, 0) ?? 0;

                                return (
                                    <CardCurso
                                        id={curso.id}
                                        key={curso.id}
                                        titulo={curso.nome}
                                        tempo={formatarTempoTotal(tempoTotalCurso)}
                                        setor={curso.setor}
                                        imagem={curso.url_img}
                                        imagemAtualizadaEm={curso.updatedAt}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <div className="w-full flex items-center justify-center text-gray-500">
                            Nenhum curso encontrado.
                        </div>
                    )}
                </div>

                <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                    {totalPages > 0 && (
                        <Paginacao
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
