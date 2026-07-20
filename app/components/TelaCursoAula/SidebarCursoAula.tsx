'use client';

import { FaChevronDown } from "react-icons/fa6";
import { FiClock } from "react-icons/fi";
import ICurso from "@/app/Interface/ICurso";
import ISecao from "@/app/Interface/ISecao";
import ISubSecao from "@/app/Interface/ISubSecao";
import { AulaSelecionada } from "./types";
import ItemAula from "./ItemAula";

type SidebarCursoAulaProps = {
    curso: ICurso;
    aulas: AulaSelecionada[];
    secoes: ISecao[];
    aulaSelecionada?: AulaSelecionada;
    tempoTotalCurso: string;
    secoesAbertas: Record<number, boolean>;
    onToggleSecao: (secao: ISecao) => void;
    onSelecionarAula: (idAula?: number) => void;
    onToggleConclusaoSubsecao: (subsecao: ISubSecao, concluido: boolean) => void;
    obterTempoSecao: (secao: ISecao) => string;
    formatarTempoSubsecao: (tempo: string | number | null | undefined) => string;
};

export default function SidebarCursoAula({
    curso,
    aulas,
    secoes,
    aulaSelecionada,
    tempoTotalCurso,
    secoesAbertas,
    onToggleSecao,
    onSelecionarAula,
    onToggleConclusaoSubsecao,
    obterTempoSecao,
    formatarTempoSubsecao
}: SidebarCursoAulaProps) {
    const totalAulasConcluidas = aulas.filter((aula) => aula.concluidoUsuario).length;

    return (
        <aside className="border-l border-gray-200 bg-white shadow-sm">
            <div className="flex h-full min-h-130 flex-col">
                <div className="border-b border-gray-200 p-5 flex flex-col gap-y-4">
                    <div className="flex">
                        {curso.nome}
                    </div>

                    <div className="flex justify-between">
                        <p className="mt-2 text-sm text-gray-500">Aulas: {totalAulasConcluidas} / {aulas.length}</p>
                        <div className="flex gap-x-3">
                            <span className="rounded bg-blue-100 px-3 py-1 text-sm text-blue-700">
                                {curso.setor}
                            </span>
                            <span className="flex items-center gap-x-2 rounded bg-green-100 px-3 py-1 text-sm text-green-700">
                                <FiClock size={15} />
                                {tempoTotalCurso}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto bg-gray-50">
                    {secoes.map((secao) => {
                        const chaveSecao = secao.id ?? secao.ordem ?? 0;
                        const aberta = secoesAbertas[chaveSecao] ?? true;
                        const subsecoes = secao.subsecoes ?? [];
                        const totalSubsecoesConcluidas = subsecoes.filter((subsecao) => subsecao.concluidoUsuario).length;

                        return (
                            <div key={chaveSecao} className="border-b border-gray-200 bg-white">
                                <button
                                    type="button"
                                    onClick={() => onToggleSecao(secao)}
                                    aria-expanded={aberta}
                                    className="flex w-full items-start justify-between gap-x-3 bg-gray-100 border border-l-0 border-r-0 border-t-0 border-b-gray-200 border-t-gray-200 p-4 text-left hover:bg-gray-100">
                                    <div>
                                        <h3 className="font-semibold text-gray-900">
                                            Seção {secao.ordem}: {secao.nome}
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-500">{totalSubsecoesConcluidas} / {subsecoes.length} | {obterTempoSecao(secao)}</p>
                                    </div>

                                    <FaChevronDown
                                        size={14}
                                        className={`mt-1 shrink-0 text-gray-600 transition-transform ${aberta ? "rotate-0" : "-rotate-90"}`}
                                    />
                                </button>

                                {aberta && (
                                    <div className="flex flex-col">
                                        {subsecoes.length > 0 ? (
                                            subsecoes.map((subsecao) => (
                                                <ItemAula
                                                    key={subsecao.id ?? `${secao.id}-${subsecao.ordem}`}
                                                    subsecao={subsecao}
                                                    selecionada={subsecao.id === aulaSelecionada?.id}
                                                    onSelecionar={() => onSelecionarAula(subsecao.id)}
                                                    onToggleConclusao={(concluido) => onToggleConclusaoSubsecao(subsecao, concluido)}
                                                    formatarTempoSubsecao={formatarTempoSubsecao}
                                                />
                                            ))
                                        ) : (
                                            <div className="border-t border-gray-100 p-4 text-sm text-gray-500">
                                                Nenhuma aula cadastrada nesta seção.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}
