import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usePathname } from "next/navigation";
import { useLearningContext } from '@/app/context/LearningContext';
import { confirm } from '../../Confirm/Confirm';
import { FaRegTrashAlt } from "react-icons/fa";
import { LuPencil } from "react-icons/lu";
import Botao from '../../Botao/Botao';
import ICurso from '@/app/Interface/ICurso';
import { useAuthApplication } from "@/app/hooks/auth/useAuthApplication";
import ISecao from '@/app/Interface/ISecao';
import IFormulario from '@/app/Interface/IFormulario';
import ISubSecao from '@/app/Interface/ISubSecao';


interface ActionProps {
    entity: string;
    id_item_entity: number;
    codigo?: string;
    situacao?: string;
    status?: string;
}

const Action = ({ entity, id_item_entity, codigo, situacao = '' }: ActionProps) => {

    const TAMANHO_ICONES = 20
    const styles = `flex border-2 gap-x-2 rounded cursor-pointer p-1.5 transition-colors duration-500 ease-in-out`

    const queryClient = useQueryClient();

    const { notify, setModalAberto, setTituloModal, setOpcaoModal, setSubModal, normalizarEntity, setIdCursoAtual, setIdSecao, setIdSubSecao,
        setTituloSubModal, setSubModalAberto, setEntidadeEditando } = useLearningContext();

    // const pathname = usePathname();

    const { hasPermissao } = useAuthApplication({
        appName: "learning",
        enabled: true
    });

    const podeEditar = hasPermissao('editar', entity);
    const podeExcluir = hasPermissao('excluir', entity);

    const mutationDelete = useMutation({
        mutationFn: (id_item_entity: number) => deletarPorId(id_item_entity, entity),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [`${normalizarEntity(entity, 'lower')}`] });
            notify("Sucesso", `Remoção realizada com sucesso!`);
        },
        onError: (error) => {
            notify("Erro", error instanceof Error ? error.message : `Não foi possível remover o item.`);
        },
    });

    async function deletarPorId(id: number, entity: string) {

        const resposta = await fetch(`api/deletar${normalizarEntity(entity, "capitalize")}?id=${id}`, {
            method: "DELETE",
        });

        const dados = await resposta.json();
        if (!resposta.ok) throw new Error(dados.erro || `Erro ao excluir ${entity}`);
        return dados;
    }

    const handleExcluir = async (id_item_entity: number, entity: string) => {

        if (!podeExcluir) {
            notify("Warning", "Você não possui permissão para excluir.");
            return;
        }

        const result = await confirm({ message: `Tem certeza que deseja remover o item?` });

        if (!result) return;

        mutationDelete.mutate(id_item_entity);
    };


    async function obterDadosEntity(id: number, entidade: string): Promise<ICurso | ISecao | ISubSecao | IFormulario | undefined> {

        try {
            const response = await fetch(`/api/obter${normalizarEntity(entidade, "capitalize")}?id=${encodeURIComponent(id)}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Erro ao buscar ${entidade}`);
            }

            return data;

        } catch (error) {
            console.error(`Erro ao buscar ${entidade}:`, error);
            return undefined;
        }
    }


    const handleEditar = async (id_item_entity: number, entity: string): Promise<void> => {

        const titulo = `Editar ${entity.toLowerCase()}`;
        const opcao = `Editar${normalizarEntity(entity, "capitalize")}`;

        const dados = await obterDadosEntity(id_item_entity, entity);

        if (!dados) {
            notify("Erro", `Não foi possível carregar os dados de ${entity}.`);
            return;
        }

        setEntidadeEditando(dados);

        if (dados.id) {
            if (entity.toLowerCase() === "curso") {
                setIdCursoAtual(dados.id);
            } else if (entity.toLowerCase() === "seção") {
                setIdSecao(dados.id);
            } else if (entity.toLowerCase() === "subseção") {
                setIdSubSecao(dados.id);
            }
        }

        if (entity.toLowerCase() === "seção" || entity.toLocaleLowerCase() === "subseção") {
            setTituloSubModal(titulo);
            setSubModal(opcao);
            setSubModalAberto(true);
        } else {
            setTituloModal(titulo);
            setOpcaoModal(opcao);
            setModalAberto(true);
        }
    };

    return (
        <div className="flex gap-x-2 justify-center">
            <Botao
                style={`${styles} text-blue-500 hover:bg-blue-200`}
                tipo="button"
                texto={
                    <>
                        <LuPencil size={TAMANHO_ICONES} />
                        Editar
                    </>
                }
                onClick={() => handleEditar(id_item_entity, entity)}
            />

            <Botao
                style={`${styles} text-red-500 hover:bg-red-200`}
                tipo="button"
                texto={
                    <>
                        <FaRegTrashAlt size={TAMANHO_ICONES} />
                        Excluir
                    </>
                }
                onClick={() => handleExcluir(id_item_entity, entity)}
            />
        </div>
    );
};


export default Action;
