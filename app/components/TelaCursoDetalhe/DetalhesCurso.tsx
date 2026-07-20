'use client';

import { BiDetail } from "react-icons/bi";

type DetalhesCursoProps = {
    descricao?: string | null;
};

export default function DetalhesCurso({ descricao }: DetalhesCursoProps) {

    return (
        <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-7">
            <div className="flex items-center gap-x-2 mb-6">
                <BiDetail size={22} className="text-gray-700" />
                <h2 className="text-2xl font-semibold text-gray-900">Descrição</h2>
            </div>
            <div className="text-gray-600 leading-7 space-y-3 max-h-40 overflow-auto">
                <p>{descricao || "Este curso ainda não possui descrição."}</p>
            </div>

        </section>
    );
}
