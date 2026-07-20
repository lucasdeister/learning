
import { FaChevronDown, FaChevronUp } from "react-icons/fa6";


type SortDirection = 'asc' | 'desc' | null;

interface TableHeaderProps {
    columns: string[];
    onSort: (columnName: string) => void;
    sortColumn: string | null;
    sortDirection: SortDirection;
    colorHeader: string;
}

const TableHeader = ({ columns, onSort, sortColumn, sortDirection, colorHeader }: TableHeaderProps) => {

    const handleOrdenar = (coluna: string): void => {
        onSort(coluna);
    }

    return (
        <thead className={`uppercase ${colorHeader} text-slate-200 h-12 text-base font-light`}>
            <tr>
                {columns.map((coluna) => {
                    const lower_column = coluna.toLowerCase();
                    const isClickable = lower_column !== "ações" && lower_column !== "descrição" && lower_column !== "mover" && lower_column !== "cnpj";

                    let key: string | null = null;
                    switch (lower_column) {
                        case 'id':
                            key = 'id';
                            break;
                        case 'nome':
                            key = 'nome';
                            break;
                        case 'sigla':
                            key = 'sigla';
                            break;
                        case 'razão social':
                            key = 'razao_social';
                            break;
                        case 'link':
                            key = 'link';
                            break;
                        case 'link publicação':
                            key = 'link_publicacao';
                            break;
                        default:
                            key = null;
                    }

                    // 🆕 Verifica se a coluna atual é a coluna de ordenação
                    const isSorted = key === sortColumn;

                    return (
                        <th key={coluna}>
                            <div className={`flex items-center justify-center gap-x-2 h-full w-full ${isClickable ? "cursor-pointer" : ""}`}
                                onClick={isClickable ? () => handleOrdenar(coluna) : undefined}>
                                <span className="select-none">
                                    {coluna}
                                </span>

                                {/* 🆕 Renderiza a seta de ordenação APENAS se for a coluna atualmente ordenada */}
                                {isSorted && sortDirection === 'asc' && (
                                    <FaChevronUp
                                        size={16}
                                        className="opacity-100" // Opacidade 100% para indicar que está ativa
                                    />
                                )}
                                {isSorted && sortDirection === 'desc' && (
                                    <FaChevronDown
                                        size={16}
                                        className="opacity-100" // Opacidade 100% para indicar que está ativa
                                    />
                                )}
                                {/* 💡 Remove o ChevronUp de dentro do isClickable para não duplicar o clique */}
                                {!isSorted && isClickable && (
                                    // 🆕 Adiciona uma seta neutra ou ChevronUp/Down para indicar que é ordenável, mas não a coluna ativa
                                    <FaChevronDown
                                        size={16}
                                        className="opacity-30"
                                    />
                                )}
                            </div>
                        </th>
                    );
                })}
            </tr>
        </thead>
    );
};

export default TableHeader;
