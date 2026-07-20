'use client';

import {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useState
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { FaPlus, FaRegTrashAlt } from 'react-icons/fa';
import { LuPencil } from 'react-icons/lu';
import Campo from '../Campo/Campo';
import Label from '../Label/Label';
import Botao from '../Botao/Botao';
import LinhaTabela from '../LinhaTabela/LinhaTabela';
import Tabela from '../Tabela/Tabela';
import IFormulario, { IFormularioAlternativa, IFormularioPergunta } from '@/app/Interface/IFormulario';
import { useLearningContext } from '@/app/context/LearningContext';

export interface FormFormularioRef {
    submitForm: () => Promise<boolean>;
}

type FormFormularioProps = {
    id?: number;
    nome?: string;
    perguntas?: IFormularioPergunta[];
};

const perguntaVazia = (ordem: number): IFormularioPergunta => ({
    texto: '',
    ordem,
    resposta: '',
    alternativas: []
});

const colunasAlternativas = ['Ordem', 'Alternativa', 'Correta', 'Ações'];

function obterPrefixoAlternativa(indice: number) {
    let numero = indice;
    let prefixo = '';

    do {
        prefixo = String.fromCharCode(65 + (numero % 26)) + prefixo;
        numero = Math.floor(numero / 26) - 1;
    } while (numero >= 0);

    return `${prefixo})`;
}

function limparTextoAlternativa(texto: string) {
    return texto.replace(/^[A-Z]+\)\s*/i, '').trim();
}

function perguntaTemConteudo(pergunta: IFormularioPergunta) {
    return !!pergunta.texto.trim() ||
        !!pergunta.resposta ||
        pergunta.alternativas.some((alternativa) => alternativa.texto.trim());
}

