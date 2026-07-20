'use client';

import { useRouter } from "next/navigation";
import { FiArrowLeft, FiClock } from "react-icons/fi";
import { AulaSelecionada } from "./types";

type ResumoAulaProps = {
    idCurso: number;
    descricao?: string | null;
    aulaSelecionada?: AulaSelecionada;
    formatarTempoSubsecao: (tempo: string | number | null | undefined) => string;
};

export default function ResumoAula({
    idCurso,
    descricao,
    aulaSelecionada,
    formatarTempoSubsecao
}: ResumoAulaProps) {
    const router = useRouter();

    return (
        <section className="mt-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <button
                        type="button"
                        onClick={() => router.push(`/curso-detalhe/${idCurso}`)}
                        className="mb-2 flex items-center gap-x-1 text-sm text-blue-700 hover:text-blue-900 cursor-pointer"
                    >
                        <FiArrowLeft size={16} />
                        Voltar para detalhes
                    </button>

                    <span className="text-sm font-medium text-blue-700">
                        Aula atual
                    </span>

                    <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                        {aulaSelecionada?.nome ?? "Nenhuma aula cadastrada"}
                    </h2>
                </div>

                <span className="flex shrink-0 items-center gap-x-2 rounded bg-gray-100 px-3 py-1 text-sm text-gray-600">
                    <FiClock size={15} />
                    {aulaSelecionada ? formatarTempoSubsecao(aulaSelecionada.tempo) : "0 min"}
                </span>
            </div>

            <p className="mt-4 text-gray-600 max-h-72 overflow-auto">
                {descricao || "Selecione uma aula na lateral para iniciar o conteúdo do curso."}
            </p>
        </section>
    );
}
