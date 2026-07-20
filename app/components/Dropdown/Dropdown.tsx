import { useEffect, useRef, useState } from 'react';
import { FaChevronDown } from "react-icons/fa";
import { LuFileSpreadsheet } from "react-icons/lu";
import { FiFileText } from "react-icons/fi";
// import Modal from '../../ModalEdicao/ModalEdicao';
import Botao from '../Botao/Botao';
import { useLearningContext } from '@/app/context/LearningContext';

interface DropdownProps<T extends object> {
    dadosTabela: {
        dados: T[];
        nome: string;
    };
}

const Dropdown = <T extends object>({ dadosTabela }: DropdownProps<T>) => {

    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const stylesOptions = `relative left-3 top-2 cursor-pointer`

    const tamanhoIcones = 16

    const arrayOpcoes = [
        {
            nome: "Planilha",
            icone: <LuFileSpreadsheet className={stylesOptions} size={tamanhoIcones} />,
        },
        {
            nome: "PDF",
            icone: <FiFileText className={stylesOptions} size={tamanhoIcones} />,
        },

    ];

    // const { exportarXlsx, exportarPdfGeneric, notify } = useLearningContext();

    const handleAction = async (action: string): Promise<void> => {

        setIsOpen(false);

        // switch (action) {
        //     case 'Planilha':
        //         exportarXlsx(dadosTabela.dados, dadosTabela.nome);
        //         break;
        //     case 'PDF':
        //         exportarPdfGeneric(dadosTabela.dados, dadosTabela.nome);
        //         break;
        //     default:
        //         console.log("Ação não tratada:", action);
        //         break;
        // }

    };

    useEffect(() => {

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };


    }, []);

    const handleAbrircombo = () => {

        if (dadosTabela.dados.length > 0) {
            setIsOpen(!isOpen)
        } else{
            // notify('Warning', 'Não existem dados para exportar!')
        }
    }

    return (
        <div className="relative inline-block text-left right-1 xl:right-0" ref={dropdownRef}>
            <Botao
                onClick={handleAbrircombo}
                tipo="button"
                style="btn_combo flex items-center justify-center gap-x-2 h-fit"
                texto={
                    <> <FaChevronDown className="relative" size={20} />Exportar</>
                }
            />

            {isOpen && (
                <div className={`absolute z-30 w-28 md:w-36 h-20
                                rounded-md shadow-lg bg-white`}>
                    <div className="flex flex-col h-full gap-2 relative top-1">
                        {arrayOpcoes
                            .map((opcao, index) => (
                                <div key={index}
                                    onClick={() => handleAction(opcao.nome)}
                                    className={`flex text-gray-500 transition-colors duration-500 ease-in-out
                                    ${opcao.nome === 'PDF' ? 'hover:bg-blue-100' : 'hover:bg-green-100'}`}>
                                    <span>{opcao.icone}</span>
                                    <Botao
                                        style={`text-gray-700 cursor-pointer w-full h-8 text-center text-sm md:text-base`}
                                        texto={opcao.nome}
                                        tipo="button"
                                    />
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
};
export default Dropdown;

