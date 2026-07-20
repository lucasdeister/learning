'use client';

import { useMemo, useState } from 'react';

import Botao from '../Botao/Botao';
import Tabela from '../Tabela/Tabela';
import Action from '../Tabela/Action/Action';
import SortableList from '../Sortable/SortableList';
import SortableTableRow from '../Sortable/SortableTableRow';

import ISecao from '@/app/Interface/ISecao';
import ISubSecao from '@/app/Interface/ISubSecao';

import {
  FiChevronDown,
  FiChevronRight,
  FiClock,
  FiFileText,
  FiPlus,
} from 'react-icons/fi';
import { useLearningContext } from '@/app/context/LearningContext';

interface AbaSubsecaoProps {
  secoes: ISecao[];

  getNomeSecao: (idSecao?: number | null) => string;

  handleCadastroSubmodal: (secaoId?: number) => void;

  loading: boolean;
  styles: string;
  tamanhoIcones: number;

  colunasSubsecao: string[];
  subsecoes: ISubSecao[];

  handleSortSubsecao: (column: string) => void;

  sortColumnSubsecao: string | null;
  sortDirectionSubsecao: 'asc' | 'desc' | null;

  handleReordenarSubsecoes: (
    subsecoes: ISubSecao[],
    idSecao: number
  ) => Promise<void>;
}

export default function AbaSubsecao({
  handleCadastroSubmodal,
  loading,
  styles,
  tamanhoIcones,
  secoes,
  subsecoes,
  colunasSubsecao,
  handleSortSubsecao,
  sortColumnSubsecao,
  sortDirectionSubsecao,
  handleReordenarSubsecoes,
}: AbaSubsecaoProps) {
  const [secoesAbertas, setSecoesAbertas] = useState<Record<number, boolean>>(
    {}
  );

  const { converterTempoParaMinutos, formatarTempoTotal, formatarTempoSubsecao } = useLearningContext();

  const totalSubsecoes = subsecoes.length;

  const subsecoesPorSecao = useMemo(() => {
    return secoes.map((secao) => {
      const subsecoesDaSecao = subsecoes
        .filter((subsecao) => Number(subsecao.secaoId) === Number(secao.id))
        .sort((a, b) => Number(a.ordem) - Number(b.ordem));

      const tempoTotal = subsecoesDaSecao.reduce((total, subsecao) => {
        return total + converterTempoParaMinutos(subsecao.tempo);
      }, 0);

      return {
        secao,
        subsecoes: subsecoesDaSecao,
        tempoTotal,
      };
    });
  }, [secoes, subsecoes]);

  function toggleSecao(idSecao: number) {
    setSecoesAbertas((prev) => ({
      ...prev,
      [idSecao]: !prev[idSecao],
    }));
  }

  function abrirCadastroSubsecao(idSecao?: number) {
    handleCadastroSubmodal(idSecao);
  }

  return (
    <div className="flex h-full max-h-full min-h-0 w-full flex-col overflow-hidden bg-white">
      <div className="mb-5 flex shrink-0 items-end justify-between px-2">
        <Botao
          style={`${styles} text-emerald-500 hover:bg-emerald-100 border-emerald-500 w-44`}
          tipo="button"
          texto={
            <>
              <FiPlus size={tamanhoIcones} />
              Criar subseção
            </>
          }
          onClick={() => abrirCadastroSubsecao()}
          disabled={loading}
        />

        <div className="text-right">
          <p className="text-sm text-slate-500">
            Subseções cadastradas: {totalSubsecoes}
          </p>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-auto px-2 pb-2">
        {subsecoesPorSecao.map(({ secao, subsecoes, tempoTotal }, index) => {
          const idSecao = Number(secao.id);
          const aberta = secoesAbertas[idSecao] ?? false;

          return (
            <div
              key={secao.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex items-center justify-between gap-4 bg-slate-50 px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSecao(idSecao)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                  <span className="text-slate-700">
                    {aberta ? <FiChevronDown /> : <FiChevronRight />}
                  </span>

                  <h4 className="truncate font-semibold text-slate-800">
                    {index + 1}. {secao.nome}
                  </h4>

                  <span className="rounded-full bg-slate-200 px-3 py-1 text-xs text-slate-700">
                    Subseções: {subsecoes.length}
                  </span>

                  <span className="flex items-center gap-1 text-sm text-slate-500">
                    <FiClock />
                    {formatarTempoTotal(tempoTotal)}
                  </span>
                </button>

                <Botao
                  style={`${styles} border-blue-500 text-blue-600 hover:bg-blue-100`}
                  tipo="button"
                  texto={
                    <>
                      <FiPlus size={tamanhoIcones} />
                      Adicionar subseção
                    </>
                  }
                  onClick={() => abrirCadastroSubsecao(idSecao)}
                  disabled={loading}
                />
              </div>

              {aberta && (
                <div className="max-h-85 overflow-hidden border-t border-slate-200">
                  <SortableList<ISubSecao>
                    items={subsecoes}
                    getId={(subsecao) => subsecao.id ?? 0}
                    onChangeOrder={(novaOrdem) =>
                      handleReordenarSubsecoes(novaOrdem, idSecao)
                    }
                    renderContent={(items) => (
                      <Tabela<ISubSecao>
                        columns={colunasSubsecao}
                        data={items}
                        onSort={handleSortSubsecao}
                        sortColumn={sortColumnSubsecao}
                        sortDirection={sortDirectionSubsecao}
                        renderBody={
                          <tbody>
                            {items.length > 0 ? (
                              items.map((subsecao) => (
                                <SortableTableRow
                                  key={subsecao.id}
                                  id={subsecao.id ?? 0}
                                >
                                  <td>
                                    <div className="flex h-full w-full items-center justify-center">
                                      <div className="absolute left-[30%] flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                        <FiFileText size={16} />
                                      </div>

                                      <span className="absolute left-[34%] font-medium text-slate-700">
                                        {subsecao.nome}
                                      </span>
                                    </div>
                                  </td>

                                  <td className="w-[16%] px-4 py-4 text-center">
                                    <span className="inline-flex h-9 min-w-12 items-center justify-center rounded-lg px-3 text-slate-700">
                                      {subsecao.ordem}
                                    </span>
                                  </td>

                                  <td className="w-[16%] px-4 py-4 text-center text-slate-700">
                                    {formatarTempoSubsecao(subsecao.tempo)}
                                  </td>

                                  <td className="w-[16%] px-4 py-4 text-center">
                                    <Action
                                      entity="Subseção"
                                      id_item_entity={subsecao.id ?? 0}
                                    />
                                  </td>
                                </SortableTableRow>
                              ))
                            ) : (
                              <tr>
                                <td
                                  colSpan={5}
                                  className="px-4 py-8 text-center text-sm text-slate-400"
                                >
                                  Nenhuma subseção cadastrada nesta seção.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        }
                      />
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}