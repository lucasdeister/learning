'use client';

import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

import ItemSubsecao from "./ItemSubsecao";

type SubsecoesProps = {
    nome: string;
    tempo: string;
    concluido: boolean;
    tipo?: 'CONTEUDO' | 'FORMULARIO';
};

type CardSecaoProps = {
    titulo: string;
    progresso: string;
    subsecoes: SubsecoesProps[];
};

export default function CardSecao({
    titulo,
    progresso,
    subsecoes
}: CardSecaoProps) {
    const [aberta, setAberta] = useState(true);

    function handleToggleSecao() {
        setAberta((estadoAtual) => !estadoAtual);
    }

    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden">

            <button
                type="button"
                onClick={handleToggleSecao}
                aria-expanded={aberta}
                className={`w-full flex items-center justify-between bg-gray-50 p-4 text-left ${aberta ? "border-b border-gray-200" : ""}`}
            >

                <div className="flex items-center gap-x-3">

                    <FaChevronDown
                        size={17}
                        className={`transition-transform duration-200 ${aberta ? "rotate-0" : "-rotate-90"}`}
                    />

                    <span className="text-gray-800">
                        {titulo}
                    </span>

                </div>

                <span className="text-sm text-gray-700">
                    {progresso}
                </span>

            </button>

            {aberta && (
                <div className="flex flex-col">

                    {subsecoes.map((subsecao, index) => (
                        <ItemSubsecao
                            key={index}
                            nome={subsecao.nome}
                            tempo={subsecao.tempo}
                            concluido={subsecao.concluido}
                            tipo={subsecao.tipo}
                        />
                    ))}

                </div>
            )}

        </div>
    );
}
