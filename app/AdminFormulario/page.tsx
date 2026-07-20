'use client';

import { useQuery } from '@tanstack/react-query';
import Action from '../components/Tabela/Action/Action';
import Tabela from '../components/Tabela/Tabela';
import TelaBase from '../components/TelaBase/TelaBase';
import LinhaTabela from '../components/LinhaTabela/LinhaTabela';
import Loading from '../components/Loading/Loading';
import IFormulario from '../Interface/IFormulario';
import { useFiltroPaginacao } from '../hooks/useFiltroPaginacao';
import { useOrdenacao } from '../hooks/useOrdenacao';
import { useLearningContext } from '../context/LearningContext';

export default function AdminFormulario() {
  const colunas = ['Id', 'Nome', 'Perguntas', 'Ações'];

  const columnMap = {
    id: 'id',
    nome: 'nome',
  } as const;

  const { buscarDados } = useLearningContext();

  const { data: formularios = [], isLoading } = useQuery<IFormulario[]>({
    queryKey: ['formulario'],
    queryFn: () => buscarDados<IFormulario>('formulario'),
  });

  const {
    sortedItems: sortedFormularios,
    sortColumn,
    sortDirection,
    handleSort,
  } = useOrdenacao<IFormulario>(formularios, columnMap, 'id');

  const {
    pesquisa,
    setPesquisa,
    paginatedItems,
    totalPages,
    currentPage,
    setCurrentPage,
  } = useFiltroPaginacao<IFormulario>(
    sortedFormularios,
    (formulario, termo) =>
      formulario.nome.toLowerCase().includes(termo) ||
      formulario.perguntas.some((pergunta) =>
        pergunta.texto.toLowerCase().includes(termo) ||
        pergunta.resposta.toLowerCase().includes(termo)
      ) ||
      formulario.id === Number(termo)
  );

  const gerarFormulariosParaExportacao = () => {
    return sortedFormularios.map((formulario) => ({
      id: formulario.id,
      nome: formulario.nome,
      perguntas: formulario.perguntas.length,
      alternativas: formulario.perguntas.reduce((total, pergunta) => total + pergunta.alternativas.length, 0),
    }));
  };

  if (isLoading) return <Loading />;

  return (
    <TelaBase
      titulo="Formulários"
      pesquisa={pesquisa}
      setPesquisa={setPesquisa}
      currentPage={currentPage}
      totalPages={totalPages}
      setCurrentPage={setCurrentPage}
      dadosTabela={{
        dados: gerarFormulariosParaExportacao(),
        nome: 'formularios',
      }}
      tabela={
        <Tabela<IFormulario>
          columns={colunas}
          data={paginatedItems}
          onSort={handleSort}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          renderRow={(row) => (
            <LinhaTabela>
              <td className="w-[10%]">{row.id}</td>
              <td className="w-[40%]">{row.nome}</td>
              <td className="w-[30%]">{row.perguntas.length}</td>
              <td className="w-[20%]">
                <Action entity="Formulário" id_item_entity={row.id ?? 0} />
              </td>
            </LinhaTabela>
          )}
        />
      }
    />
  );
}
