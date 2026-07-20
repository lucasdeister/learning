'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FaArrowLeft, FaArrowRight, FaCheck } from 'react-icons/fa6';
import { AulaSelecionada } from './types';
import Botao from '../Botao/Botao';
import Loading from '../Loading/Loading';
import { useLearningContext } from '@/app/context/LearningContext';

type AlternativaProva = {
    id: number;
    texto: string;
    ordem: number;
};

type PerguntaProva = {
    id: number;
    texto: string;
    ordem: number;
    alternativas: AlternativaProva[];
};

type FormularioProva = {
    id: number;
    nome: string;
    perguntas: PerguntaProva[];
};

type ResultadoProva = {
    id: number;
    nota: number;
    totalPerguntas: number;
    totalAcertos: number;
};

type FormularioAulaProps = {
    aulaSelecionada: AulaSelecionada;
    idCurso: number;
};

function obterLetraAlternativa(indice: number) {
    return String.fromCharCode(65 + indice);
}

export default function FormularioAula({
    aulaSelecionada,
    idCurso,
}: FormularioAulaProps) {
    const formularioId = aulaSelecionada.formularioId;
    const subsecaoId = aulaSelecionada.id;
    const queryClient = useQueryClient();
    const { notify } = useLearningContext();

    const [indicePerguntaAtual, setIndicePerguntaAtual] = useState(0);
    const [respostas, setRespostas] = useState<Record<number, number>>({});
    const [resultado, setResultado] = useState<ResultadoProva | null>(null);

    const {
        data: formulario,
        isLoading,
        isError,
    } = useQuery<FormularioProva>({
        queryKey: ['formulario-prova', formularioId],
        enabled: !!formularioId,
        queryFn: async () => {
            const response = await fetch(`/api/formularioProva?id=${formularioId}`);
            const data = await response.json();

            if (!response.ok || data?.existe === false) {
                throw new Error(data?.erro || 'Formulário não encontrado.');
            }

            return data;
        },
    });

    const perguntas = useMemo(() => formulario?.perguntas ?? [], [formulario?.perguntas]);
    const perguntaAtual = perguntas[indicePerguntaAtual];
    const totalPerguntas = perguntas.length;
    const ultimaPergunta = indicePerguntaAtual === totalPerguntas - 1;
    const respostaAtual = perguntaAtual ? respostas[perguntaAtual.id] : undefined;

    const submeterProva = useMutation({
        mutationFn: async () => {
            const response = await fetch('/api/submeterFormularioProva', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    formularioId,
                    subsecaoId,
                    respostas: Object.entries(respostas).map(([perguntaId, alternativaId]) => ({
                        perguntaId: Number(perguntaId),
                        alternativaId,
                    })),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.erro || 'Erro ao submeter formulário.');
            }

            return data as ResultadoProva;
        },
        onSuccess: async (data) => {
            setResultado(data);
            notify('Sucesso', `Prova enviada. Nota: ${data.nota.toFixed(2)}`);

            await queryClient.invalidateQueries({ queryKey: ['curso-aula', idCurso] });
            await queryClient.invalidateQueries({ queryKey: ['curso-detalhe', idCurso] });
        },
        onError: (error) => {
            notify('Erro', error instanceof Error ? error.message : 'Erro ao submeter formulário.');
        },
    });

    function handleSelecionarAlternativa(perguntaId: number, alternativaId: number) {
        if (resultado) return;

        setRespostas((estadoAtual) => ({
            ...estadoAtual,
            [perguntaId]: alternativaId,
        }));
    }

    function handleAvancar() {
        if (!perguntaAtual || !respostaAtual) {
            notify('Atenção', 'Selecione uma alternativa antes de avançar.');
            return;
        }

        setIndicePerguntaAtual((indiceAtual) => Math.min(indiceAtual + 1, totalPerguntas - 1));
    }

    function handleVoltar() {
        setIndicePerguntaAtual((indiceAtual) => Math.max(indiceAtual - 1, 0));
    }

    function handleSubmeter() {
        const todasRespondidas = perguntas.every((pergunta) => respostas[pergunta.id]);

        if (!todasRespondidas) {
            notify('Atenção', 'Responda todas as perguntas antes de submeter.');
            return;
        }

        submeterProva.mutate();
    }

    if (isLoading) {
        return (
            <section className="flex min-h-130 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm">
                Carregando formulário...
            </section>
        );
    }

    if (isError || !formulario || !perguntaAtual) {
        return (
            <section className="flex min-h-130 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm">
                Formulário não encontrado.
            </section>
        );
    }

    return (
        <section className="min-h-130 rounded-lg border border-gray-200 bg-gray-50 shadow-sm">
            <Loading isLoading={submeterProva.isPending} texto="Enviando formulário" />

            <div className="border-b border-gray-200 bg-white p-6">
                <p className="text-sm text-blue-600">
                    {aulaSelecionada.secaoNome}
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                    {formulario.nome}
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                    Pergunta {indicePerguntaAtual + 1} de {totalPerguntas}
                </p>
            </div>

            <div className="p-6">
                {resultado ? (
                    <div className="rounded-lg border border-green-200 bg-white p-6">
                        <p className="text-sm font-medium text-green-700">Formulário enviado</p>
                        <h3 className="mt-2 text-4xl font-semibold text-gray-900">
                            Nota {resultado.nota.toFixed(2)}
                        </h3>
                        <p className="mt-2 text-gray-600">
                            Você acertou {resultado.totalAcertos} de {resultado.totalPerguntas} perguntas.
                        </p>
                    </div>
                ) : (
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                            {perguntaAtual.ordem}. {perguntaAtual.texto}
                        </h3>

                        <div className="mt-6 flex flex-col gap-y-3">
                            {perguntaAtual.alternativas.map((alternativa, index) => {
                                const selecionada = respostaAtual === alternativa.id;
                                return (
                                    <label
                                        key={alternativa.id}
                                        className={`flex cursor-pointer items-center gap-x-3 rounded-lg border p-4 transition-colors ${selecionada
                                            ? 'border-blue-500 bg-blue-50 text-blue-800'
                                            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                            }`}>
                                        <input
                                            type="radio"
                                            name={`pergunta-${perguntaAtual.id}`}
                                            checked={selecionada}
                                            onChange={() => handleSelecionarAlternativa(perguntaAtual.id, alternativa.id)}
                                            className="h-4 w-4 accent-blue-600"
                                        />
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold">
                                            {obterLetraAlternativa(index)}
                                        </span>
                                        <span>{alternativa.texto}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                )}

                {!resultado && (
                    <div className="mt-5 flex justify-between gap-x-3">
                        <Botao
                            tipo="button"
                            onClick={handleVoltar}
                            disabled={indicePerguntaAtual === 0 || submeterProva.isPending}
                            style={`flex items-center gap-x-2 rounded border px-4 py-2 text-sm font-medium transition-colors ${indicePerguntaAtual === 0
                                ? 'cursor-not-allowed border-gray-200 text-gray-300'
                                : 'border-gray-300 text-gray-700 hover:bg-white'
                                }`}
                            texto={
                                <>
                                    <FaArrowLeft size={14} />
                                    Voltar
                                </>
                            }
                        />

                        {ultimaPergunta ? (
                            <Botao
                                tipo="button"
                                onClick={handleSubmeter}
                                disabled={submeterProva.isPending}
                                style="flex items-center gap-x-2 rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                                texto={
                                    <>
                                        <FaCheck size={14} />
                                        Submeter
                                    </>
                                }
                            />
                        ) : (
                            <Botao
                                tipo="button"
                                onClick={handleAvancar}
                                disabled={submeterProva.isPending}
                                style="flex items-center gap-x-2 rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                                texto={
                                    <>
                                        Avançar
                                        <FaArrowRight size={14} />
                                    </>
                                }
                            />
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
