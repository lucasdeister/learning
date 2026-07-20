'use client';

import Campo from "../Campo/Campo";
import Label from "../Label/Label";
import Paginacao from "../Paginacao/Paginacao";
import Botao from "../Botao/Botao";
import ModalContent from "../ModalContent/ModalContent";
import { useLearningContext } from "@/app/context/LearningContext";
import { usePathname } from "next/navigation";
import Modal from "../Modal/Modal";
import { FiPlus } from "react-icons/fi";
import { IoMdSend } from "react-icons/io";
import Dropdown from "../Dropdown/Dropdown";
import Submenu from "../Submenu/Submenu";
import { MdEngineering, MdManageAccounts, MdOutlineEngineering } from "react-icons/md";
import { LuFilter } from "react-icons/lu";
import { useAuthApplication } from "@/app/hooks/auth/useAuthApplication";

type TelaBaseProps<T> = {
    titulo: string;
    pesquisa: string;
    setPesquisa: (valor: string) => void;
    currentPage: number;
    totalPages: number;
    setCurrentPage: (page: number) => void;
    tabela: React.ReactNode;
    dadosTabela: {
        dados: T[];
        nome: string;
    };
    check_marcado?: boolean;
};

export function TelaBase<T extends object>({
    titulo,
    pesquisa,
    setPesquisa,
    currentPage,
    totalPages,
    setCurrentPage,
    tabela,
    dadosTabela,
    check_marcado
}: TelaBaseProps<T>) {

    const pathname = usePathname();

    const { hasPermissao } = useAuthApplication({
        appName: "learning",
        enabled: true
    });

    const tamanho_icone = 22;

    const {
        modalAberto,
        setModalAberto,
        opcaoModal,
        setOpcaoModal,
        tituloModal,
        setTituloModal,
        setDesativarCampo
    } = useLearningContext();

    function obterConfiguracaoTela(path: string): {
        grupo: string;
        tela: string;
    } {
        const mapa: Record<string, { grupo: string; tela: string }> = {
            '/AdminCurso': { grupo: 'Curso', tela: 'Curso' },
            '/AdminForm': { grupo: 'Form', tela: 'Form' },
            '/AdminFormulario': { grupo: 'Formulário', tela: 'Formulario' }
        };

        const config = mapa[path];

        if (config) return config;

        const nome = path.replace('/', '');
        const singular = nome.endsWith('s') ? nome.slice(0, -1) : nome;

        return {
            grupo: singular,
            tela: singular,
        };
    }

    const configTela = obterConfiguracaoTela(pathname);

    function handleCadastro(): void {
        setDesativarCampo(false);
        setTituloModal(`Criar ${configTela.grupo.toLowerCase()}`);
        setOpcaoModal(`Criar${configTela.tela}`);
        setModalAberto(true);
    }

    const handleFecharModal = () => {
        setOpcaoModal('');
        setModalAberto(false);
    };

    return (
        <div className="flex flex-col w-full flex-1 gap-y-6 p-6">
            <h2 className="text-4xl font-semibold text-zinc-700">{titulo}</h2>

            <div className="flex justify-evenly items-end">
                <div className="flex gap-x-2 w-full">
                    <Botao
                        tipo="button"
                        style={`btn flex items-center justify-center gap-x-2 h-fit`}
                        texto={<><FiPlus size={20} />Criar </>}
                        onClick={handleCadastro}
                    />

                    <Dropdown dadosTabela={dadosTabela} />
                </div>

                <div className="w-2xl">
                    <Label nome_campo="Pesquisa" cor_texto="text-gray-600" htmlFor="pesquisa" />
                    <Campo
                        id="pesquisa"
                        name="pesquisa"
                        tipo="text"
                        value={pesquisa}
                        metodo={(valor) => setPesquisa(String(valor))}
                    />
                </div>
            </div>

            <div className="flex flex-col flex-1">
                {tabela}
            </div>

            <div className="flex justify-center mt-auto">
                {totalPages > 0 && (
                    <Paginacao
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                )}
            </div>

            <Modal titulo={tituloModal} isOpen={modalAberto} onClose={handleFecharModal}>
                <ModalContent
                    opcaoModal={opcaoModal}
                    fecharModal={handleFecharModal}
                />
            </Modal>
        </div>
    );
}

export default TelaBase;
