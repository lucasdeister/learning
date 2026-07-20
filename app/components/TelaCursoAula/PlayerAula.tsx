'use client';

import { FaPlay } from "react-icons/fa6";
import { AulaSelecionada } from "./types";

type PlayerAulaProps = {
    aulaSelecionada?: AulaSelecionada;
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

export default function PlayerAula({
    aulaSelecionada,
    formatarTempoSubsecao
}: PlayerAulaProps) {
    const arquivoUrl = aulaSelecionada?.url?.startsWith("http") || aulaSelecionada?.url?.startsWith("/")
        ? aulaSelecionada.url
        : undefined;

    const arquivoSemParametros = obterCaminhoArquivo(arquivoUrl).toLowerCase();
    const ehVideo = arquivoSemParametros.endsWith(".mp4");
    const ehPdf = arquivoSemParametros.endsWith(".pdf");

    return (
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="relative flex aspect-video items-center justify-center bg-slate-950">
                {arquivoUrl && ehVideo ? (
                    <video
                        key={arquivoUrl}
                        src={arquivoUrl}
                        controls
                        className="h-full w-full bg-slate-950"
                    />
                ) : arquivoUrl && ehPdf ? (
                    <iframe
                        key={arquivoUrl}
                        src={arquivoUrl}
                        title={aulaSelecionada ? `PDF - ${aulaSelecionada.nome}` : "PDF da aula"}
                        className="h-full w-full bg-white"
                    />
                ) : (
                    <>
                        <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-black/70 to-transparent" />

                        <button
                            type="button"
                            className="cursor-pointer z-10 flex h-24 w-24 items-center justify-center rounded-full bg-white/95 text-blue-700 shadow-lg transition hover:scale-105 hover:bg-blue-50"
                            aria-label="Reproduzir aula"
                        >
                            <FaPlay size={34} className="ml-1" />
                        </button>

                        <div className="absolute bottom-5 left-6 right-6 z-10">
                            <div className="h-1.5 overflow-hidden rounded-full bg-white/30">
                                <div className="h-full w-1/4 rounded-full bg-blue-500" />
                            </div>

                            <div className="mt-3 flex items-center justify-between text-sm text-white">
                                <span>0:00</span>
                                <span>{aulaSelecionada ? formatarTempoSubsecao(aulaSelecionada.tempo) : "0 min"}</span>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
