'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import ICurso from '@/app/Interface/ICurso';
import ISecao from '@/app/Interface/ISecao';
import ISubSecao from '@/app/Interface/ISubSecao';
import { useLearningContext } from '@/app/context/LearningContext';
import PlayerAula from './PlayerAula';
import FormularioAula from './FormularioAula';
import ResumoAula from './ResumoAula';
import SidebarCursoAula from './SidebarCursoAula';
import { AulaSelecionada } from './types';

type TelaCursoAulaProps = {
    idCurso: number;
};

export default function TelaCursoAula({ idCurso }: TelaCursoAulaProps) {
    const {
        converterTempoParaMinutos,
        formatarTempoTotal,
        formatarTempoSubsecao
    } = useLearningContext();

    const [aulaSelecionadaId, setAulaSelecionadaId] = useState<number | undefined>();
    const [secoesAbertas, setSecoesAbertas] = useState<Record<number, boolean>>({});
    const queryClient = useQueryClient();
    const queryKeyCursoAula = ['curso-aula', idCurso] as const;

    const { data: curso, isLoading, isError } = useQuery<ICurso>({
        queryKey: queryKeyCursoAula,
        enabled: Number.isFinite(idCurso),
        queryFn: async () => {
            const response = await fetch(`/api/obterCurso?id=${idCurso}`);
            const data = await response.json();

            if (!response.ok || data?.existe === false) {
                throw new Error('Curso não encontrado');
            }

            return data;
        },
    });

    const atualizarConclusaoSubsecao = useMutation({
        mutationFn: async ({ subsecaoId, concluido }: { subsecaoId: number; concluido: boolean }) => {
            const response = await fetch('/api/concluirSubsecao', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ subsecaoId, concluido }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.erro || 'Erro ao atualizar aula.');
            }

            return data;
        },
        onMutate: async ({ subsecaoId, concluido }) => {
            await queryClient.cancelQueries({ queryKey: queryKeyCursoAula });

            const cursoAnterior = queryClient.getQueryData<ICurso>(queryKeyCursoAula);

            queryClient.setQueryData<ICurso>(queryKeyCursoAula, (cursoAtual) => {
                if (!cursoAtual) return cursoAtual;

                return {
                    ...cursoAtual,
                    secoes: cursoAtual.secoes?.map((secao) => ({
                        ...secao,
                        subsecoes: secao.subsecoes?.map((subsecao) =>
                            subsecao.id === subsecaoId
                                ? { ...subsecao, concluidoUsuario: concluido }
                                : subsecao
                        ),
                    })),
                };
            });

            return { cursoAnterior };
        },
        onError: (_error, _variables, context) => {
            if (context?.cursoAnterior) {
                queryClient.setQueryData(queryKeyCursoAula, context.cursoAnterior);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: queryKeyCursoAula });
        },
    });

    const secoes = useMemo(() => curso?.secoes ?? [], [curso?.secoes]);

    const aulas = useMemo<AulaSelecionada[]>(() => {
        return secoes.flatMap((secao) => {
            return (secao.subsecoes ?? []).map((subsecao) => ({
                ...subsecao,
                secaoNome: secao.nome,
                secaoOrdem: secao.ordem
            }));
        });
    }, [secoes]);

    const aulaSelecionada = useMemo(() => {
        return aulas.find((aula) => aula.id === aulaSelecionadaId) ?? aulas[0];
    }, [aulas, aulaSelecionadaId]);

    const tempoTotalCurso = secoes.reduce((totalCurso, secao) => {
        const tempoSecao = secao.subsecoes?.reduce((totalSecao, subsecao) => {
            return totalSecao + converterTempoParaMinutos(subsecao.tempo);
        }, 0) ?? 0;

        return totalCurso + tempoSecao;
    }, 0);

    function obterTempoSecao(secao: ISecao) {
        const minutos = secao.subsecoes?.reduce((total, subsecao) => {
            return total + converterTempoParaMinutos(subsecao.tempo);
        }, 0) ?? 0;

        return formatarTempoTotal(minutos);
    }

    function toggleSecao(secao: ISecao) {
        const chave = secao.id ?? secao.ordem ?? 0;
        setSecoesAbertas((estadoAtual) => ({
            ...estadoAtual,
            [chave]: !(estadoAtual[chave] ?? true)
        }));
    }

    function handleToggleConclusaoSubsecao(subsecao: ISubSecao, concluido: boolean) {
        if (!subsecao.id || subsecao.tipo === 'FORMULARIO') return;

        atualizarConclusaoSubsecao.mutate({
            subsecaoId: subsecao.id,
            concluido,
        });
    }

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-100 text-gray-600">
                Carregando curso...
            </div>
        );
    }

    if (isError || !curso) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-100 text-gray-600">
                Curso não encontrado.
            </div>
        );
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col bg-gray-100">
            <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[1fr_390px]">
                <main className="min-w-0 p-6">
                    {aulaSelecionada?.tipo === 'FORMULARIO' ? (
                        <FormularioAula
                            key={aulaSelecionada.id}
                            aulaSelecionada={aulaSelecionada}
                            idCurso={idCurso}
                        />
                    ) : (
                        <PlayerAula
                            aulaSelecionada={aulaSelecionada}
                            formatarTempoSubsecao={formatarTempoSubsecao}
                        />
                    )}

                    <ResumoAula
                        idCurso={idCurso}
                        descricao={curso.descricao}
                        aulaSelecionada={aulaSelecionada}
                        formatarTempoSubsecao={formatarTempoSubsecao}
                    />
                </main>

                <SidebarCursoAula
                    curso={curso}
                    aulas={aulas}
                    secoes={secoes}
                    aulaSelecionada={aulaSelecionada}
                    tempoTotalCurso={formatarTempoTotal(tempoTotalCurso)}
                    secoesAbertas={secoesAbertas}
                    onToggleSecao={toggleSecao}
                    onSelecionarAula={setAulaSelecionadaId}
                    onToggleConclusaoSubsecao={handleToggleConclusaoSubsecao}
                    obterTempoSecao={obterTempoSecao}
                    formatarTempoSubsecao={formatarTempoSubsecao}
                />
            </div>
        </div>
    );
}
