'use client';

import { useQuery } from "@tanstack/react-query";
import Action from "../components/Tabela/Action/Action";
import Tabela from "../components/Tabela/Tabela";
import TelaBase from "../components/TelaBase/TelaBase";
import { useFiltroPaginacao } from "../hooks/useFiltroPaginacao";
import { useOrdenacao } from "../hooks/useOrdenacao";
import Loading from "../components/Loading/Loading";
import LinhaTabela from "../components/LinhaTabela/LinhaTabela";
import ICurso from "../Interface/ICurso";
import { useLearningContext } from "../context/LearningContext";

function Admin() {

  const colunas = ['Id', 'Nome', 'Setor', 'Ações'];

  // 🔹 Mapeamento das colunas da tabela → chaves do objeto
  const columnMap = {
    'id': 'id',
    'nome': 'nome',
    'setor': 'setor'
  } as const;

  const { buscarDados } = useLearningContext();

  const { data: cursos = [], isLoading } = useQuery<ICurso[]>({
    queryKey: ['curso'],
    queryFn: () => buscarDados<ICurso>("curso"),
  });

  // 🔹 Ordenação genérica (SUBSTITUI useMemo + handleSort)
  const {
    sortedItems: sortedCursos,
    sortColumn,
    sortDirection,
    handleSort,
  } = useOrdenacao<ICurso>(cursos, columnMap, 'id');

  // 🔹 Filtro + paginação
  const {
    pesquisa,
    setPesquisa,
    paginatedItems,
    totalPages,
    currentPage,
    setCurrentPage,
  } = useFiltroPaginacao<ICurso>(
    sortedCursos,
    (curso, termo) =>
      curso.nome.toLowerCase().includes(termo) ||
      curso.setor.toLowerCase().includes(termo) ||
      curso.id === Number(termo)
  );

  // 🔹 Dados formatados para exportação
  const gerarCursosParaExportacao = () => {
    return sortedCursos.map(curso => ({
      id: curso.id,
      nome: curso.nome,
      setor: curso.setor
    }));
  };

  if (isLoading) return <Loading />;

  return (
    <TelaBase
      titulo="Cursos"
      pesquisa={pesquisa}
      setPesquisa={setPesquisa}
      currentPage={currentPage}
      totalPages={totalPages}
      setCurrentPage={setCurrentPage}
      dadosTabela={{
        dados: gerarCursosParaExportacao(),
        nome: "cursos",
      }}
      tabela={
        <Tabela<ICurso>
          columns={colunas}
          data={paginatedItems}
          onSort={handleSort}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          renderRow={(row) => (
            <>
              <LinhaTabela>
                <td className="w-[10%]">{row.id}</td>
                <td className="w-[40%]">{row.nome}</td>
                <td className="w-[40%]">{row.setor}</td>
                <td className="w-[10%]">
                  <Action entity="Curso" id_item_entity={row.id ?? 0} />
                </td>
              </LinhaTabela>
            </>
          )}
        />
      }
    />
  );
}

export default Admin;
