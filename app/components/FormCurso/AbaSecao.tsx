import Botao from "../Botao/Botao";
import ISecao from "@/app/Interface/ISecao";
import { FiPlus } from "react-icons/fi";
import Action from "../Tabela/Action/Action";
import SortableList from "../Sortable/SortableList";
import SortableTableRow from "../Sortable/SortableTableRow";
import Tabela from "../Tabela/Tabela";

interface AbaSecaoProps {
  handleCadastroSubmodal: () => void;
  loading: boolean;
  styles: string;
  tamanhoIcones: number;

  colunasSecao: string[];
  secoes: ISecao[];
  handleSortSecao: (column: string) => void;
  sortColumnSecao: string | null;
  sortDirectionSecao: "asc" | "desc" | null;
  handleReordenarSecoes: (secoes: ISecao[]) => Promise<void>;
}

export default function AbaSecao({
  handleCadastroSubmodal,
  loading,
  styles,
  tamanhoIcones,
  colunasSecao,
  secoes,
  handleSortSecao,
  sortColumnSecao,
  sortDirectionSecao,
  handleReordenarSecoes,
}: AbaSecaoProps) {
  return (
    <div className="flex h-full max-h-full min-h-0 w-full flex-col overflow-hidden bg-white">
      <div className="mb-5 flex shrink-0 items-end justify-between mx-2 ">
        <Botao
          style={`${styles} text-emerald-500 hover:bg-emerald-100 border-emerald-500 w-40`}
          tipo="button"
          texto={
            <>
              <FiPlus size={tamanhoIcones} />
              Criar seção
            </>
          }
          onClick={handleCadastroSubmodal}
          disabled={loading}
        />

        <div className="text-right">

          <p className="text-sm text-slate-500">
            Seções cadastradas: {secoes.length}
          </p>
        </div>
      </div>

      <div className="min-h-0 max-h-85 flex-1 overflow-hidden rounded border border-slate-200 bg-white shadow-sm">
        <SortableList<ISecao>
          items={secoes}
          getId={(secao) => secao.id ?? 0}
          onChangeOrder={handleReordenarSecoes}
          renderContent={(items) => (
            <Tabela<ISecao>
              columns={colunasSecao}
              data={items}
              onSort={handleSortSecao}
              sortColumn={sortColumnSecao}
              sortDirection={sortDirectionSecao}
              renderBody={
                <tbody>
                  {items.map((secao) => (
                    <SortableTableRow key={secao.id} id={secao.id ?? 0}>
                      <td className="w-[40%]">{secao.nome}</td>
                      <td className="w-[20%]">{secao.ordem}</td>
                      <td>
                        <Action entity="Seção" id_item_entity={secao.id ?? 0} />
                      </td>
                    </SortableTableRow>
                  ))}
                </tbody>
              }
            />
          )}
        />
      </div>
    </div>
  );
}