const FormFormulario = forwardRef<FormFormularioRef, FormFormularioProps>(({
    id,
    nome = '',
    perguntas = []
}, ref) => {
    const nomeEntidade = 'Formulario';

    const [formulario, setFormulario] = useState<IFormulario>({
        nome: '',
        perguntas: [perguntaVazia(1)]
    });
    const [perguntaSelecionadaOrdem, setPerguntaSelecionadaOrdem] = useState(1);
    const [novaAlternativa, setNovaAlternativa] = useState('');
    const [alternativaEditandoOrdem, setAlternativaEditandoOrdem] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    const {
        notify,
        opcaoModal,
        criarEntidade,
        editarEntidade
    } = useLearningContext();

    const queryClient = useQueryClient();

    const perguntaSelecionada = formulario.perguntas.find(
        (pergunta) => pergunta.ordem === perguntaSelecionadaOrdem
    ) ?? formulario.perguntas[0];

    useEffect(() => {
        if (opcaoModal === `Editar${nomeEntidade}`) {
            const perguntasOrdenadas = perguntas.length > 0
                ? [...perguntas]
                    .sort((a, b) => a.ordem - b.ordem)
                    .map((pergunta, index) => ({
                        ...pergunta,
                        ordem: index + 1,
                        resposta: limparTextoAlternativa(pergunta.resposta),
                        alternativas: [...(pergunta.alternativas ?? [])]
                            .sort((a, b) => a.ordem - b.ordem)
                            .map((alternativa) => ({
                                ...alternativa,
                                texto: limparTextoAlternativa(alternativa.texto)
                            }))
                    }))
                : [perguntaVazia(1)];

            setFormulario({
                id,
                nome,
                perguntas: perguntasOrdenadas
            });
            setPerguntaSelecionadaOrdem(perguntasOrdenadas[0]?.ordem ?? 1);
            setNovaAlternativa('');
            setAlternativaEditandoOrdem(null);

            return;
        }

        setFormulario({
            nome: '',
            perguntas: [perguntaVazia(1)]
        });
        setPerguntaSelecionadaOrdem(1);
        setNovaAlternativa('');
        setAlternativaEditandoOrdem(null);
    }, [id, nome, opcaoModal, perguntas]);

    function handleChangeNome(valor: string) {
        setFormulario((estadoAtual) => ({
            ...estadoAtual,
            nome: valor
        }));
    }

    function atualizarPerguntaSelecionada(atualizacao: Partial<IFormularioPergunta>) {
        setFormulario((estadoAtual) => ({
            ...estadoAtual,
            perguntas: estadoAtual.perguntas.map((pergunta) =>
                pergunta.ordem === perguntaSelecionadaOrdem
                    ? { ...pergunta, ...atualizacao }
                    : pergunta
            )
        }));
    }

    function handleAdicionarPergunta() {
        if (!perguntaSelecionada?.texto.trim()) {
            notify('Warning', 'Preencha a pergunta atual antes de adicionar outra.');
            return;
        }

        const novaOrdem = formulario.perguntas.length + 1;
        setFormulario((estadoAtual) => ({
            ...estadoAtual,
            perguntas: [
                ...estadoAtual.perguntas,
                perguntaVazia(novaOrdem)
            ]
        }));
        setPerguntaSelecionadaOrdem(novaOrdem);
        setNovaAlternativa('');
        setAlternativaEditandoOrdem(null);
    }

    function handleRemoverPergunta(ordem: number) {
        if (formulario.perguntas.length === 1) {
            notify('Warning', 'O formulário deve possuir ao menos uma pergunta.');
            return;
        }

        setFormulario((estadoAtual) => {
            const perguntasAtualizadas = estadoAtual.perguntas
                .filter((pergunta) => pergunta.ordem !== ordem)
                .map((pergunta, index) => ({
                    ...pergunta,
                    ordem: index + 1
                }));

            const proximaSelecionada = perguntasAtualizadas[0]?.ordem ?? 1;
            setPerguntaSelecionadaOrdem(proximaSelecionada);
            setNovaAlternativa('');
            setAlternativaEditandoOrdem(null);

            return {
                ...estadoAtual,
                perguntas: perguntasAtualizadas
            };
        });
    }

    function handleMarcarRespostaCorreta(texto: string) {
        atualizarPerguntaSelecionada({ resposta: texto });
    }

    function handleAdicionarAlternativa() {
        const texto = limparTextoAlternativa(novaAlternativa);

        if (!texto) {
            notify('Warning', 'Informe uma alternativa.');
            return;
        }

        if (perguntaSelecionada.alternativas.some((alternativa) => alternativa.texto.toLowerCase() === texto.toLowerCase())) {
            notify('Warning', 'Esta alternativa já foi adicionada nesta pergunta.');
            return;
        }

        const alternativasAtualizadas = [
            ...perguntaSelecionada.alternativas,
            {
                texto,
                ordem: perguntaSelecionada.alternativas.length + 1
            }
        ];

        atualizarPerguntaSelecionada({
            alternativas: alternativasAtualizadas,
            resposta: perguntaSelecionada.resposta || texto
        });
        setNovaAlternativa('');
    }

    function handleEditarAlternativa(alternativa: IFormularioAlternativa) {
        setNovaAlternativa(limparTextoAlternativa(alternativa.texto));
        setAlternativaEditandoOrdem(alternativa.ordem);
    }

    function handlePrepararNovaAlternativa() {
        setNovaAlternativa('');
        setAlternativaEditandoOrdem(null);
    }

    function handleChangeAlternativa(valor: string) {
        setNovaAlternativa(valor);

        if (alternativaEditandoOrdem === null) {
            return;
        }

        const texto = limparTextoAlternativa(valor);

        const alternativaAtual = perguntaSelecionada.alternativas.find(
            (alternativa) => alternativa.ordem === alternativaEditandoOrdem
        );

        const alternativasAtualizadas = perguntaSelecionada.alternativas.map((alternativa) =>
            alternativa.ordem === alternativaEditandoOrdem
                ? { ...alternativa, texto }
                : alternativa
        );

        atualizarPerguntaSelecionada({
            alternativas: alternativasAtualizadas,
            resposta: perguntaSelecionada.resposta === alternativaAtual?.texto ? texto : perguntaSelecionada.resposta
        });
    }

    function handleRemoverAlternativa(ordem: number) {
        if (alternativaEditandoOrdem === ordem) {
            handlePrepararNovaAlternativa();
        }

        const alternativasAtualizadas = perguntaSelecionada.alternativas
            .filter((alternativa) => alternativa.ordem !== ordem)
            .map((alternativa, index) => ({
                ...alternativa,
                ordem: index + 1
            }));

        const respostaAindaExiste = alternativasAtualizadas.some((alternativa) => alternativa.texto === perguntaSelecionada.resposta);

        atualizarPerguntaSelecionada({
            alternativas: alternativasAtualizadas,
            resposta: respostaAindaExiste ? perguntaSelecionada.resposta : alternativasAtualizadas[0]?.texto ?? ''
        });
    }

    function validarFormulario() {
        if (!formulario.nome.trim()) {
            notify('Erro', 'Preencha o nome do formulário.');
            return false;
        }

        const perguntasComConteudo = formulario.perguntas.filter(perguntaTemConteudo);

        if (perguntasComConteudo.length === 0) {
            notify('Erro', 'Informe ao menos uma pergunta.');
            return false;
        }

        const perguntaInvalida = perguntasComConteudo.find((pergunta) => {
            const respostaExiste = pergunta.alternativas.some((alternativa) => alternativa.texto === pergunta.resposta);

            return !pergunta.texto.trim() ||
                pergunta.alternativas.length < 2 ||
                !pergunta.resposta ||
                !respostaExiste;
        });

        if (perguntaInvalida) {
            notify('Erro', 'Cada pergunta deve possuir texto, ao menos duas alternativas e uma resposta válida.');
            return false;
        }

        return true;
    }

    async function handleSubmit() {
        if (!validarFormulario()) return false;

        setLoading(true);

        try {
            const perguntasComConteudo = formulario.perguntas.filter(perguntaTemConteudo);

            const payload: IFormulario = {
                ...formulario,
                perguntas: perguntasComConteudo.map((pergunta, indexPergunta) => ({
                    texto: pergunta.texto,
                    ordem: indexPergunta + 1,
                    resposta: limparTextoAlternativa(pergunta.resposta),
                    alternativas: pergunta.alternativas.map((alternativa, indexAlternativa) => ({
                        texto: limparTextoAlternativa(alternativa.texto),
                        ordem: indexAlternativa + 1
                    }))
                }))
            };

            if (opcaoModal === `Editar${nomeEntidade}` && id) {
                await editarEntidade<IFormulario>(nomeEntidade, id, payload);
            } else {
                await criarEntidade<IFormulario>(nomeEntidade, payload);
            }

            await queryClient.invalidateQueries({ queryKey: ['formulario'] });

            return true;
        } catch (error) {
            console.error(error);
            notify('Erro', 'Erro ao salvar o formulário.');
            return false;
        } finally {
            setLoading(false);
        }
    }

    useImperativeHandle(ref, () => ({
        submitForm: handleSubmit
    }));

    return (
        <form
            className="flex w-full flex-col gap-5 p-6"
            onSubmit={(event) => event.preventDefault()}
        >
            <div className="flex flex-col gap-y-3">
                <Label nome_campo="Nome" htmlFor="nome_formulario" />
                <Campo
                    id="nome_formulario"
                    name="nome_formulario"
                    tipo="text"
                    value={formulario.nome}
                    metodo={handleChangeNome}
                />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto]">
                <div className="flex flex-col gap-y-3">
                    <Label nome_campo={`Pergunta ${perguntaSelecionada?.ordem ?? 1}`} htmlFor="pergunta_formulario" />
                    <Campo
                        id="pergunta_formulario"
                        name="pergunta_formulario"
                        tipo="text"
                        value={perguntaSelecionada?.texto ?? ''}
                        metodo={(valor) => atualizarPerguntaSelecionada({ texto: valor })}
                    />
                </div>

                <div className="flex items-end">
                    <Botao
                        tipo="button"
                        onClick={handleAdicionarPergunta}
                        style="flex h-12 items-center justify-center gap-x-2 rounded border-2 px-3 text-blue-600 transition-colors hover:bg-blue-100"
                        texto={
                            <>
                                <FaPlus size={15} />
                                Adicionar
                            </>
                        }
                    />
                </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white">
                <div className="border-b border-gray-200 p-4">
                    <h3 className="font-semibold text-gray-700">Perguntas</h3>
                </div>
                <div className="max-h-36 overflow-auto">
                    {formulario.perguntas.map((pergunta) => (
                        <Botao
                            key={pergunta.ordem}
                            tipo="button"
                            onClick={() => {
                                setPerguntaSelecionadaOrdem(pergunta.ordem);
                                handlePrepararNovaAlternativa();
                            }}
                            style={`grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 border-b border-gray-100 p-3 text-left transition ${pergunta.ordem === perguntaSelecionadaOrdem
                                ? 'bg-blue-50 text-blue-800'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                            texto={
                                <>
                                    <span className="font-semibold">{pergunta.ordem}</span>
                                    <span className="truncate text-sm">
                                        {pergunta.texto || 'Pergunta sem texto'}
                                    </span>
                                    <span
                                        role="button"
                                        tabIndex={0}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            handleRemoverPergunta(pergunta.ordem);
                                        }}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter' || event.key === ' ') {
                                                event.preventDefault();
                                                event.stopPropagation();
                                                handleRemoverPergunta(pergunta.ordem);
                                            }
                                        }}
                                        className="rounded p-1 text-red-500 hover:bg-red-100"
                                    >
                                        <FaRegTrashAlt size={14} />
                                    </span>
                                </>
                            }
                        />
                    ))}
                </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white">
                <div className="grid grid-cols-1 gap-3 border-b border-gray-200 p-4 md:grid-cols-[1fr_auto]">
                    <div className="flex flex-col gap-y-3">
                        <Label nome_campo="Alternativa" htmlFor="nova_alternativa" />
                        <Campo
                            id="nova_alternativa"
                            name="nova_alternativa"
                            tipo="text"
                            value={novaAlternativa}
                            metodo={handleChangeAlternativa}
                        />
                    </div>

                    <div className="flex items-end gap-x-2">
                        {alternativaEditandoOrdem === null ? (
                            <Botao
                                tipo="button"
                                onClick={handleAdicionarAlternativa}
                                style="flex h-12 items-center justify-center gap-x-2 rounded border-2 px-3 text-blue-600 transition-colors hover:bg-blue-100"
                                texto={
                                    <>
                                        <FaPlus size={15} />
                                        Adicionar
                                    </>
                                }
                            />
                        ) : (
                            <Botao
                                tipo="button"
                                onClick={handlePrepararNovaAlternativa}
                                style="flex h-12 items-center justify-center gap-x-2 rounded border-2 px-3 text-blue-600 transition-colors hover:bg-blue-100"
                                texto={
                                    <>
                                        <FaPlus size={15} />
                                        Nova alternativa
                                    </>
                                }
                            />
                        )}
                    </div>
                </div>

                <div className="max-h-64 overflow-auto">
                    <Tabela
                        columns={colunasAlternativas}
                        data={perguntaSelecionada?.alternativas ?? []}
                        onSort={() => undefined}
                        sortColumn={null}
                        sortDirection={null}
                        renderBody={
                            <tbody>
                            {(perguntaSelecionada?.alternativas ?? []).length > 0 ? (
                                perguntaSelecionada.alternativas.map((alternativa, index) => (
                                    <LinhaTabela key={alternativa.ordem}>
                                        <td className="w-24 p-3 text-center">{alternativa.ordem}</td>
                                        <td className="max-w-0 p-3 text-left">
                                            <div className="truncate" title={`${obterPrefixoAlternativa(index)} ${alternativa.texto}`}>
                                                {obterPrefixoAlternativa(index)} {alternativa.texto}
                                            </div>
                                        </td>
                                        <td className="w-32 p-3 text-center">
                                            <input
                                                type="checkbox"
                                                checked={perguntaSelecionada.resposta === alternativa.texto}
                                                onChange={() => handleMarcarRespostaCorreta(alternativa.texto)}
                                                className="h-4 w-4 accent-blue-600"
                                                aria-label={`Marcar ${obterPrefixoAlternativa(index)} ${alternativa.texto} como correta`}
                                            />
                                        </td>
                                        <td className="w-56 p-3">
                                            <div className="flex justify-center gap-x-2">
                                                <Botao
                                                    tipo="button"
                                                    onClick={() => handleEditarAlternativa(alternativa)}
                                                    style="flex items-center gap-x-2 rounded border-2 p-1.5 text-blue-500 transition-colors hover:bg-blue-100"
                                                    texto={
                                                        <>
                                                            <LuPencil size={15} />
                                                            Editar
                                                        </>
                                                    }
                                                />
                                                <Botao
                                                    tipo="button"
                                                    onClick={() => handleRemoverAlternativa(alternativa.ordem)}
                                                    style="flex items-center gap-x-2 rounded border-2 p-1.5 text-red-500 transition-colors hover:bg-red-100"
                                                    texto={
                                                        <>
                                                            <FaRegTrashAlt size={15} />
                                                            Remover
                                                        </>
                                                    }
                                                />
                                            </div>
                                        </td>
                                    </LinhaTabela>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="p-4 text-center text-gray-500">
                                        Nenhuma alternativa adicionada para esta pergunta.
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        }
                    />
                </div>
            </div>

            {loading && (
                <span className="text-sm text-gray-500">
                    Salvando formulário...
                </span>
            )}
        </form>
    );
});

FormFormulario.displayName = 'FormFormulario';

export default FormFormulario;
