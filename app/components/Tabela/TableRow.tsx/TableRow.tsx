interface TableRowProps<T> {
  rowData: T;
  renderRow: (data: T) => React.ReactNode;
}

const TableRow = <T,>({ rowData, renderRow }: TableRowProps<T>) => {
  return (
    <>
      {renderRow(rowData)}
    </>
  );
};

export default TableRow;