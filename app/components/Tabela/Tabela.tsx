import TableHeader from "./TableHeader/TableHeader"
import TableBody from './TableBody/TableBody';

type SortDirection = 'asc' | 'desc' | null;

interface TabelaProps<T> {
  columns: string[];
  data: T[];
  renderRow?: (row: T) => React.ReactNode;

  // 🆕 NOVO
  renderBody?: React.ReactNode;

  onSort: (columnName: string) => void;
  sortColumn: string | null;
  sortDirection: SortDirection;
  colorHeader?: string;
}

const Tabela = <T,>({
  columns,
  data,
  renderRow,
  renderBody,
  onSort,
  sortColumn,
  sortDirection,
  colorHeader = 'bg-[#4661a0]',
}: TabelaProps<T>) => {

  return (
    <div className="flex w-full h-full relative justify-center">
      <table className="w-full text-center text-gray-500 shadow-md h-40">
        <TableHeader
          columns={columns}
          onSort={onSort}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          colorHeader={colorHeader}
        />

        {/* 🔥 Aqui está a mágica */}
        {renderBody ? (
          renderBody
        ) : (
          <TableBody data={data} renderRow={renderRow!} />
        )}
      </table>
    </div>
  );
};

export default Tabela;