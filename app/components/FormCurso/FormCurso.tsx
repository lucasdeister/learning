'use client';

import {
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
  useCallback,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLearningContext } from '@/app/context/LearningContext';

import ICurso from '@/app/Interface/ICurso';
import ISecao from '@/app/Interface/ISecao';
import ISubSecao from '@/app/Interface/ISubSecao';

import { useOrdenacao } from '@/app/hooks/useOrdenacao';

import AbaCurso from './AbaCurso';
import AbaSecao from './AbaSecao';
import AbaSubsecao from './AbaSubsecao';
import Detalhamento from './Detalhamento';
import Botao from '../Botao/Botao';
import Modal from '../Modal/Modal';
import ModalContent from '../ModalContent/ModalContent';
import TabWizard from './TabWizard';

export interface FormCursoRef {
  submitForm: () => Promise<boolean>;
}

interface FormCursoProps {
  id?: number;
  nome?: string;
  descricao?: string;
  setor?: string;
  url_img?: string;
}

type Aba = 'curso' | 'secao' | 'subsecao';

type CursoResponse = ICurso & {
  id?: number;
};

const initialCurso: ICurso = {
  nome: '',
  descricao: '',
  setor: '',
  url_img: '',
};

const FormCurso = forwardRef<FormCursoRef, FormCursoProps>((props, ref) => {
  const nome_entidade = 'Curso';

  const [loading, setLoading] = useState(false);
  const [aba, setAba] = useState<Aba>('curso');

  const [curso, setCurso] = useState<ICurso>(initialCurso);
  const [imagemCurso, setImagemCurso] = useState<File | null>(null);
  const [cursoCriadoId, setCursoCriadoId] = useState<number | null>(null);

  const [setor, setSetor] = useState('');
  const [secaoIdInicialSubsecao, setSecaoIdInicialSubsecao] = useState<number | undefined>(undefined);

  const {
    notify,
    opcaoModal,
    subModal,
    setSubModal,
    normalizarEntity,
    setSubModalAberto,
    setTituloSubModal,
    tituloSubModal,
    submodalAberto,
    setModalAberto,
    formatarTempoTotal,
    converterTempoParaMinutos

  } = useLearningContext();

  const queryClient = useQueryClient();

  const idCursoAtual =
    opcaoModal === `Criar${nome_entidade}`
      ? cursoCriadoId
      : cursoCriadoId ?? props.id ?? null;

  const cursoFoiSalvo = !!idCursoAtual;

  const colunasSecao = ['Mover', 'Nome', 'Ordem', 'Ações'];
  const colunasSubsecao = ['Mover', 'Nome', 'Ordem', 'Tempo', 'Ações'];

  const columnMapSecao = {
    id: 'id',
    nome: 'nome',
    ordem: 'ordem',
  } as const;

  const columnMapSubsecao = {
    id: 'id',
    nome: 'nome',
    ordem: 'ordem',
    tempo: 'tempo',
  } as const;

  const { data: secoes = [] } = useQuery<ISecao[]>({
    queryKey: ['secao', idCursoAtual],
    queryFn: async () => {
      if (!idCursoAtual) return [];

      const res = await fetch(`/api/secao?id_curso=${idCursoAtual}`);

      if (!res.ok) {
        throw new Error('Erro ao buscar seções');
      }

      return res.json();
    },
    enabled: !!idCursoAtual,
  });

  const { data: subsecoes = [] } = useQuery<ISubSecao[]>({
    queryKey: ['subsecao', idCursoAtual],
    queryFn: async () => {
      if (!idCursoAtual) return [];

      const res = await fetch(`/api/subsecao?id_curso=${idCursoAtual}`);

      if (!res.ok) {
        throw new Error('Erro ao buscar subseções');
      }

      return res.json();
    },
    enabled: !!idCursoAtual,
  });

  const {
    sortedItems: sortedSecoes,
    sortColumn: sortColumnSecao,
    sortDirection: sortDirectionSecao,
    handleSort: handleSortSecao,
  } = useOrdenacao<ISecao>(secoes, columnMapSecao, 'ordem');

  const {
    sortedItems: sortedSubsecoes,
    sortColumn: sortColumnSubsecao,
    sortDirection: sortDirectionSubsecao,
    handleSort: handleSortSubsecao,
  } = useOrdenacao<ISubSecao>(subsecoes, columnMapSubsecao, 'ordem');

  const TAMANHO_ICONES = 20;

  const styles = 'flex border-2 gap-x-2 rounded cursor-pointer p-1.5 transition-colors duration-500 ease-in-out';

  const steps = [
    {
      id: 'curso' as Aba,
      numero: 1,
      titulo: 'Curso',
      descricao: 'Dados principais',
      concluido: cursoFoiSalvo,
      bloqueado: false,
    },
    {
      id: 'secao' as Aba,
      numero: 2,
      titulo: 'Seções',
      descricao: 'Organize as seções',
      concluido: secoes.length > 0,
      bloqueado: !cursoFoiSalvo,
    },
    {
      id: 'subsecao' as Aba,
      numero: 3,
      titulo: 'Subseções',
      descricao: 'Conteúdos das seções',
      concluido: subsecoes.length > 0,
      bloqueado: !cursoFoiSalvo || secoes.length === 0,
    },
  ];

  const textoBotaoEtapa =
    aba === 'curso'
      ? cursoFoiSalvo
        ? 'Salvar alterações'
        : 'Criar curso e continuar'
      : aba === 'secao'
        ? 'Continuar'
        : 'Finalizar cadastro';

  const resetForm = useCallback(() => {
    setCurso(initialCurso);
    setImagemCurso(null);
    setCursoCriadoId(null);
    setSetor('');

    setAba('curso');
  }, []);



  useEffect(() => {
    setCurso((prev) => ({
      ...prev,
      setor,
    }));
  }, [setor]);

  useEffect(() => {
    if (opcaoModal === `Criar${nome_entidade}`) {
      resetForm();
      return;
    }

    if (opcaoModal === `Editar${nome_entidade}`) {
      const cursoEditado: ICurso = {
        nome: props.nome ?? '',
        descricao: props.descricao ?? '',
        setor: props.setor ?? '',
        url_img: props.url_img ?? '',
      };

      setCurso(cursoEditado);
      setImagemCurso(null);
      setSetor(props.setor ?? '');
      setCursoCriadoId(props.id ?? null);
      setAba('curso');
    }
  }, [
    opcaoModal,
    props.id,
    props.nome,
    props.descricao,
    props.setor,
    props.url_img,
    resetForm,
  ]);

  const tempoTotalCurso = subsecoes.reduce((total, subsecao) => {
    return total + converterTempoParaMinutos(subsecao?.tempo ?? 0);
  }, 0);

  const tempoTotalFormatado = formatarTempoTotal(tempoTotalCurso);

  const handleChangeCurso = <K extends keyof ICurso>(
    campo: K,
    valor: ICurso[K]
  ) => {
    setCurso((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSelecionarAba = (novaAba: Aba) => {
    const step = steps.find((item) => item.id === novaAba);

    if (step?.bloqueado) {
      notify('Atenção', 'Crie o curso antes de acessar esta etapa.');
      return;
    }

    setAba(novaAba);
  };

  const validarCurso = (): boolean => {
    if (
      !curso.nome?.trim() ||
      !curso.descricao?.trim() ||
      (!curso.url_img?.trim() && !imagemCurso) ||
      !curso.setor?.trim()
    ) {
      notify('Erro', 'Preencha os dados do curso corretamente.');
      return false;
    }

    return true;
  };

  const montarCursoFormData = (id?: number) => {
    const formData = new FormData();

    if (id) {
      formData.append('id_entidade', String(id));
    }

    formData.append('nome', curso.nome.trim());
    formData.append('descricao', curso.descricao.trim());
    formData.append('setor', curso.setor.trim());
    formData.append('url_img', curso.url_img ?? '');
    formData.append('ativo', String(curso.ativo ?? true));

    if (imagemCurso) {
      formData.append('imagem', imagemCurso);
    }

    return formData;
  };

  const salvarCurso = async (url: string, method: 'POST' | 'PUT', id?: number): Promise<CursoResponse> => {
    const resposta = await fetch(url, {
      method,
      body: montarCursoFormData(id),
    });

    const data = await resposta.json();

    if (!resposta.ok) {
      throw new Error(data?.erro || data?.error || 'Erro ao salvar curso');
    }

    notify('Sucesso', id ? 'Salvo com sucesso!' : 'Registro criado com sucesso!');
    return data;
  };

  const handleConfirmarCurso = async (): Promise<boolean> => {
    if (!validarCurso()) return false;

    setLoading(true);

    try {
      if (opcaoModal === `Criar${nome_entidade}` && !cursoCriadoId) {
        const cursoCriado = await salvarCurso('/api/criarCurso', 'POST');

        const idCriado = cursoCriado.id;

        if (!idCriado) {
          notify('Erro', 'Curso criado, mas o ID não foi retornado pela API.');
          return false;
        }

        setCursoCriadoId(idCriado);
        setCurso(cursoCriado);
        setImagemCurso(null);
        setAba('secao');

        await queryClient.invalidateQueries({
          queryKey: [nome_entidade.toLowerCase()],
        });
        await queryClient.invalidateQueries({
          queryKey: ['curso-detalhe', idCriado],
        });

        return false;
      }

      if (idCursoAtual) {
        const cursoAtualizado = await salvarCurso('/api/editarCurso', 'PUT', idCursoAtual);

        setCurso(cursoAtualizado);
        setImagemCurso(null);

        await queryClient.invalidateQueries({
          queryKey: [nome_entidade.toLowerCase()],
        });
        await queryClient.invalidateQueries({
          queryKey: ['curso-detalhe', idCursoAtual],
        });

        return false;
      }

      return false;
    } catch (error) {
      console.error(error);
      notify('Erro', 'Erro ao salvar o curso.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmarSecao = async (): Promise<boolean> => {
    if (!idCursoAtual) {
      notify('Erro', 'Crie o curso antes de confirmar.');
      return false;
    }

    setAba('subsecao');

    notify('Sucesso', 'Seções confirmadas.');
    return false;
  };


  const handleConfirmarSubsecao = async (): Promise<boolean> => {
    await queryClient.invalidateQueries({
      queryKey: [nome_entidade.toLowerCase()],
    });
    if (idCursoAtual) {
      await queryClient.invalidateQueries({
        queryKey: ['curso-detalhe', idCursoAtual],
      });
    }

    setModalAberto(false)

    notify('Sucesso', 'Curso salvo com sucesso!');
    return true;
  };

  const handleSubmeterForm = async (): Promise<boolean> => {
    if (aba === 'curso') return await handleConfirmarCurso();
    if (aba === 'secao') return await handleConfirmarSecao();
    if (aba === 'subsecao') return await handleConfirmarSubsecao();

    return false;
  };

  async function handleReordenarSubsecoes(subsecoesReordenadas: ISubSecao[], idSecao: number) {
    if (!idCursoAtual) return;

    const payload = subsecoesReordenadas.map((subsecao, index) => ({
      id: subsecao.id,
      ordem: index + 1,
      id_secao: idSecao,
    }));

    try {
      const response = await fetch('/api/subsecao/reordenar', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ subsecoes: payload })
      });

      if (!response.ok) {
        throw new Error('Erro ao reordenar subseções.');
      }

      await queryClient.invalidateQueries({ queryKey: ['subsecao', idCursoAtual] });

      notify('Sucesso', 'Ordem das subseções atualizada.');
    } catch (error) {
      console.error(error);
      notify('Erro', 'Erro ao reordenar subseções.');
    }
  }

  const handleReordenarSecoes = async (secoesOrdenadas: ISecao[]) => {
    if (!idCursoAtual) return;

    const payload = secoesOrdenadas.map((secao, index) => ({
      id: secao.id,
      ordem: index + 1,
    }));

    try {
      const response = await fetch('/api/secao/reordenar', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ secoes: payload }),
      });

      if (!response.ok) {
        throw new Error('Erro ao reordenar seções.');
      }

      await queryClient.invalidateQueries({
        queryKey: ['secao', idCursoAtual],
      });

      notify('Sucesso', 'Ordem das seções atualizada.');
    } catch (error) {
      console.error(error);
      notify('Erro', 'Erro ao reordenar seções.');
    }
  };

  useImperativeHandle(ref, () => ({
    submitForm: handleSubmeterForm,
  }));

  const getNomeSecao = (idSecao?: number | null) => {
    return secoes.find((secao) => Number(secao.id) === Number(idSecao))?.nome ?? '-';
  };

  function handleCadastroSubmodal(
    submodal: string,
    secaoId?: number
  ): void {
    if (!idCursoAtual) {
      notify('Erro', 'Crie o curso antes de continuar.');
      return;
    }
    setSecaoIdInicialSubsecao(secaoId);
    setSubModalAberto(true);
    setTituloSubModal(`Criar ${submodal}`);
    setSubModal(`Criar${normalizarEntity(submodal, 'capitalize')}`);

  }

  return (
    <div className="flex w-full">
      <form
        name="form-curso"
        id="form-curso"
        className="flex justify-center w-full"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex w-full flex-col">
          <TabWizard
            steps={steps}
            aba={aba}
            handleSelecionarAba={handleSelecionarAba}
          />

          <div className="mx-6 my-4 grid grid-cols-1 xl:grid-cols-[1fr_200px] gap-x-4 flex-1 min-h-0">
            <div className="rounded-xl bg-white shadow-sm flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="px-4 py-4 border-t border-slate-100 flex flex-col gap-y-2">
                <h2 className="text-lg font-semibold text-slate-700">
                  {aba === 'curso' &&
                    (cursoFoiSalvo ? 'Editar dados do curso' : 'Dados do curso')}

                  {aba === 'secao' && 'Seções do curso'}

                  {aba === 'subsecao' && 'Subseções do curso'}
                </h2>

                <p className="text-sm text-slate-500">
                  {aba === 'curso' &&
                    (cursoFoiSalvo
                      ? 'Você pode alterar os dados principais do curso.'
                      : 'Preencha os dados principais para liberar as próximas etapas.')}

                  {aba === 'secao' &&
                    'Cadastre e organize as seções vinculadas ao curso.'}

                  {aba === 'subsecao' &&
                    'Cadastre os conteúdos vinculados às seções do curso.'}
                </p>
              </div>

              <div className="flex-1 p-1 flex min-h-0">
                {aba === 'curso' && (
                  <AbaCurso
                    curso={curso}
                    setor={setor}
                    setSetor={setSetor}
                    handleChangeCurso={handleChangeCurso}
                    imagemCurso={imagemCurso}
                    handleChangeImagemCurso={setImagemCurso}
                  />
                )}

                {aba === 'secao' && (
                  <AbaSecao
                    handleCadastroSubmodal={() => handleCadastroSubmodal('seção')}
                    loading={loading}
                    styles={styles}
                    tamanhoIcones={TAMANHO_ICONES}
                    colunasSecao={colunasSecao}
                    secoes={sortedSecoes}
                    handleSortSecao={handleSortSecao}
                    sortColumnSecao={sortColumnSecao}
                    sortDirectionSecao={sortDirectionSecao}
                    handleReordenarSecoes={handleReordenarSecoes}
                  />
                )}

                {aba === 'subsecao' && (
                  <AbaSubsecao
                    secoes={secoes}
                    getNomeSecao={getNomeSecao}
                    handleCadastroSubmodal={(secaoId) =>
                      handleCadastroSubmodal('subseção', secaoId)
                    }
                    loading={loading}
                    styles={styles}
                    tamanhoIcones={TAMANHO_ICONES}
                    colunasSubsecao={colunasSubsecao}
                    subsecoes={sortedSubsecoes}
                    handleSortSubsecao={handleSortSubsecao}
                    sortColumnSubsecao={sortColumnSubsecao}
                    sortDirectionSubsecao={sortDirectionSubsecao}
                    handleReordenarSubsecoes={handleReordenarSubsecoes}
                  />
                )}
              </div>

              <div className="flex justify-end gap-x-3 px-5 py-4">
                {aba !== 'curso' && (
                  <Botao
                    tipo="button"
                    style="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    onClick={() =>
                      setAba(aba === 'subsecao' ? 'secao' : 'curso')
                    }
                    disabled={loading}
                    texto="Voltar"
                  />
                )}

                <Botao
                  tipo="button"
                  style={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${loading || (aba === 'secao' && secoes.length === 0)
                    ? 'cursor-not-allowed bg-blue-300'
                    : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  onClick={handleSubmeterForm}
                  disabled={loading || (aba === 'secao' && secoes.length === 0)}
                  texto={loading ? 'Salvando...' : textoBotaoEtapa}
                />
              </div>
            </div>

            <aside className="flex flex-col gap-4">
              <div
                className={`rounded-xl border p-4 ${cursoFoiSalvo
                  ? 'border-green-200 bg-green-50'
                  : 'border-blue-200 bg-blue-50'
                  }`}
              >
                <p
                  className={`font-semibold ${cursoFoiSalvo ? 'text-green-700' : 'text-blue-700'
                    }`}
                >
                  {cursoFoiSalvo ? 'Curso salvo com sucesso' : 'Como funciona?'}
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  {cursoFoiSalvo
                    ? 'Você pode editar os dados do curso e continuar cadastrando seções e subseções.'
                    : 'Crie o curso primeiro. Depois disso, as etapas de seções e subseções serão liberadas.'}
                </p>
              </div>

              <Detalhamento
                curso_salvo={cursoFoiSalvo}
                nome_curso={curso.nome}
                setor_curso={curso.setor}
                tamanho_secoes={secoes.length}
                tamanho_subsecoes={subsecoes.length}
                tempo_estimado={tempoTotalFormatado}
              />
            </aside>
          </div>
        </div>
      </form>

      <Modal
        titulo={tituloSubModal}
        isOpen={submodalAberto}
        onClose={() => setSubModalAberto(false)}
      >
        <ModalContent
          opcaoModal={subModal}
          fecharModal={() => setSubModalAberto(false)}
          idCursoAtual={idCursoAtual}
          secaoIdInicial={secaoIdInicialSubsecao}
        />
      </Modal>
    </div>
  );
});

FormCurso.displayName = 'FormCurso';

export default FormCurso;
