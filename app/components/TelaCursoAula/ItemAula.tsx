'use client';

import { FaFileAlt, FaFilePdf } from "react-icons/fa";
import { MdOutlineOndemandVideo } from "react-icons/md";
import ISubSecao from "@/app/Interface/ISubSecao";

type ItemAulaProps = {
    subsecao: ISubSecao;
    selecionada: boolean;
    onSelecionar: () => void;
    onToggleConclusao: (concluido: boolean) => void;
    formatarTempoSubsecao: (tempo: string | number | null | undefined) => string;
};

function obterCaminhoArquivo(urlArquivo?: string) {
    if (!urlArquivo) return "";

    try {
        const urlParseada = new URL(urlArquivo, "http://local");

        return urlParseada.searchParams.get("path") ?? urlParseada.pathname;
    } catch {
        return urlArquivo.split("?")[0].split("#")[0];
    }
}

function obterIconeSubsecao(url?: string) {
    const urlNormalizada = obterCaminhoArquivo(url).toLowerCase();
    const tamanho_icones = 14

    if (urlNormalizada.endsWith(".mp4")) {
        return <MdOutlineOndemandVideo size={tamanho_icones} className="" />;
    }

    if (urlNormalizada.endsWith(".pdf")) {
        return <FaFilePdf size={tamanho_icones} className="" />;
    }

    return <FaFileAlt size={tamanho_icones} className="" />;
}

export default function ItemAula({
    subsecao,
    selecionada,
    onSelecionar,
    onToggleConclusao,
    formatarTempoSubsecao
}: ItemAulaProps) {
    const bloqueiaConclusaoManual = subsecao.tipo === 'FORMULARIO';

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (event.key !== 'Enter' && event.key !== ' ') return;

        event.preventDefault();
        onSelecionar();
    }

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onSelecionar}
            onKeyDown={handleKeyDown}
            className={`grid grid-cols-[auto_1fr_auto] items-center gap-x-3 border-t border-gray-100 p-4 cursor-pointer
                text-left transition ${selecionada ? "bg-blue-50 text-blue-800" : "hover:bg-gray-50 text-gray-700"}`}>
            <input
                type="checkbox"
                checked={Boolean(subsecao.concluidoUsuario)}
                disabled={bloqueiaConclusaoManual}
                onClick={(event) => event.stopPropagation()}
                onChange={(event) => onToggleConclusao(event.target.checked)}
                className="h-4 w-4 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label={
                    bloqueiaConclusaoManual
                        ? `A conclusão do formulário ${subsecao.nome} não pode ser marcada manualmente`
                        : `Concluir aula ${subsecao.nome}`
                }
                title={bloqueiaConclusaoManual ? 'Formulários não podem ser marcados manualmente' : undefined}
            />

            <span className="min-w-0 truncate text-sm">
                {subsecao.ordem}. {subsecao.nome}
            </span>

            <span className="flex items-center gap-x-1 text-xs text-gray-500">
                {obterIconeSubsecao(subsecao.url)}
                {formatarTempoSubsecao(subsecao.tempo)}
            </span>
        </div>
    );
}
