import TableRow from "../TableRow.tsx/TableRow";

interface TableBodyProps<T> {
  data: T[];
  renderRow: (row: T) => React.ReactNode;
}

const TableBody = <T,>({ data, renderRow }: TableBodyProps<T>) => {
  return (
    <tbody>
      {data.map((row, index) => (
        <TableRow key={index} rowData={row} renderRow={renderRow} />
      ))}
    </tbody>
  );
};

export default TableBody;