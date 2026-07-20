'use client';

type ItemSubsecaoProps = {
    nome: string;
    tempo: string;
    concluido: boolean;
    tipo?: 'CONTEUDO' | 'FORMULARIO';
};

export default function ItemSubsecao({
    nome,
    tempo,
    concluido,
    tipo
}: ItemSubsecaoProps) {
    const formulario = tipo === 'FORMULARIO';

    return (
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center gap-x-3">
                <input
                    type="checkbox"
                    checked={concluido}
                    readOnly
                    disabled
                    className="accent-blue-600 w-4 h-4 disabled:opacity-50"
                    aria-label={
                        formulario
                            ? `Conclusão do formulário ${nome}`
                            : `Conclusão da aula ${nome}`
                    }
                    title={formulario ? 'Formulários são concluídos pelo envio do formulário' : undefined}
                />
                <span className="text-gray-700">
                    {nome}
                </span>
            </div>
            <span className="text-sm text-gray-500">
                {tempo}
            </span>

        </div>
    );
}
